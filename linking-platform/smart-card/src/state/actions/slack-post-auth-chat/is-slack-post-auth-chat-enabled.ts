import { fg } from '@atlaskit/platform-feature-flags/fg';

/** Read the rollout gate at the decision point so rollback takes effect during auth. */
export const isSlackPostAuthChatEnabled = (): boolean =>
	fg('platform_sl_slack_post_auth_chat_open_fg');
