import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { ChatLinkDraftPayload } from '../../../types';
import { getApprovedLinkDraftPrompt } from '../approved-link-drafts/getApprovedLinkDraftPrompt';
import { acceptChatLinkDraft } from '../chat-link-draft/acceptChatLinkDraft';
import { getRovoParams } from './index';
import {
	beginLinkDraft,
	beginLinkLaunchFromPrompt,
	cancelLinkLaunch,
	getApprovedLinkDraftPromptForDraft,
	releaseLinkInputAfterCleanup,
	takeLinkHydration,
	takeLinkOpen,
} from './link-launch';

// Unit tests run with the date fixed at 16 Aug 2017, so the entries expire around that day.
jest.mock('../approved-link-drafts/approvedLinkDrafts', () => ({
	APPROVED_LINK_DRAFTS: [
		{
			id: 'open-work',
			expires: '2017-09-30',
			links: [{ rovoChatPrompt: 'Summarize my open work' }],
		},
		{
			id: 'data-insights',
			expires: '2017-09-30',
			links: [
				{
					rovoChatPrompt: 'Find trends in my data',
					rovoChatSkill: 'get-data-insights',
					rovoChatMode: 'work',
				},
			],
		},
		{
			id: 'expired',
			expires: '2017-08-15',
			links: [{ rovoChatPrompt: 'Plan my week' }],
		},
	],
}));

// The real matcher, watched so a test can tell a draft the list turned down from one the gates
// held back.
jest.mock('../approved-link-drafts/getApprovedLinkDraftPrompt', () => {
	const actual = jest.requireActual('../approved-link-drafts/getApprovedLinkDraftPrompt');
	return {
		...actual,
		getApprovedLinkDraftPrompt: jest.fn(actual.getApprovedLinkDraftPrompt),
	};
});

const matcher = jest.mocked(getApprovedLinkDraftPrompt);
// The gates are off unless a test forces them, and that alone keeps the banner. A draft the list
// approved would still show here as a wording the matcher returned.
const expectNoListApproval = (): void => {
	expect(matcher).not.toHaveReturnedWith(expect.any(String));
};

const GATES = [
	'rovo_chat_campaign_new_params',
	'rovo_chat_strict_boolean_url_params',
	'rovo_chat_params_single_decode',
	'rovo_chat_url_param_fixes',
] as const;

const APPROVED = 'Summarize my open work';
const UNAPPROVED = 'Summarize my closed work';
const WITH_SKILL = 'Find trends in my data';
const SKILL_AND_MODE = '&rovoChatSkill=get-data-insights&rovoChatMode=work';
const IN_PRODUCT = '/chat?rovoChatTriggerOpen=true&rovoChatPathway=chat';
const FULL_PAGE = '/chat?rovoChatPathway=chat';
const AVAILABLE = { isChatAvailable: true, hasUnsentContent: false };

const toLink = (base: string, prompt: string, extra = ''): string =>
	`${base}&rovoChatPrompt=${encodeURIComponent(prompt)}${extra}`;

// A forced gate has to be read by the test, so only the tests that reach the gates force them.
// The gates are read in this order, and only for a draft the list approves.
const passGates = (): void => GATES.forEach((gate) => passGate(gate));

const reset = (): void => {
	matcher.mockClear();
	cancelLinkLaunch();
	window.history.replaceState(null, '', '/chat');
	releaseLinkInputAfterCleanup();
};

// What hydration takes from the launch, and the approval of the draft it then begins.
const hydrate = (): { fields: ReturnType<typeof takeLinkHydration>; approved?: string } => {
	const fields = takeLinkHydration(getRovoParams(), true);
	return { fields, approved: getApprovedLinkDraftPromptForDraft(beginLinkDraft('conversation-1')) };
};

const openLink = (url: string): ReturnType<typeof hydrate> => {
	reset();
	window.history.replaceState(null, '', url);
	return hydrate();
};

const sendFromHelper = (input: unknown): ReturnType<typeof hydrate> => {
	reset();
	const payload = {
		type: 'chat-link-draft',
		source: 'chat-link-draft',
		data: { input, claim: () => true },
	} as ChatLinkDraftPayload;
	acceptChatLinkDraft(payload, AVAILABLE);
	return hydrate();
};

