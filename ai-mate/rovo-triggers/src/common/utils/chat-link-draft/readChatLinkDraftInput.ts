import { BROWSE_SKILLS } from '../params/buildLinkLaunchFields';
import { type ChatLinkFields, readChatLinkFields } from './readChatLinkFields';

export type ChatLinkDraftFields = ChatLinkFields & { prompt: string };

/**
 * Reduces helper input to the link fields Chat acts on, or undefined when it is not a usable chat
 * link. Only the query of a URL is read: nothing here or downstream navigates to it. Both the
 * helper and Chat call this on the original input, so neither trusts the other's reading.
 */
export const readChatLinkDraftInput = (input: unknown): ChatLinkDraftFields | undefined => {
	const fields = readChatLinkFields(input);
	if (!fields) {
		return undefined;
	}
	const { prompt } = fields;
	if (prompt !== undefined) {
		return { ...fields, prompt };
	}
	// A direct link can open the skill browser without a prompt, so a button URL can too. Its
	// draft is empty. A call with the fields by name still needs a prompt.
	const isUrl = typeof input === 'object' && input !== null && 'url' in input;
	return isUrl && fields.skill === BROWSE_SKILLS ? { ...fields, prompt: '' } : undefined;
};
