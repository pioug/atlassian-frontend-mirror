/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { ReactNode } from 'react';
import React from 'react';

import { css, jsx } from '@compiled/react';
import { useIntl } from 'react-intl';

import type AnalyticsEvent from '@atlaskit/analytics-next/AnalyticsEvent';
import AvatarGroup from '@atlaskit/avatar-group/avatar-group';
import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import { ACTION, ACTION_SUBJECT, EVENT_TYPE } from '@atlaskit/editor-common/analytics/types/enums';
import type { AnalyticsEventPayload } from '@atlaskit/editor-common/analytics/types/events';
import type { CollabParticipant } from '@atlaskit/editor-common/collab';
import type { FeatureFlags } from '@atlaskit/editor-common/types/feature-flags';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { ReadOnlyParticipants } from '@atlaskit/editor-plugin-collab-edit/types';
import { Selection } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import type { AvatarGroupPlugin } from '../avatarGroupPluginType';
import { fetchUserNames } from '../services/fetch-user-names';
import toAvatar from './to-avatar';

// @compiled/react rather than @atlaskit/css: the nested selectors below reach into AvatarGroup
// and the invite-to-edit button, which the strict @atlaskit/css types do not allow.
const avatarContainerStyles = css({
	marginRight: token('space.100'),
	display: 'flex',
	alignItems: 'center',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&& > ul': {
		listStyleType: 'none',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'div:last-child button.invite-to-edit': {
		borderRadius: token('radius.full'),
		height: '32px',
		width: '32px',
		paddingTop: token('space.025'),
		paddingRight: token('space.025'),
		paddingBottom: token('space.025'),
		paddingLeft: token('space.025'),
	},
});

interface AvatarsProps {
	children: ReactNode;
	editorAnalyticsAPI: EditorAnalyticsAPI | undefined;
	editorAPI: ExtractInjectionAPI<AvatarGroupPlugin> | undefined;
	editorView?: EditorView;
	featureFlags: FeatureFlags;
	participants: ReadOnlyParticipants | undefined;
	sessionId?: string;
}

const scrollToCollabCursor = (
	editorAPI: ExtractInjectionAPI<AvatarGroupPlugin> | undefined,
	participants: CollabParticipant[],
	sessionId: string | undefined,
	// analytics: AnalyticsEvent | undefined,
	index: number,
	editorAnalyticsAPI: EditorAnalyticsAPI | undefined,
) => {
	const selectedUser = participants[index];
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	const cursorPos = selectedUser.cursorPos;
	if (selectedUser && cursorPos !== undefined && selectedUser.sessionId !== sessionId) {
		const analyticsPayload: AnalyticsEventPayload = {
			action: ACTION.MATCHED,
			actionSubject: ACTION_SUBJECT.SELECTION,
			eventType: EVENT_TYPE.TRACK,
		};

		editorAPI?.core?.actions?.execute(({ tr }) => {
			tr.setSelection(Selection.near(tr.doc.resolve(cursorPos)));
			editorAnalyticsAPI?.attachAnalyticsEvent(analyticsPayload)(tr);
			tr.scrollIntoView();
			return tr;
		});

		editorAPI?.core?.actions?.focus();
	}
};

const getMissingActingUserIdsKey = (
	participants: CollabParticipant[],
	userNamesById: Record<string, string>,
): string => {
	const participantUserIds = new Set<string>();
	const missingActingUserIds = new Set<string>();

	for (const participant of participants) {
		if (participant.userId) {
			participantUserIds.add(participant.userId);
		}
	}

	for (const participant of participants) {
		const actingUserId = participant.actingUserId;

		if (actingUserId && !participantUserIds.has(actingUserId) && !userNamesById[actingUserId]) {
			missingActingUserIds.add(actingUserId);
		}
	}

	let missingActingUserIdsKey = '';
	for (const actingUserId of missingActingUserIds) {
		missingActingUserIdsKey = missingActingUserIdsKey
			? `${missingActingUserIdsKey}|${actingUserId}`
			: actingUserId;
	}

	return missingActingUserIdsKey;
};

export const Avatars: React.MemoExoticComponent<(props: AvatarsProps) => React.JSX.Element | null> =
	React.memo((props: AvatarsProps): React.JSX.Element | null => {
		const { sessionId, featureFlags, editorAPI } = props;
		const intl = useIntl();
		const [userNamesById, setUserNamesById] = React.useState<Record<string, string>>({});
		// .slice() turns ReadonlyArray<CollabParticipant> into a mutable CollabParticipant[]
		const participants = props.participants?.toArray()?.slice();
		const missingActingUserIdsKey = React.useMemo((): string => {
			if (
				!participants ||
				!(
					isExperimentEnabled('agentic_presence_facepile_master_exp') &&
					fg('platform_move_presence_agents')
				)
			) {
				return '';
			}

			return getMissingActingUserIdsKey(participants, userNamesById);
		}, [participants, userNamesById]);

		React.useEffect(() => {
			if (!missingActingUserIdsKey) {
				return;
			}

			let cancelled = false;

			fetchUserNames(missingActingUserIdsKey.split('|')).then((namesById) => {
				if (cancelled || !Object.keys(namesById).length) {
					return;
				}

				setUserNamesById((currentNamesById) => ({
					...currentNamesById,
					...namesById,
				}));
			});

			return () => {
				cancelled = true;
			};
		}, [missingActingUserIdsKey]);

		if (!participants) {
			return null;
		}

		// eslint-disable-next-line @atlassian/perf-linting/no-expensive-computations-in-render -- Ignored via go/ees017 (to be fixed)
		const avatars = participants
			.sort((p) => (p.sessionId === sessionId ? -1 : 1))
			.map((participant) =>
				toAvatar(participant, editorAPI, intl.formatMessage, participants, userNamesById),
			);

		if (!avatars.length) {
			return null;
		}

		return (
			<div css={avatarContainerStyles}>
				<AvatarGroup
					appearance="stack"
					size="medium"
					data={avatars}
					maxCount={3}
					// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
					onAvatarClick={(
						_event: React.MouseEvent,
						_analytics: AnalyticsEvent | undefined,
						index: number,
					) => {
						const allowCollabAvatarScroll = featureFlags?.collabAvatarScroll;

						// user does not need to scroll to their own position (index 0)
						if (allowCollabAvatarScroll && index > 0) {
							scrollToCollabCursor(
								editorAPI,
								participants,
								props.sessionId,
								index,
								props.editorAnalyticsAPI,
							);
						}
					}}
				/>
				{props.children}
			</div>
		);
	});
