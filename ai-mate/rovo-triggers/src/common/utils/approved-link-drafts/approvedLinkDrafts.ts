/**
 * Approved link drafts
 *
 * A prompt that reaches Chat from a link or from the in-product message helper opens as an
 * editable draft under a "Review this prompt before sending" banner. A draft listed here opens
 * without the banner. Nothing else about the draft changes. The user still reads it, can edit
 * it, and chooses whether to send it.
 *
 * How an entry maps to a link
 *
 * An entry holds one object per campaign link. The object is the link's content parameters, the
 * ones that decide what the composer receives, each under the name the link uses and with its
 * decoded value. Marketing's link
 *
 *   https://example.atlassian.net/wiki?rovoChatPathway=chat&rovoChatPrompt=Plan%20my%20week&rovoChatCampaign=spring
 *
 * is approved by `{ rovoChatPrompt: 'Plan my week' }`. Chat sorts every key that starts with
 * `rovoChat`, in any letter case, into one of four roles.
 *
 * - Content is `rovoChatPrompt`, `rovoChatSkill` and `rovoChatMode`. The link's content must
 *   equal one object here exactly, with no parameter missing and none extra.
 * - Delivery is `rovoChatPathway=chat`, which every link needs, `rovoChatTriggerOpen=true` and
 *   `rovoChatSurface` (`sidebar` or `mini-modal`). They are allowed and are not part of an entry.
 * - Tracking is `rovoChatCampaign`. Whether it is present, valid or repeated changes nothing.
 * - Anything else keeps the banner, for example an agent, a conversation or attached context. So
 *   does a repeated key or a key in another spelling. The draft still opens.
 *
 * The host, the path, the order of the parameters and parameters that are not Chat's are not
 * compared, so the same link works on any page that hosts Chat. A typed call to the in-product
 * message helper, `openChatLinkDraft`, matches by its `prompt` and may carry only `prompt`,
 * `surface`, `campaign` and `atlOrigin`. A helper call with a button URL is read as that link.
 *
 * Approval is read from the launch's original input, before Chat removes its parameters from
 * the address. `readLinkDraftContent.ts` holds the roles as Chat applies them.
 *
 * Adding an entry
 *
 * 1. Marketing supplies each campaign link and an end date, and a content reviewer approves the
 *    exact wording.
 * 2. Paste the links, unedited, into `CAMPAIGN_LINKS` in `approvedLinkDrafts.test.ts` under a
 *    new id and run the test. It prints the object for each link, or fails on a link that
 *    carries something no entry can approve.
 * 3. Add the entry here with that id, the end date and the printed objects, and run the test
 *    again.
 * 4. Open a pull request of its own, one per campaign, and name the content reviewer in it. An
 *    engineer reviews the code change.
 * 5. After release, open each campaign link and check that the draft opens without the banner.
 *
 * Removing an entry
 *
 * Delete the entry in a pull request. This is the only way to withdraw an approval, and it takes
 * effect as each product releases the change. When the withdrawal is urgent, turn on the
 * `rovo_chat_campaign_force_review_banner` dynamic config first. It shows the banner for every
 * link draft, including one already open, and stays on until the removal has shipped in every
 * product that hosts Chat.
 *
 * Matching is exact
 *
 * A link matches when each content value has the same code points as the entry's: no case
 * folding, no Unicode normalization and no whitespace trimming. A capital letter, a trailing
 * space or a different apostrophe is a different prompt and keeps the banner. A translation is a
 * different prompt too, so each language a campaign sends needs its own object, with the wording
 * copied from the campaign and approved in that language.
 *
 * What an entry can approve
 *
 * - A prompt of one line of plain text. Chat reads a link prompt as Markdown, so wording that
 *   Markdown turns into formatting, a link or a list never matches the draft Chat inserts and
 *   keeps the banner. The checks in this folder do not catch that, so keep Markdown syntax out
 *   of the wording, for example a leading `#`, `-` or `1.`, or text wrapped in `*`, `_` or
 *   backticks.
 * - No `@`, and no word that starts with `/`, so a prompt cannot carry a mention or a slash
 *   command.
 * - No invisible characters, so the reviewer sees everything the user will see. That rules out
 *   control and format characters, private-use characters, and every code point Unicode marks as
 *   default ignorable, which includes the variation selector some emoji end with.
 * - Wording that does not depend on the page it opens on, because the page is not compared.
 * - A skill and a mode, each by the exact value the link carries.
 * - An expiry no more than 90 days away. An entry that expires later is ignored until it is
 *   within 90 days. The date is checked when the link opens. Delete an entry once it has expired.
 * - No other fields. An entry with a field this file does not define, such as an audience rule,
 *   is ignored, because an approval must apply to every recipient or to none.
 *
 * Skill and mode
 *
 * Chat does not apply a skill or a mode from a link yet, so today such a link opens its prompt
 * alone. The list already compares both. An entry written for a link that carries them keeps
 * working when Chat starts applying them, and a link that adds, drops or changes one keeps the
 * banner. The work that applies them (TREX-2921 for the skill, TREX-2938 for the mode) must
 * apply the decoded value this list compared, or nothing. Hydration confirms only that the
 * composer receives the approved prompt. A typed helper call cannot carry a skill or a mode
 * yet. To let it, permit the field in `readLinkDraftContent.ts` and return it as content.
 *
 * Security
 *
 * - Anyone can craft a link, and the tracking ID, the origin and the destination say nothing
 *   about the wording. Only an exact match with an object in this list hides the banner.
 * - A hidden banner grants no access, sends nothing and approves no plan or schedule.
 * - This file ships to every browser and is published to npm, so it must hold no secret and no
 *   wording that is still under embargo.
 * - A malformed entry, an expired entry, two entries with the same `id`, or the same link
 *   approved twice are ignored, and the banner shows. Removing one entry must always be enough
 *   to withdraw what it approves.
 * - Chat hides the banner only while the `rovo_chat_campaign_new_params` gate is on and the
 *   `rovo_chat_campaign_force_review_banner` dynamic config says the banner is not forced. A
 *   value Chat cannot read counts as forced.
 * - Product Security signs off the workflow before customer launch (TREX-2859).
 */

