import type { ApprovedLinkDraftEntry } from './approvedLinkDrafts';
import { getApprovedLinkDraftEntryProblem } from './getApprovedLinkDraftEntryProblem';

const NOW = Date.UTC(2027, 0, 15, 12);
const PROMPT = 'Summarize my open work';

const ENTRY: ApprovedLinkDraftEntry = {
	id: 'open-work',
	expires: '2027-02-28',
	links: [{ rovoChatPrompt: PROMPT }],
};

const withPrompt = (rovoChatPrompt: unknown): unknown => ({
	...ENTRY,
	links: [{ rovoChatPrompt }],
});

describe('getApprovedLinkDraftEntryProblem', () => {
	it('accepts a well-formed entry', () => {
		expect(getApprovedLinkDraftEntryProblem(ENTRY, NOW)).toBeUndefined();
	});

	it.each([
		['notAnEntry', null],
		['notAnEntry', [ENTRY]],
		['unknownField', { ...ENTRY, audience: 'admins' }],
		['unknownField', { ...ENTRY, linkTypes: ['in-product'] }],
		['idInvalid', { ...ENTRY, id: 'Open Work' }],
		['idInvalid', { ...ENTRY, id: '' }],
		['expiryInvalid', { ...ENTRY, expires: '28/02/2027' }],
		['expiryInvalid', { ...ENTRY, expires: '2027-02-31' }],
		['expiryInvalid', { ...ENTRY, expires: undefined }],
		['expired', { ...ENTRY, expires: '2027-01-14' }],
		['expiryTooFarAway', { ...ENTRY, expires: '2027-04-16' }],
		['linksMissing', { ...ENTRY, links: [] }],
		['linksMissing', { ...ENTRY, links: undefined }],
		['linkInvalid', { ...ENTRY, links: [PROMPT] }],
		['linkInvalid', { ...ENTRY, links: [{ rovoChatPrompt: PROMPT }, undefined] }],
		['linkInvalid', { ...ENTRY, links: [{ prompt: PROMPT }] }],
		['linkInvalid', { ...ENTRY, links: [{ rovoChatPrompt: PROMPT, rovoChatAgentId: 'a' }] }],
		['linkInvalid', { ...ENTRY, links: [{ rovoChatPrompt: PROMPT, rovoChatTriggerOpen: 'true' }] }],
		['promptMissing', { ...ENTRY, links: [{}] }],
		['promptMissing', { ...ENTRY, links: [{ rovoChatSkill: 'get-data-insights' }] }],
		['promptMissing', withPrompt('')],
		['promptMissing', withPrompt({ prompt: PROMPT })],
		['skillNotUsable', { ...ENTRY, links: [{ rovoChatPrompt: PROMPT, rovoChatSkill: '' }] }],
		['skillNotUsable', { ...ENTRY, links: [{ rovoChatPrompt: PROMPT, rovoChatSkill: undefined }] }],
		[
			'skillNotUsable',
			{ ...ENTRY, links: [{ rovoChatPrompt: PROMPT, rovoChatSkill: 'a\u200Bb' }] },
		],
		['modeNotUsable', { ...ENTRY, links: [{ rovoChatPrompt: PROMPT, rovoChatMode: ' work' }] }],
		['modeNotUsable', { ...ENTRY, links: [{ rovoChatPrompt: PROMPT, rovoChatMode: 42 }] }],
		['promptNotUsable', withPrompt(' Summarize my open work')],
		['promptNotUsable', withPrompt('undefined')],
		['promptHasInvisibleCharacter', withPrompt('Summarize\u200B my work')],
		['promptHasInvisibleCharacter', withPrompt('Summarize\nmy work')],
		['promptHasInvisibleCharacter', withPrompt('Summarize \u{E0041} work')],
		['promptHasInvisibleCharacter', withPrompt('Summarize \uD800 work')],
		// Characters Unicode marks as default ignorable, and one from a private-use area.
		['promptHasInvisibleCharacter', withPrompt('Summarize\uFE0F my work')],
		['promptHasInvisibleCharacter', withPrompt('Summarize\u034F my work')],
		['promptHasInvisibleCharacter', withPrompt('Summarize\u3164my work')],
		['promptHasInvisibleCharacter', withPrompt('Summarize \uE000 work')],
		['promptHasMentionOrSlashCommand', withPrompt('Ask @Alex for a summary')],
		['promptHasMentionOrSlashCommand', withPrompt('/create a page')],
		['promptHasMentionOrSlashCommand', withPrompt('Then run /schedule')],
	])('reports %s', (problem, entry) => {
		expect(getApprovedLinkDraftEntryProblem(entry, NOW)).toBe(problem);
	});

	it('accepts the last day of a 90-day approval', () => {
		expect(
			getApprovedLinkDraftEntryProblem({ ...ENTRY, expires: '2027-04-15' }, NOW),
		).toBeUndefined();
	});

	it('accepts accented letters, other scripts and emoji that need no variation selector', () => {
		expect(
			getApprovedLinkDraftEntryProblem(
				{
					...ENTRY,
					links: [
						{ rovoChatPrompt: 'Résume mon travail' },
						{ rovoChatPrompt: '今週の作業を要約して 👍🏽' },
					],
				},
				NOW,
			),
		).toBeUndefined();
	});

	it('accepts a link with a skill and a mode', () => {
		expect(
			getApprovedLinkDraftEntryProblem(
				{
					...ENTRY,
					links: [
						{ rovoChatPrompt: PROMPT, rovoChatSkill: 'get-data-insights', rovoChatMode: 'work' },
					],
				},
				NOW,
			),
		).toBeUndefined();
	});

	it('accepts a slash inside a word', () => {
		expect(
			getApprovedLinkDraftEntryProblem(withPrompt('List my open and/or blocked work'), NOW),
		).toBeUndefined();
	});
});
