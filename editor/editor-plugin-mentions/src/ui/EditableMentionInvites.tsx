/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { bind } from 'bind-event-listener';
import { useIntl } from 'react-intl';

import { cssMap, jsx } from '@atlaskit/css';
import { mentionMessages } from '@atlaskit/editor-common/messages/mentions';
import { logException } from '@atlaskit/editor-common/monitoring/error';
import Popup from '@atlaskit/editor-common/TopLayerPopup';
import { TypeAheadAvailableNodes } from '@atlaskit/editor-common/type-ahead';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';
import type { UiComponentFactoryParams } from '@atlaskit/editor-common/types/ui-components';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { akEditorFloatingDialogZIndex } from '@atlaskit/editor-shared-styles/constants';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import type { MentionsPlugin } from '../mentionsPluginType';
import type { InlineInvitePickerPanelProps, InvitePanelKeyboardActions } from '../types';
import {
	findMentionAnchor,
	onMentionAnchorDestroyed,
	pendingInviteId,
	updatePendingInviteMention,
} from './pending-invite-mention';

export type InvitePopupMountPoints = Pick<
	UiComponentFactoryParams,
	'popupsMountPoint' | 'popupsBoundariesElement' | 'popupsScrollableElement'
>;

type Props = InvitePopupMountPoints & {
	Panel: React.ComponentType<InlineInvitePickerPanelProps>;
	api: ExtractInjectionAPI<MentionsPlugin>;
	editorView: EditorView;
};

type Invite = {
	item: TypeAheadItem;
	query: string;
	decoration: HTMLElement;
};

const styles = cssMap({
	panel: {
		backgroundColor: token('elevation.surface.overlay'),
		borderRadius: token('radius.small'),
		boxShadow: token('elevation.shadow.overlay'),
		width: '320px',
		maxHeight: '380px',
		overflowY: 'auto',
	},
});

const offset: [number, number] = [0, 8];

// Host errors may include the typed recipient. Keep those details out of telemetry.
// eslint-disable-next-line @repo/internal/react/no-class-components
class InviteErrorBoundary extends React.Component<
	React.PropsWithChildren<{ item: TypeAheadItem; onError: (item: TypeAheadItem) => void }>,
	{ failed: boolean }
> {
	state = { failed: false };

	static getDerivedStateFromError(): { failed: boolean } {
		return { failed: true };
	}

	componentDidCatch(): void {
		void logException(new Error('Mention invite panel failed to render'), {
			location: 'editor-plugin-mentions',
		});
		this.props.onError(this.props.item);
	}

	render(): React.ReactNode {
		return this.state.failed ? null : this.props.children;
	}
}

function focusQuery(input: HTMLElement | null | undefined): void {
	if (!input || !input.isConnected) return;
	input.focus();
	const range = input.ownerDocument.createRange();
	range.selectNodeContents(input);
	range.collapse(false);
	const selection = input.ownerDocument.getSelection();
	selection?.removeAllRanges();
	selection?.addRange(range);
}

