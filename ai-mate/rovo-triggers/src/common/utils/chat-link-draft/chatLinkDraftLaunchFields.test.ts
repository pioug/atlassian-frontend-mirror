import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { ChatLinkDraftInput, ChatLinkDraftPayload } from '../../../types';
import { getRovoParams } from '../params/index';
import {
	cancelLinkLaunch,
	releaseLinkInputAfterCleanup,
	takeLinkHydration,
} from '../params/link-launch';
import type { RovoChatParams } from '../params/types';
import { acceptChatLinkDraft } from './acceptChatLinkDraft';
import { navigateToUrl } from './navigateToUrl';
import { openChatLinkDraft } from './openChatLinkDraft';

jest.mock('../../../main', () => ({ publish: jest.fn() }));
jest.mock('./navigateToUrl', () => ({ navigateToUrl: jest.fn() }));

const navigateToUrlMock = navigateToUrl as jest.Mock;

const PAGE = '/wiki/home?existing=keep';
const BUTTON_URL =
	'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Summarize+my+open+work' +
	'&rovoChatAgentId=agent-1&rovoChatConversationId=conversation-1&rovoChatInitiator=campaign-button' +
	'&rovoChatRovoJourneyId=journey-1&rovoChatSurface=mini-modal';

// A direct link honors these and the helper does not carry them.
const NOT_CARRIED_BY_HELPER = {
	triggerOpen: undefined,
	initiator: undefined,
	conversationId: undefined,
	agentId: undefined,
	rovoJourneyId: undefined,
};

const passGates = (): void =>
	['rovo_chat_campaign_new_params', 'rovo_chat_url_param_fixes'].forEach((gate) => passGate(gate));

const reset = (): void => {
	cancelLinkLaunch();
	releaseLinkInputAfterCleanup();
};

const takeFieldsFromAddress = (address: string): RovoChatParams | undefined => {
	window.history.replaceState(null, '', address);
	const fields = takeLinkHydration(getRovoParams(), true, {});
	reset();
	return fields;
};

const takeFieldsFromHelper = (input: ChatLinkDraftInput): RovoChatParams | undefined => {
	window.history.replaceState(null, '', PAGE);
	const payload = {
		type: 'chat-link-draft',
		source: 'chat-link-draft',
		data: { input, claim: () => true },
	} as ChatLinkDraftPayload;
	acceptChatLinkDraft(payload, { isChatAvailable: true, hasUnsentContent: false });
	const fields = takeLinkHydration(getRovoParams(), true);
	reset();
	return fields;
};

describe('skill launches', () => {
	afterEach(reset);

	it.each(['browse', 'test-skill', ':browse'])(
		'carries %s through a direct link, both helper forms and fallback',
		(skill) => {
			passGates();
			const url =
				PAGE +
				'&rovoChatPathway=chat&rovoChatPrompt=%2Fdemo+draft&rovoChatSurface=mini-modal&rovoChatSkill=' +
				skill;
			const input = { prompt: '/demo draft', skill, surface: 'mini-modal' } as const;
			expect(takeFieldsFromAddress(url)).toMatchObject(input);
			expect(takeFieldsFromHelper({ url })).toMatchObject(input);
			expect(takeFieldsFromHelper(input)).toMatchObject(input);
			navigateToUrlMock.mockReset();
			expect(openChatLinkDraft(input)).toBe('navigated');
			const fallback = new URL(navigateToUrlMock.mock.calls[0][0]);
			expect(takeFieldsFromAddress(fallback.pathname + fallback.search)).toMatchObject(input);
		},
	);

	it('keeps the scheduling skill and cadence in the draft and clears both from the address', () => {
		passGates();
		const prompt = 'Every Monday at 9 AM, remind me to plan my week';
		window.history.replaceState(
			null,
			'',
			PAGE +
				'&rovoChatPathway=chat&rovoChatSkill=schedule-chat&rovoChatPrompt=' +
				encodeURIComponent(prompt),
		);

		expect(takeLinkHydration(getRovoParams(), true)).toMatchObject({
			skill: 'schedule-chat',
			prompt,
		});
		expect(window.location.search).toBe('?existing=keep&rovoChatPathway=chat');
	});

	it('clears an invalid skill with the prompt without applying it', () => {
		passGate('rovo_chat_campaign_new_params');
		passGate('rovo_chat_url_param_fixes');
		window.history.replaceState(
			null,
			'',
			PAGE + '&rovoChatPathway=chat&rovoChatPrompt=keep&rovoChatSkill=my_skill',
		);
		const fields = takeLinkHydration(getRovoParams(), true);
		expect(fields?.prompt).toBe('keep');
		expect(fields?.skill).toBeUndefined();
		expect(getRovoParams().skill).toBeUndefined();
		expect(window.location.search).toContain('existing=keep');
	});

	it.each(['browse', ':browse'])('ignores %s with the rollout off', (skill) => {
		failGate('rovo_chat_campaign_new_params');
		passGate('rovo_chat_url_param_fixes');
		window.history.replaceState(
			null,
			'',
			PAGE + '&rovoChatPathway=chat&rovoChatPrompt=%2Fdemo&rovoChatSkill=' + skill,
		);
		const fields = takeLinkHydration(getRovoParams(), true);
		expect(fields?.prompt).toBe('/demo');
		expect(fields?.skill).toBeUndefined();
		expect(getRovoParams().skill).toBe(skill);
	});
});

describe('launch fields of a Button URL', () => {
	beforeEach(() => {
		passGates();
		navigateToUrlMock.mockReset();
	});

	afterEach(reset);

	it('are the same from a direct link and from the helper, apart from the fields the helper drops', () => {
		const fromLink = takeFieldsFromAddress(BUTTON_URL);
		const fromHelper = takeFieldsFromHelper({ url: BUTTON_URL });

		expect(fromLink).toEqual({
			triggerOpen: true,
			pathway: 'chat',
			prompt: 'Summarize my open work',
			insertPrompt: undefined,
			initiator: 'campaign-button',
			conversationId: 'conversation-1',
			agentId: 'agent-1',
			rovoJourneyId: 'journey-1',
			surface: 'mini-modal',
		});
		expect(fromHelper).toEqual({ ...fromLink, ...NOT_CARRIED_BY_HELPER });
		expect(Object.keys({ ...fromHelper })).toEqual(Object.keys({ ...fromLink }));
	});

	it('are reproduced by the fallback link, which also opens Chat', () => {
		const fromHelper = takeFieldsFromHelper({ url: BUTTON_URL });

		window.history.replaceState(null, '', PAGE);
		expect(openChatLinkDraft({ url: BUTTON_URL })).toBe('navigated');
		const { pathname, search } = new URL(navigateToUrlMock.mock.calls[0][0]);

		expect(takeFieldsFromAddress(`${pathname}${search}`)).toEqual({
			...fromHelper,
			triggerOpen: true,
		});
	});

	it('drop a surface a link cannot ask for', () => {
		const url = BUTTON_URL.replace('mini-modal', 'large-modal');

		expect(takeFieldsFromAddress(url)?.surface).toBeUndefined();
		expect(takeFieldsFromHelper({ url })?.surface).toBeUndefined();
	});
});
