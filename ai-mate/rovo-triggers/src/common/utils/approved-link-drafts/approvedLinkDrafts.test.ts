import {
	APPROVED_LINK_DRAFTS,
	type ApprovedLinkDraftEntry,
	type ApprovedLinkDraftLink,
} from './approvedLinkDrafts';
import { getApprovedLinkDraftEntryProblem } from './getApprovedLinkDraftEntryProblem';
import { getApprovedLinkDraftPrompt } from './getApprovedLinkDraftPrompt';
import { type LinkDraftInput, readLinkDraftContent } from './readLinkDraftContent';

/**
 * Each campaign's links, exactly as Marketing supplied them, under the id of the entry that
 * approves them. Add a campaign's links here first: the test then prints the object each link
 * needs in `APPROVED_LINK_DRAFTS`. A message button that calls the helper with typed fields has
 * no link, so it is written as the helper's input.
 */
const CAMPAIGN_LINKS: Record<string, readonly (string | { prompt: string })[]> = {
	'engineering-preview': [
		'https://example.atlassian.net/chat?rovoChatPathway=chat&rovoChatPrompt=What%20should%20I%20focus%20on%20today%3F',
		{ prompt: 'What should I focus on today?' },
	],
	'engineering-preview-two-languages': [
		'https://example.atlassian.net/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Summarize%20my%20open%20work&rovoChatCampaign=engineering-preview',
		'https://example.atlassian.net/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=R%C3%A9sume%20mon%20travail%20en%20cours&rovoChatCampaign=engineering-preview',
	],
};

const CAMPAIGN_LINK_ROWS = Object.entries(CAMPAIGN_LINKS).flatMap(([id, links]) =>
	links.map((link) => [id, link] as const),
);

// What Chat is given when the link opens or the button is pressed.
const toInput = (link: string | { prompt: string }): LinkDraftInput =>
	typeof link === 'string'
		? { entry: 'url', query: new URL(link).searchParams }
		: { entry: 'helper', input: link };

const entryOf = (id: string): ApprovedLinkDraftEntry | undefined =>
	APPROVED_LINK_DRAFTS.find((entry) => entry.id === id);

// The objects an entry holds, or none while the entry is still to be written.
const linksOf = (id: string): readonly ApprovedLinkDraftLink[] => entryOf(id)?.links ?? [];

// The last day of an entry, so these checks do not start failing when an entry expires.
const lastDayOf = (expires = ''): number => Date.parse(`${expires}T12:00:00.000Z`);

// Unit tests run with the date fixed in 2017, so read the real clock for the 90-day limit.
const today = (): number => performance.timeOrigin + performance.now();

describe('the approved link drafts shipped with Chat', () => {
	it.each(APPROVED_LINK_DRAFTS.map((entry) => [entry.id, entry] as const))(
		'%s is an entry Chat accepts until it expires',
		(_id, entry) => {
			expect(getApprovedLinkDraftEntryProblem(entry, lastDayOf(entry.expires))).toBeUndefined();
		},
	);

	it.each(APPROVED_LINK_DRAFTS.map((entry) => [entry.id, entry] as const))(
		'%s expires no more than 90 days from today',
		(_id, entry) => {
			// An entry already expired is ignored by Chat. Only an expiry set too far ahead fails here.
			expect(getApprovedLinkDraftEntryProblem(entry, today())).not.toBe('expiryTooFarAway');
		},
	);

	it('gives every entry its own id', () => {
		const ids = APPROVED_LINK_DRAFTS.map((entry) => entry.id);

		expect(new Set(ids).size).toBe(ids.length);
	});

	it.each(CAMPAIGN_LINK_ROWS)('%s approves the campaign link %j', (id, link) => {
		const entry = entryOf(id);
		const content = readLinkDraftContent(toInput(link));

		// A link that carries something no entry can approve has no content to compare.
		expect(content).toBeDefined();
		// On failure, the expected value is the object to add to the entry's `links`.
		expect(linksOf(id)).toContainEqual(content);
		// Entries can expire on different days, so only this entry's peers that are still current
		// on its last day take part. A link approved twice is approved by neither.
		expect(
			getApprovedLinkDraftPrompt(toInput(link), content?.rovoChatPrompt, lastDayOf(entry?.expires)),
		).toBe(content?.rovoChatPrompt);
	});

	it('has a campaign link for every object of every entry', () => {
		const approvedByALink = CAMPAIGN_LINK_ROWS.map(([id, link]) => ({
			id,
			link: readLinkDraftContent(toInput(link)),
		}));

		APPROVED_LINK_DRAFTS.forEach(({ id, links }) => {
			links.forEach((link) => {
				expect(approvedByALink).toContainEqual({ id, link });
			});
		});
	});
});