/**
 * One campaign link, as its content parameters. Each key is the name the link uses and each
 * value is the decoded value.
 */
export type ApprovedLinkDraftLink = {
	/** The decoded value of `rovoChatPrompt`, or `prompt` in a typed helper call. */
	rovoChatPrompt: string;
	/** The decoded value of `rovoChatSkill`. Leave it out for a link that carries none. */
	rovoChatSkill?: string;
	/** The decoded value of `rovoChatMode`. Leave it out for a link that carries none. */
	rovoChatMode?: string;
};

export type ApprovedLinkDraftEntry = {
	/**
	 * A name for the campaign, used in reviews and when removing it. Lowercase letters, digits and
	 * hyphens. Chat never reads it from a link.
	 */
	id: string;
	/** The last day the entry applies, in UTC, as `YYYY-MM-DD`. No more than 90 days away. */
	expires: string;
	/** One object per campaign link. Add one per language the campaign sends. */
	links: readonly ApprovedLinkDraftLink[];
};

/**
 * The entries below were written by Chat Engineering to exercise the list before launch. No
 * content reviewer has approved them. Before customer launch, a content reviewer approves them
 * or reviewed campaign entries replace them. Until then the banner stays wherever
 * `rovo_chat_campaign_new_params` is off. The links they approve are in `CAMPAIGN_LINKS` in
 * `approvedLinkDrafts.test.ts`.
 */
export const APPROVED_LINK_DRAFTS: readonly ApprovedLinkDraftEntry[] = [
	{
		id: 'engineering-preview',
		expires: '2027-03-05',
		links: [{ rovoChatPrompt: 'What should I focus on today?' }],
	},
	{
		id: 'engineering-preview-two-languages',
		expires: '2027-03-05',
		links: [
			{ rovoChatPrompt: 'Summarize my open work' },
			// The same campaign in French. A translation is a link of its own.
			{ rovoChatPrompt: 'Résume mon travail en cours' },
		],
	},
];
