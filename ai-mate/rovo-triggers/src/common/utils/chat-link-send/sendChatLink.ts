import type { DocNode } from '@atlaskit/adf-schema/doc';
import type { Inline } from '@atlaskit/adf-schema/inline-content';

import type { ChatNewPayload } from '../../../types';
import { openChatLinkDraft } from '../chat-link-draft/openChatLinkDraft';
import { readChatLinkFields } from '../chat-link-draft/readChatLinkFields';
import { BROWSE_SKILLS, readLinkSkill } from '../params/buildLinkLaunchFields';
import { reportLinkSendOutcome } from '../params/link-launch-outcome';

// The skill chip Chat renders in a sent message. These are the values of
// `ROVO_SKILL_COMBINED_EXTENSION_KEY` and `ROVO_SKILL_EXTENSION_TYPE` in
// `@atlassian/conversation-assistant-content-transformer`, which this public package cannot import.
// The tests compare them with the originals.
const SKILL_EXTENSION_KEY = 'skill:skillTag';
const SKILL_EXTENSION_TYPE = 'com.atlassian.rovo.skill';

const LINE_BREAK = /\r\n|\r|\n/;

// The prompt as plain text: no markdown, no links and no skill tags are read from it. A line
// break stays a line break.
const toTextNodes = (text: string): Inline[] =>
	text
		.split(LINE_BREAK)
		.flatMap((line, index): Inline[] => [
			...(index > 0 ? [{ type: 'hardBreak' as const }] : []),
			...(line ? [{ type: 'text' as const, text: line }] : []),
		]);

/**
 * The message for a named skill: exactly one skill chip, then the prompt as written. The text is
 * not parsed, so a slash, a web address or backticks in it stay text and the message is sent, not
 * drafted.
 */
const toSkillPrompt = (skill: string, prompt: string | undefined): DocNode => ({
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'paragraph',
			content: [
				{
					type: 'inlineExtension',
					attrs: {
						extensionKey: SKILL_EXTENSION_KEY,
						extensionType: SKILL_EXTENSION_TYPE,
						parameters: { slug: skill },
					},
				},
				// The chip is followed by a space, as it is when Chat encodes "/skill prompt".
				...(prompt ? toTextNodes(` ${prompt}`) : []),
			],
		},
	],
});

/**
 * Sends the prompt and skill of the link an in-product button is configured with, in the panel
 * the link asks for, the way Rovo Chat sends a prompt on click today. Pass the button's configured
 * URL, never the page's address, and the `publish` function the button gets from `usePublish`, so
 * the event carries what that hook adds.
 *
 * The URL is read with the rules of a direct link. A skill the user cannot use is sent as written,
 * and Chat handles it as it does for a typed one. A link that only asks for the skill browser
 * sends nothing: `openChatLinkDraft` opens the browser in place, and when nothing on the page
 * takes it, Chat opens without it. The page is never reloaded.
 *
 * The URL is read as a Chat link whatever its `rovoChatPathway`: the button that carries it opens
 * Chat. A URL that cannot be read, or one with nothing to send, opens Chat empty and sends nothing.
 *
 * Call it only while `rovo_chat_campaign_new_params` is on: the caller owns the rollout branch.
 *
 * Each click on a URL that can be read records one `rovoChatLink handled` outcome, behind
 * `rovo_chat_campaign_attribution`, with the origin ID of the URL's `atlOrigin` and its campaign
 * ID. A click this publishes for is recorded with entry `send`. The skill browser opened in place
 * is recorded by the draft helper, with entry `helper`. A URL that cannot be read records none.
 */
export const sendChatLink = ({
	url,
	source,
	publish,
}: {
	url: string;
	/** The `chat-new` source the caller publishes with today. */
	source: string;
	/** From the caller's `usePublish` for the `ai-mate` topic. */
	publish: (payload: ChatNewPayload) => void;
}): void => {
	// The button already says this is a Chat link, so its pathway is not checked. The URL itself
	// is never rewritten, and the draft helper and Chat read the same input.
	const input = { url, isChatLink: true } as const;
	const fields = readChatLinkFields(input);
	if (!fields) {
		publish({ type: 'chat-new', source, consumeOnce: true, data: { dialogues: [] } });
		return;
	}
	const { prompt, surface } = fields;
	// Validated and gated as a direct link's skill is.
	const skill = readLinkSkill(fields.skill);

	// Nothing to send. The draft helper opens the skill browser in place, as a direct link does.
	// It publishes its own event, without what `publish` adds, which only matters for a prompt.
	if (
		skill === BROWSE_SKILLS &&
		prompt === undefined &&
		openChatLinkDraft(input, { loadLink: false }) === 'opened'
	) {
		return;
	}
	// The skill browser is not a skill to send. With a prompt, the prompt is sent alone.
	const namedSkill = skill === BROWSE_SKILLS ? undefined : skill;

	publish({
		type: 'chat-new',
		source,
		// One Chat handles the click. Chat keeps the latest event for a Chat that mounts later, and
		// when the panel changes, the closing Chat and the opening one would each send it.
		consumeOnce: true,
		// Undefined keeps the panel Chat opens today.
		...(surface !== undefined && { openChatMode: surface }),
		data: {
			dialogues: [],
			...(namedSkill !== undefined
				? {
						prompt: toSkillPrompt(namedSkill, prompt),
						requestedSkills: [namedSkill],
						// Reports the message as sent with a skill. The prompt is a document, so Chat sends
						// it as it is and does not read the type for anything else.
						placeholderType: 'skill' as const,
					}
				: prompt !== undefined && { prompt }),
		},
	});
	// One outcome per click sent here. The skill browser above is recorded by the draft helper, and
	// a URL that could not be read has no link to record.
	reportLinkSendOutcome(fields);
};