function InvitePopup({
	Panel,
	api,
	editorView,
	invite,
	retain,
	remove,
	popupsMountPoint,
	popupsBoundariesElement,
	popupsScrollableElement,
}: Props & {
	invite: Invite;
	retain: (invite: Invite) => void;
	remove: (item: TypeAheadItem) => void;
}): React.JSX.Element {
	const intl = useIntl();
	const { item, query, decoration } = invite;
	const [anchor, setAnchor] = useState(decoration);
	const [hidden, setHidden] = useState(false);
	const [content, setContent] = useState<HTMLDivElement | null>(null);
	const keyboardActions = useRef<InvitePanelKeyboardActions>(null);
	const panelPointerDown = useRef<PointerEvent | null>(null);
	const submission = useRef<{ localId: string; settled: boolean; dismissed: boolean } | null>(null);
	const email = query.trim();
	const { typeAhead } = api;
	const dismiss = useCallback(
		(returnFocus = false) => {
			const pending = submission.current;
			if (!pending) {
				const input = typeAhead.sharedState.currentState()?.panelQueryElement;
				if (typeAhead.actions.closeItemPanel?.(item) && returnFocus) focusQuery(input);
				return;
			}
			pending.dismissed = true;
			if (pending.settled) {
				remove(item);
			} else {
				// Keep reCAPTCHA and the in-flight request mounted until the host reports its result.
				setHidden(true);
			}
		},
		[item, typeAhead, remove],
	);

	const onSubmittingChange = useCallback(
		(submitting: boolean) => {
			if (
				!fg('inline_invite_from_mentions_v2_kill_switch') ||
				!submitting ||
				!email ||
				submission.current
			)
				return false;
			const localId = crypto.randomUUID();
			const pendingMention = {
				title: email,
				mention: {
					id: pendingInviteId(localId),
					localId,
					name: email,
					nickname: email,
					userType: 'DEFAULT',
					accessLevel: 'CONTAINER',
				},
			};
			submission.current = { localId, dismissed: false, settled: false };
			// Insertion removes the query decoration, so retain this same keyed form first.
			retain(invite);
			if (!typeAhead.actions.submitPanelItem?.({ panel: item, item: pendingMention, query })) {
				submission.current = null;
				remove(item);
				return false;
			}
			const chip = findMentionAnchor(editorView, localId);
			if (chip) setAnchor(chip);
			return true;
		},
		[editorView, email, invite, item, query, remove, retain, typeAhead],
	);

	const onInviteComplete = useCallback<InlineInvitePickerPanelProps['onInviteComplete']>(
		(result) => {
			const pending = submission.current;
			if (!pending || pending.settled || editorView.isDestroyed) return;
			pending.settled = true;
			const { localId } = pending;
			const recipient = [...result.invited, ...result.requested].find(
				(user) => user.email.toLowerCase() === email.toLowerCase(),
			);
			if (!result.failure && recipient?.id) {
				api.core.actions.execute(updatePendingInviteMention(localId, recipient.id));
			}
			// Replacing the AAID can replace the NodeView. Local ID identifies this exact chip.
			const chip = findMentionAnchor(editorView, localId);
			if (pending.dismissed || !chip) remove(item);
			else setAnchor(chip);
		},
		[api, editorView, email, item, remove],
	);

	useEffect(
		() => () => {
			const pending = submission.current;
			if (!pending || editorView.isDestroyed) return;
			api.core.actions.execute(updatePendingInviteMention(pending.localId, null));
		},
		[api, editorView],
	);

	const editing = submission.current === null;
	useLayoutEffect(() => {
		if (!editing) return;
		return typeAhead.actions.registerPanelInteraction?.(
			item,
			(event) => {
				if (event.key === 'Enter') {
					keyboardActions.current?.submit();
					return true;
				}
				if (event.key === 'Tab') {
					const control = keyboardActions.current?.getTabStop(event.shiftKey ? 'last' : 'first');
					control?.focus();
					return Boolean(control);
				}
				return false;
			},
			() => {
				// Hide before the query disappears. A submitted form transfers to the mention chip.
				if (content && !submission.current) {
					content.hidden = true;
				}
			},
		);
	}, [content, editing, item, typeAhead]);

	useEffect(() => {
		return bind(editorView.dom.ownerDocument, {
			type: 'pointerdown',
			listener: (event) => {
				// React capture includes controls the form portals outside the dialog's DOM.
				if (panelPointerDown.current === event) {
					panelPointerDown.current = null;
					return;
				}
				if (
					!hidden &&
					event.target instanceof Node &&
					!content?.contains(event.target) &&
					!anchor.contains(event.target)
				) {
					dismiss();
				}
			},
		});
	}, [anchor, content, dismiss, editorView, hidden]);

	const onPanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (hidden || event.key !== 'Escape' || !(event.target instanceof HTMLElement)) {
			return;
		}
		if (event.defaultPrevented) {
			event.stopPropagation();
			return;
		}
		// Native menus close on document keydown, including when focus is back on their trigger.
		const expanded = event.target.getAttribute('aria-expanded') === 'true';
		const controls = expanded ? event.target.getAttribute('aria-controls') : null;
		const controlled = controls ? event.target.ownerDocument.getElementById(controls) : null;
		const layer = (controlled ?? event.target).closest('[popover], dialog[open]');
		if (layer && !layer.contains(event.currentTarget)) {
			return;
		}
		// Jira treats a bubbling Escape as a request to cancel the comment. Non-native
		// menus can handle it on the control or in capture, before it reaches this boundary.
		event.stopPropagation();
		if (!event.currentTarget.contains(event.target) || expanded) {
			return;
		}
		event.preventDefault();
		dismiss(true);
	};

	useLayoutEffect(() => {
		if (!editing || hidden || !content) return;
		// Editor hosts can stop Tab before it bubbles to the document.
		return bind(content, {
			type: 'keydown',
			listener: (event) => {
				if (
					event.key === 'Tab' &&
					!event.defaultPrevented &&
					event.target === keyboardActions.current?.getTabStop(event.shiftKey ? 'first' : 'last')
				) {
					event.preventDefault();
					focusQuery(typeAhead.sharedState.currentState()?.panelQueryElement);
				}
			},
		});
	}, [content, editing, hidden, typeAhead]);

	useLayoutEffect(() => {
		if (editing || hidden) return;
		const refreshAnchor = () => {
			if (editorView.isDestroyed || !submission.current) return;
			const replacement = findMentionAnchor(editorView, submission.current.localId);
			if (replacement) setAnchor(replacement);
			else dismiss();
		};
		if (!editorView.dom.contains(anchor)) {
			refreshAnchor();
			return;
		}
		const stopWatchingAnchor = onMentionAnchorDestroyed(anchor, refreshAnchor);
		const unbindClick = bind(anchor, {
			type: 'click',
			options: { capture: true },
			listener: () => {
				// Let this click continue to the mention's profile card.
				if (submission.current?.settled) dismiss();
			},
		});
		const unbindEscape = bind(editorView.dom, {
			type: 'keydown',
			options: { capture: true },
			listener: (event) => {
				if (
					event.key === 'Escape' &&
					!event.defaultPrevented &&
					event.target === editorView.dom &&
					!typeAhead.sharedState.currentState()?.decorationElement
				) {
					event.preventDefault();
					event.stopPropagation();
					dismiss();
				}
			},
		});
		return () => {
			stopWatchingAnchor();
			unbindClick();
			unbindEscape();
		};
	}, [anchor, dismiss, editing, editorView, hidden, typeAhead]);

	return (
		<Popup
			id={decoration.id + '-invite-popup'}
			zIndex={akEditorFloatingDialogZIndex}
			target={anchor}
			mountTo={popupsMountPoint}
			boundariesElement={popupsBoundariesElement}
			scrollableElement={popupsScrollableElement}
			fitWidth={320}
			offset={offset}
			ariaLabel={null}
			preventOverflow
		>
			<div hidden={hidden} role="presentation" onKeyDown={onPanelKeyDown}>
				<div
					ref={setContent}
					css={styles.panel}
					role="dialog"
					onPointerDownCapture={(event) => {
						panelPointerDown.current = event.nativeEvent;
					}}
					id={decoration.id + '-panel'}
					aria-label={intl.formatMessage(mentionMessages.invitePanelLabel)}
				>
					{/* Delegate form keys here so child controls run before the Jira editor's native listener. */}
					{content &&
						createPortal(
							<Panel
								keyboardActionsRef={keyboardActions}
								email={email}
								onInviteComplete={onInviteComplete}
								onSubmittingChange={onSubmittingChange}
							/>,
							content,
						)}
				</div>
			</div>
		</Popup>
	);
}