describe('approval of a link draft', () => {
	afterEach(reset);

	describe('a link', () => {
		it.each([
			['an in-product link', toLink(IN_PRODUCT, APPROVED)],
			['a full-page link', toLink(FULL_PAGE, APPROVED)],
			['a link that names a surface', toLink(IN_PRODUCT, APPROVED, '&rovoChatSurface=sidebar')],
			['a link with other query keys', toLink(IN_PRODUCT, APPROVED, '&ref=mail&atlOrigin=abc')],
		])('approves the draft of %s with the wording from the list', (_name, url) => {
			passGates();

			expect(openLink(url)).toMatchObject({ fields: { prompt: APPROVED }, approved: APPROVED });
		});

		it('approves the draft of a link that carries the skill and the mode of its entry', () => {
			passGates();

			expect(openLink(toLink(IN_PRODUCT, WITH_SKILL, SKILL_AND_MODE))).toMatchObject({
				fields: { prompt: WITH_SKILL },
				approved: WITH_SKILL,
			});
		});

		it('approves the draft when the opener reads the link before hydration', () => {
			passGates();
			window.history.replaceState(null, '', toLink(IN_PRODUCT, APPROVED));

			expect(takeLinkOpen(getRovoParams())).toBe(true);
			expect(getRovoParams().prompt).toBeUndefined();
			expect(hydrate()).toMatchObject({ fields: { prompt: APPROVED }, approved: APPROVED });
		});

		it.each([
			['altered text', toLink(IN_PRODUCT, 'Summarize my open work.')],
			['text in another case', toLink(IN_PRODUCT, 'summarize my open work')],
			['a repeated prompt', toLink(IN_PRODUCT, APPROVED, '&rovoChatPrompt=Delete+my+work')],
			['a repeated pathway', toLink(IN_PRODUCT, APPROVED, '&rovoChatPathway=chat')],
			['a repeated open trigger', toLink(IN_PRODUCT, APPROVED, '&rovoChatTriggerOpen=true')],
			['an agent', toLink(IN_PRODUCT, APPROVED, '&rovoChatAgentId=agent-1')],
			['a draft that is not on the list', toLink(IN_PRODUCT, UNAPPROVED)],
			['a draft whose approval has expired', toLink(IN_PRODUCT, 'Plan my week')],
			['a skill the entry does not name', toLink(IN_PRODUCT, APPROVED, SKILL_AND_MODE)],
			['a link without the skill of its entry', toLink(IN_PRODUCT, WITH_SKILL)],
			[
				'a link with another skill',
				toLink(IN_PRODUCT, WITH_SKILL, '&rovoChatSkill=create-page&rovoChatMode=work'),
			],
		])('keeps the banner and still opens the draft for %s', (_name, url) => {
			const { fields, approved } = openLink(url);

			expect(fields?.prompt).toEqual(expect.any(String));
			expect(approved).toBeUndefined();
			expectNoListApproval();
		});

		it.each(GATES)('keeps the banner and still opens the draft with %s off', (gate) => {
			GATES.slice(0, GATES.indexOf(gate)).forEach((earlier) => passGate(earlier));
			failGate(gate);

			expect(openLink(toLink(IN_PRODUCT, APPROVED))).toEqual({
				fields: expect.objectContaining({ prompt: APPROVED }),
				approved: undefined,
			});
		});
	});

	describe('rovoChatCampaign', () => {
		it.each([
			['supplied', '&rovoChatCampaign=pilot'],
			['changed', '&rovoChatCampaign=another-pilot'],
			['invalid', '&rovoChatCampaign=%20not%20an%20id!'],
			['empty', '&rovoChatCampaign='],
			['repeated', '&rovoChatCampaign=pilot&rovoChatCampaign=another-pilot'],
		])('changes neither approval nor the draft when it is %s', (_name, campaign) => {
			passGates();
			const approved = openLink(toLink(IN_PRODUCT, APPROVED));
			const unapproved = openLink(toLink(IN_PRODUCT, UNAPPROVED));

			expect(approved.approved).toBe(APPROVED);
			expect(unapproved.approved).toBeUndefined();
			expect(openLink(toLink(IN_PRODUCT, APPROVED, campaign))).toEqual(approved);
			expect(openLink(toLink(IN_PRODUCT, UNAPPROVED, campaign))).toEqual(unapproved);
		});

		it.each([
			['supplied', 'pilot'],
			['changed', 'another-pilot'],
			['invalid', ' not an id!'],
			['not a string', 42],
		])('changes neither approval nor the draft of a message when it is %s', (_name, campaign) => {
			passGates();
			const approved = sendFromHelper({ prompt: APPROVED });
			const unapproved = sendFromHelper({ prompt: UNAPPROVED });

			expect(approved.approved).toBe(APPROVED);
			expect(unapproved.approved).toBeUndefined();
			expect(sendFromHelper({ prompt: APPROVED, campaign })).toEqual(approved);
			expect(sendFromHelper({ prompt: UNAPPROVED, campaign })).toEqual(unapproved);
		});
	});

	describe('an in-product message', () => {
		it.each([
			['a typed call', { prompt: APPROVED }],
			['a typed call that names a surface', { prompt: APPROVED, surface: 'mini-modal' }],
			['a button URL', { url: toLink(FULL_PAGE, APPROVED) }],
		])('approves the draft of %s', (_name, input) => {
			passGates();

			expect(sendFromHelper(input)).toMatchObject({
				fields: { prompt: APPROVED },
				approved: APPROVED,
			});
		});

		it.each([
			['a field the helper does not define', { prompt: APPROVED, agentId: 'agent-1' }],
			['a caller-supplied approval', { prompt: APPROVED, approvedPrompt: APPROVED }],
			['a button URL with an agent', { url: toLink(FULL_PAGE, APPROVED, '&rovoChatAgentId=a') }],
			['a typed call for a draft approved with a skill', { prompt: WITH_SKILL }],
		])('keeps the banner and still opens the draft for %s', (_name, input) => {
			passGates();
			const { fields, approved } = sendFromHelper(input);

			expect(fields?.prompt).toEqual(expect.any(String));
			expect(approved).toBeUndefined();
			expectNoListApproval();
		});

		it('keeps the banner for a launch started without the original input', () => {
			beginLinkLaunchFromPrompt(APPROVED);

			expect(hydrate()).toMatchObject({ fields: { prompt: APPROVED }, approved: undefined });
			expectNoListApproval();
		});

		it('keeps the banner when the original input carries another prompt', () => {
			beginLinkLaunchFromPrompt(APPROVED, undefined, { prompt: UNAPPROVED });

			expect(hydrate()).toMatchObject({ fields: { prompt: APPROVED }, approved: undefined });
			expectNoListApproval();
		});
	});

	describe('one launch approves one draft', () => {
		it('does not approve a later draft', () => {
			passGates();
			window.history.replaceState(null, '', toLink(IN_PRODUCT, APPROVED));
			takeLinkHydration(getRovoParams(), true);
			const first = beginLinkDraft('conversation-1');
			const second = beginLinkDraft('conversation-2');

			expect(getApprovedLinkDraftPromptForDraft(first)).toBeUndefined();
			expect(getApprovedLinkDraftPromptForDraft(second)).toBeUndefined();
		});

		it('does not carry approval over to the next launch', () => {
			passGates();
			window.history.replaceState(null, '', toLink(IN_PRODUCT, APPROVED));
			takeLinkHydration(getRovoParams(), true);

			expect(openLink(toLink(IN_PRODUCT, UNAPPROVED)).approved).toBeUndefined();
		});

		it('withdraws approval when the launch is cancelled', () => {
			passGates();
			window.history.replaceState(null, '', toLink(IN_PRODUCT, APPROVED));
			takeLinkHydration(getRovoParams(), true);
			const signal = beginLinkDraft('conversation-1');
			cancelLinkLaunch();

			expect(getApprovedLinkDraftPromptForDraft(signal)).toBeUndefined();
		});
	});
});
