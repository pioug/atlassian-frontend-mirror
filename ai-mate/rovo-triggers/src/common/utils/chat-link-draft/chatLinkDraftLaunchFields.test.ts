import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { ChatLinkDraftPayload } from '../../../types';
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
	[
		'rovo_chat_campaign_new_params',
		'rovo_chat_strict_boolean_url_params',
		'rovo_chat_params_single_decode',
		'rovo_chat_url_param_fixes',
	].forEach((gate) => passGate(gate));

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

const takeFieldsFromHelper = (url: string): RovoChatParams | undefined => {
	window.history.replaceState(null, '', PAGE);
	const payload = {
		type: 'chat-link-draft',
		source: 'chat-link-draft',
		data: { input: { url }, claim: () => true },
	} as ChatLinkDraftPayload;
	acceptChatLinkDraft(payload, { isChatAvailable: true, hasUnsentContent: false });
	const fields = takeLinkHydration(getRovoParams(), true);
	reset();
	return fields;
};

describe('launch fields of a Button URL', () => {
	beforeEach(() => {
		passGates();
		navigateToUrlMock.mockReset();
	});

	afterEach(reset);

	it('are the same from a direct link and from the helper, apart from the fields the helper drops', () => {
		const fromLink = takeFieldsFromAddress(BUTTON_URL);
		const fromHelper = takeFieldsFromHelper(BUTTON_URL);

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
		const fromHelper = takeFieldsFromHelper(BUTTON_URL);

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
		expect(takeFieldsFromHelper(url)?.surface).toBeUndefined();
	});
});
