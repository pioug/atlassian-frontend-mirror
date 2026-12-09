/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { jsx } from '@compiled/react';

import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import type {
	InlineInvitePopupResult,
	MentionDisabledState,
	MentionDisabledStateInput,
	MentionProvider,
} from '@atlaskit/mention/types';

import type { MentionsPlugin } from '../mentionsPluginType';

interface Props {
	api: ExtractInjectionAPI<MentionsPlugin> | undefined;
	editorView: EditorView;
	mentionProvider: Promise<MentionProvider> | undefined;
}

type PendingMention = { email: string; localId: string };

// Match the fixed width of the Editor typeahead picker.
const INLINE_INVITE_POPUP_WIDTH = 320;

const findMentionRange = (doc: PMNode, localId: string): { from: number; to: number } | null => {
	let range: { from: number; to: number } | null = null;
	doc.descendants((node, pos) => {
		if (range) {
			return false;
		}
		if (node.type.name === 'mention' && node.attrs.localId === localId) {
			range = { from: pos, to: pos + node.nodeSize };
			return false;
		}
		return true;
	});
	return range;
};

const findMentionAnchor = (editorView: EditorView, localId: string): HTMLElement | null => {
	const range = findMentionRange(editorView.state.doc, localId);
	const dom = range ? editorView.nodeDOM(range.from) : null;
	return dom instanceof HTMLElement ? dom : null;
};

export const InlineInvitePopupContainer = ({
	mentionProvider,
	api,
	editorView,
}: Props): JSX.Element | null => {
	const [provider, setProvider] = useState<MentionProvider | null>(null);
	const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
	const pendingMentionRef = useRef<PendingMention | null>(null);

	const removePendingMention = useCallback(() => {
		const pending = pendingMentionRef.current;
		pendingMentionRef.current = null;
		if (pending && api?.core?.actions?.execute) {
			api.core.actions.execute(({ tr }) => {
				const range = findMentionRange(tr.doc, pending.localId);
				return range && tr.doc.nodeAt(range.from)?.attrs.id === pending.localId
					? tr.delete(range.from, range.to)
					: null;
			});
		}
	}, [api]);
	const removePendingMentionRef = useRef(removePendingMention);
	// Sync before provider cleanup when the API and provider change together.
	useLayoutEffect(() => {
		removePendingMentionRef.current = removePendingMention;
	}, [removePendingMention]);

	useEffect(() => {
		if (!mentionProvider) {
			return;
		}

		let isMounted = true;
		let cleanupProvider: (() => void) | undefined;

		mentionProvider
			.then((resolvedProvider) => {
				// A legacy provider can supply a popup before it supplies the new invite row.
				if (
					!isMounted ||
					!resolvedProvider.InlineInvitePopup ||
					!resolvedProvider.getInlineInviteOption
				) {
					return;
				}

				const originalGetMentionDisabledState =
					resolvedProvider.getMentionDisabledState?.bind(resolvedProvider);

				resolvedProvider.getMentionDisabledState = (
					mention: MentionDisabledStateInput,
				): MentionDisabledState | undefined => {
					if (pendingMentionRef.current?.localId === mention.id) {
						return { disabled: true };
					}
					return originalGetMentionDisabledState?.(mention);
				};

				cleanupProvider = () => {
					if (originalGetMentionDisabledState) {
						resolvedProvider.getMentionDisabledState = originalGetMentionDisabledState;
					} else {
						delete resolvedProvider.getMentionDisabledState;
					}
				};

				setProvider(resolvedProvider);
			})
			.catch(() => {});

		return () => {
			isMounted = false;
			removePendingMentionRef.current();
			cleanupProvider?.();
			setProvider(null);
		};
	}, [mentionProvider]);

	const handleDismiss = useCallback(() => {
		removePendingMention();
		setAnchorElement(null);
	}, [removePendingMention]);

	const handleInviteComplete = useCallback(
		(result: InlineInvitePopupResult) => {
			const pending = pendingMentionRef.current;
			if (!pending) {
				return;
			}

			const invitedUser = result.invited[0] ?? result.requested[0];
			if (result.failure || !invitedUser?.id) {
				// Keep the pending chip as the anchor until the feedback is dismissed.
				return;
			}
			if (invitedUser.email !== pending.email || !api?.core?.actions?.execute) {
				return;
			}

			// Jira resolves mentions from the ADF when the comment or description is saved.
			const { id: userId } = invitedUser;
			api.core.actions.execute(({ tr }) => {
				const range = findMentionRange(tr.doc, pending.localId);
				const mention = range ? tr.doc.nodeAt(range.from) : null;
				return range && mention
					? tr.setNodeMarkup(range.from, undefined, { ...mention.attrs, id: userId })
					: null;
			});
			pendingMentionRef.current = null;
			// The account ID change replaces the mention's DOM node.
			setAnchorElement(findMentionAnchor(editorView, pending.localId));
		},
		[api, editorView],
	);

	const handleReady = useCallback(
		(show: ((email: string) => void) | null) => {
			if (!provider) {
				return;
			}
			if (show) {
				provider.showInlineInvitePopup = (email, localId) => {
					pendingMentionRef.current = { email, localId };
					setTimeout(() => {
						if (pendingMentionRef.current?.localId !== localId) {
							return;
						}
						setAnchorElement(findMentionAnchor(editorView, localId));
						show(email);
					}, 0);
				};
			} else {
				delete provider.showInlineInvitePopup;
			}
		},
		[provider, editorView],
	);

	if (!provider?.InlineInvitePopup || !api?.core?.actions?.execute) {
		return null;
	}

	const PopupComponent = provider.InlineInvitePopup;
	return (
		<PopupComponent
			anchorElement={anchorElement}
			width={INLINE_INVITE_POPUP_WIDTH}
			onInviteComplete={handleInviteComplete}
			onDismiss={handleDismiss}
			onReady={handleReady}
		/>
	);
};
