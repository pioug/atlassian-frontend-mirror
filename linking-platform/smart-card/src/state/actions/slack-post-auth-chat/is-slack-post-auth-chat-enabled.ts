import { fg } from '@atlaskit/platform-feature-flags/fg';

/** Read the rollout gate at the decision point so rollback takes effect during auth. */
// eslint-disable-next-line @atlaskit/platform/inline-usage -- Existing violation exposed by feature-gate subpath linting.
export const isSlackPostAuthChatEnabled = (): boolean =>
	fg('platform_sl_slack_post_auth_chat_open_fg');