export function EditableMentionInvites(props: Props): React.JSX.Element {
	const { item, decoration, query } = useSharedPluginStateWithSelector(
		props.api,
		['typeAhead'],
		({ typeAheadState }) => ({
			item:
				typeAheadState?.currentHandler?.id === TypeAheadAvailableNodes.MENTION
					? typeAheadState.activePanel
					: undefined,
			decoration: typeAheadState?.decorationElement,
			query: typeAheadState?.query ?? '',
		}),
	);
	const [submitted, setSubmitted] = useState<Invite[]>([]);
	const retain = useCallback(
		(invite: Invite) => setSubmitted((previous) => [...previous, invite]),
		[],
	);
	const remove = useCallback(
		(item: TypeAheadItem) =>
			setSubmitted((previous) => previous.filter((invite) => invite.item !== item)),
		[],
	);
	const recover = useCallback(
		(item: TypeAheadItem) => {
			const { typeAhead } = props.api;
			const input = typeAhead.sharedState.currentState()?.panelQueryElement;
			if (typeAhead.actions.closeItemPanel?.(item)) focusQuery(input);
			remove(item);
		},
		[props.api, remove],
	);
	const invites =
		item && decoration && !submitted.some((invite) => invite.item === item)
			? [...submitted, { item, query, decoration }]
			: submitted;
	return (
		<React.Fragment>
			{invites.map((invite) => (
				<InviteErrorBoundary key={invite.decoration.id} item={invite.item} onError={recover}>
					<InvitePopup
						Panel={props.Panel}
						api={props.api}
						editorView={props.editorView}
						popupsMountPoint={props.popupsMountPoint}
						popupsBoundariesElement={props.popupsBoundariesElement}
						popupsScrollableElement={props.popupsScrollableElement}
						invite={invite}
						retain={retain}
						remove={remove}
					/>
				</InviteErrorBoundary>
			))}
		</React.Fragment>
	);
}
