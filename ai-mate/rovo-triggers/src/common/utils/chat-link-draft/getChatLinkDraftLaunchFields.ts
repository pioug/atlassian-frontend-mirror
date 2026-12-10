import { buildLinkLaunchFields, type LinkLaunchFields } from '../params/buildLinkLaunchFields';
import type { ChatLinkDraftFields } from './readChatLinkDraftInput';

export const getChatLinkDraftLaunchFields = (fields: ChatLinkDraftFields): LinkLaunchFields =>
	buildLinkLaunchFields(fields, 'helper');
