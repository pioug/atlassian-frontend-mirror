import React, { useCallback } from 'react';

import Loadable from 'react-loadable';

import type { UserType as MentionUserType } from '@atlaskit/adf-schema/mention';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import ResourcedMention from '@atlaskit/mention/resourced-mention';
import type { MentionProvider } from '@atlaskit/mention/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- TODO: migrate to @atlaskit/primitives/compiled
import { Anchor } from '@atlaskit/primitives/anchor';
import { navigateToTeamsApp } from '@atlaskit/teams-app-config/utils/teams-app-navigation/navigate-to-teams-app';

import { editorAnalyticsChannel } from '../../analytics/editorAnalyticsChannel';
import type { DispatchAnalyticsEvent } from '../../analytics/types/dispatch-analytics-event';
import { ACTION_SUBJECT } from '../../analytics/types/enums';
import type { ProfilecardProvider } from '../../provider-factory/profile-card-provider';
import { ErrorBoundary } from '../ErrorBoundary';
import type { MentionEventHandler } from '../EventHandlers';

// Lazy-loaded so the agent profile card chunk (and its `@atlaskit/rovo-agent-components`
// dependency) stays off the critical path — it is only fetched when an agent mention
// (`userType === 'APP'`) actually renders, never for person mentions.
const loadAgentProfileCardTrigger = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_profilecard/agent-profile-card-trigger" */
		'@atlaskit/profilecard/agent-profile-card-trigger'
	).then((mod) => mod.AgentProfileCardTrigger);

const loadAgentProfileCardTriggerModule = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_profilecard/agent-profile-card-trigger" */
		'@atlaskit/profilecard/agent-profile-card-trigger'
	).then((module) => ({ default: module.AgentProfileCardTrigger }));
const AgentProfileCardTriggerLazy = React.lazy(loadAgentProfileCardTriggerModule);

const AgentProfileCardTriggerLoadable = Loadable({
	loader: loadAgentProfileCardTrigger,
	loading: () => null,
});

type AgentProfileCardTriggerProps = React.ComponentPropsWithRef<
	(typeof import('@atlaskit/profilecard/agent-profile-card-trigger'))['AgentProfileCardTrigger']
>;

const AgentProfileCardTrigger: React.ComponentType<AgentProfileCardTriggerProps> = (props) => {
	const { createAnalyticsEvent } = useAnalyticsEvents();
	const fireAnalyticsEvent = useCallback<DispatchAnalyticsEvent>(
		(event) => {
			createAnalyticsEvent(event).fire(editorAnalyticsChannel);
		},
		[createAnalyticsEvent],
	);

	return isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary
			component={ACTION_SUBJECT.EDITOR}
			dispatchAnalyticsEvent={fireAnalyticsEvent}
			fallbackComponent={null}
		>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading */}
				<AgentProfileCardTriggerLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading
		<AgentProfileCardTriggerLoadable {...props} />
	);
};

// Ignored via go/ees005
// eslint-disable-next-line require-unicode-regexp
const AT_PREFIX_REGEX = /^@/;

export interface Props {
	accessLevel?: string;
	appType?: string | null;
	autoFocus?: boolean;
	avatarUrl?: string;
	id: string;
	isAvatarImagePreShaped?: boolean;
	isRovoChat?: boolean;
	localId?: string;
	mentionProvider?: Promise<MentionProvider>;
	onClick?: MentionEventHandler;
	onMouseEnter?: MentionEventHandler;
	onMouseLeave?: MentionEventHandler;
	profilecardProvider: ProfilecardProvider;
	renderAvatarSlot?: boolean;
	ssrPlaceholderId?: string;
	text: string;
	userType?: MentionUserType;
}

/**
 * Renders a mention chip wrapped in the appropriate profile card trigger.
 * 1. Agent mentions (`userType === 'APP'`, behind the `rovo_chat_mention_agents` experiment) open the Rovo agent profile card on click.
 * 2. Otherwise renders the person profile card via the provider's `renderUserMentionCard`, falling back to a profile link.
 */
export default function MentionWithProfileCard({
	id,
	text,
	accessLevel,
	appType,
	avatarUrl,
	isAvatarImagePreShaped,
	mentionProvider,
	profilecardProvider,
	onClick,
	onMouseEnter,
	onMouseLeave,
	renderAvatarSlot,
	isRovoChat,
	localId,
	ssrPlaceholderId,
	userType,
}: Props): React.JSX.Element {
	const { cloudId, renderAgentMentionCard, renderUserMentionCard, resourceClient } =
		profilecardProvider;

	const mention = (
		<ResourcedMention
			id={id}
			text={text}
			accessLevel={accessLevel}
			appType={appType}
			avatarUrl={avatarUrl}
			isAvatarImagePreShaped={isAvatarImagePreShaped}
			localId={localId}
			userType={userType}
			mentionProvider={mentionProvider}
			onClick={onClick}
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			renderAvatarSlot={renderAvatarSlot}
			isRovoChat={isRovoChat}
			ssrPlaceholderId={ssrPlaceholderId}
		/>
	);

	// Agent mentions (userType 'APP') open the Rovo agent profile card on click.
	if (userType === 'APP' && cloudId && isExperimentEnabled('rovo_chat_mention_agents')) {
		if (renderAgentMentionCard) {
			return (
				<>
					{renderAgentMentionCard({
						accountId: id,
						children: mention,
						cloudId,
					})}
				</>
			);
		}

		return (
			<AgentProfileCardTrigger
				agentId={id}
				agentIdType={
					isExperimentEnabled('platform_editor_comment_mention_card_fixes') ? 'identity' : undefined
				}
				cloudId={cloudId}
				resourceClient={resourceClient}
				trigger="click"
			>
				{mention}
			</AgentProfileCardTrigger>
		);
	}

	if (renderUserMentionCard) {
		const prefilledProfileData = { accountId: id, name: text.replace(AT_PREFIX_REGEX, '') };
		return (
			<>
				{renderUserMentionCard({
					userId: id,
					cloudId,
					children: mention,
					localId,
					prefilledProfileData,
				})}
			</>
		);
	}

	const { href, target } = navigateToTeamsApp({
		type: 'USER',
		payload: { userId: id },
		cloudId,
	});

	return (
		<Anchor
			href={href}
			target={target}
			rel="noopener noreferrer"
			testId="mention-with-profilecard-link-fallback"
		>
			{mention}
		</Anchor>
	);
}
