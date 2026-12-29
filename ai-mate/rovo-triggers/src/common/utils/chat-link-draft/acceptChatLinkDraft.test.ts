import * as featureFlags from '@atlaskit/platform-feature-flags/fg';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { ChatLinkDraftPayload } from '../../../types';
import { getRovoParams } from '../params/index';
import {
	beginLinkDraft,
	cancelLinkLaunch,
	claimLinkDraft,
	hasPendingLinkHydration,
	releaseLinkInputAfterCleanup,
	takeLinkHydration,
	takeLinkOpen,
} from '../params/link-launch';
import { acceptChatLinkDraft } from './acceptChatLinkDraft';

const GATES = ['rovo_chat_campaign_new_params', 'rovo_chat_url_param_fixes'] as const;

const AVAILABLE = { isChatAvailable: true, hasUnsentContent: false };

// A gate is forced only in a test whose code reads it.
const passGates = (): void => GATES.forEach((gate) => passGate(gate));

const toPayload = (input: unknown, claim: unknown = jest.fn(() => true)): ChatLinkDraftPayload =>
	({
		type: 'chat-link-draft',
		source: 'chat-link-draft',
		data: { input, claim },
	}) as ChatLinkDraftPayload;

describe('acceptChatLinkDraft', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/wiki/home?existing=keep');
	});

	afterEach(() => {
		cancelLinkLaunch();
		releaseLinkInputAfterCleanup();
	});

	it('claims the launch, stages its draft once and returns the fields Chat opens with', () => {
		passGates();
		const claim = jest.fn(() => true);

		expect(
			acceptChatLinkDraft(
				toPayload({ prompt: 'Summarize my week', surface: 'mini-modal' }, claim),
				AVAILABLE,
			),
		).toEqual({ prompt: 'Summarize my week', surface: 'mini-modal' });

		expect(claim).toHaveBeenCalledTimes(1);
		expect(window.location.search).toBe('?existing=keep');
		expect(takeLinkHydration(getRovoParams(), true)).toMatchObject({
			pathway: 'chat',
			prompt: 'Summarize my week',
		});
		expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
	});

	it('reads a button URL itself, with the direct-link reader', () => {
		passGates();
		expect(
			acceptChatLinkDraft(
				toPayload({
					url: '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week',
					prompt: 'A different prompt',
				}),
				AVAILABLE,
			),
		).toEqual({ prompt: 'Plan my week' });
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('Plan my week');
	});

	it('stages a button URL that only opens the skill browser, with an empty draft', () => {
		passGates();
		expect(
			acceptChatLinkDraft(
				toPayload({
					url: '/wiki/home?rovoChatPathway=chat&rovoChatSkill=:browse&rovoChatSurface=sidebar',
				}),
				AVAILABLE,
			),
		).toEqual({ prompt: '', skill: ':browse', surface: 'sidebar' });
		expect(takeLinkHydration(getRovoParams(), true)).toMatchObject({
			pathway: 'chat',
			prompt: '',
			skill: ':browse',
		});
	});

	it('stages a button URL without the chat pathway when the input says it is a Chat link', () => {
		passGates();
		expect(
			acceptChatLinkDraft(
				toPayload({ url: '/wiki/home?rovoChatSkill=:browse', isChatLink: true }),
				AVAILABLE,
			),
		).toEqual({ prompt: '', skill: ':browse' });
	});

	it('sends the draft to a new conversation on a page whose address names one', () => {
		passGates();
		window.history.replaceState(null, '', '/chat?rovoChatConversationId=conversation-1');

		acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }), AVAILABLE);

		const hydration = takeLinkHydration(getRovoParams(), true);
		expect(hydration?.prompt).toBe('Summarize my week');
		expect({ ...getRovoParams(), ...hydration }.conversationId).toBeUndefined();
	});

	it.each([
		['a prompt', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=An%20earlier%20prompt'],
		['a request to open a new chat', '/wiki/home?rovoChatPathway=chat&rovoChatTriggerOpen=true'],
		[
			'a preview in an existing conversation',
			'/chat?rovoChatPathway=chat&rovoChatConversationId=conversation-1&rovoChatStagingAreaOpen=true&rovoChatMessageIdSelectedForPreview=message-1&rovoChatInvocationIdSelectedForPreview=invocation-1',
		],
		['a preview named only by its message', '/chat?rovoChatMessageIdSelectedForPreview=message-1'],
	])('does not claim while the address holds a link with %s', (_, address) => {
		passGates();
		window.history.replaceState(null, '', address);
		const claim = jest.fn(() => true);

		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), AVAILABLE),
		).toBeUndefined();
		expect(claim).not.toHaveBeenCalled();
		expect(hasPendingLinkHydration('helper')).toBe(false);
	});

	it('takes a launch on a page whose address keeps a link that opened a conversation', () => {
		passGates();
		// Hydration leaves these in the address while the linked conversation is shown.
		window.history.replaceState(
			null,
			'',
			'/chat?rovoChatPathway=chat&rovoChatTriggerOpen=true&rovoChatConversationId=conversation-1',
		);
		const claim = jest.fn(() => true);

		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), AVAILABLE),
		).toEqual({ prompt: 'Summarize my week' });
		expect(claim).toHaveBeenCalledTimes(1);
		expect(hasPendingLinkHydration('helper')).toBe(true);
	});

	it('does not claim over a link from the address that is staged but not yet shown', () => {
		passGates();
		window.history.replaceState(
			null,
			'',
			'/wiki/home?rovoChatPathway=chat&rovoChatTriggerOpen=true&rovoChatPrompt=From%20the%20link',
		);
		// The opener stages the link and takes its prompt out of the address.
		takeLinkOpen(getRovoParams());
		expect(window.location.search).not.toContain('rovoChatPrompt');
		const claim = jest.fn(() => true);

		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), AVAILABLE),
		).toBeUndefined();
		expect(claim).not.toHaveBeenCalled();
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('From the link');

		// Hydration has taken the link, and its draft now waits for the editor.
		const signal = beginLinkDraft('conversation-1');
		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), AVAILABLE),
		).toBeUndefined();
		expect(claim).not.toHaveBeenCalled();
		expect(signal.aborted).toBe(false);

		// Once the editor has inserted it, a new launch is taken.
		expect(claimLinkDraft(signal, 'conversation-1')).toBe(true);
		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), AVAILABLE),
		).toEqual({ prompt: 'Summarize my week' });
	});

	it('does not carry a cancelled helper launch over to a later draft', () => {
		passGates();
		acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }), AVAILABLE);
		expect(takeLinkHydration(getRovoParams(), true)).toMatchObject({ prompt: 'Summarize my week' });
		cancelLinkLaunch();

		beginLinkDraft('conversation-1');
		expect(hasPendingLinkHydration('address')).toBe(true);
	});

	it('claims without staging a draft when a new chat already has unsent content', () => {
		passGates();
		const claim = jest.fn(() => true);

		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), {
				isChatAvailable: true,
				hasUnsentContent: true,
			}),
		).toEqual({ prompt: 'Summarize my week' });
		expect(claim).toHaveBeenCalledTimes(1);
		expect(hasPendingLinkHydration('helper')).toBe(false);
	});

	it('leaves the launch to the helper when the claim is refused', () => {
		passGates();
		const claim = jest.fn(() => false);

		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), AVAILABLE),
		).toBeUndefined();
		expect(claim).toHaveBeenCalledTimes(1);
		expect(hasPendingLinkHydration('helper')).toBe(false);
	});

	it.each(GATES)('leaves the launch to the helper without claiming it when %s is off', (gate) => {
		// The gates are read in order and reading stops at the first one that is off.
		GATES.slice(0, GATES.indexOf(gate)).forEach((earlier) => passGate(earlier));
		failGate(gate);
		const claim = jest.fn(() => true);

		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), AVAILABLE),
		).toBeUndefined();
		expect(claim).not.toHaveBeenCalled();
		expect(hasPendingLinkHydration('helper')).toBe(false);
	});

	it('does not claim or read a gate when Chat is not available', () => {
		const fgSpy = jest.spyOn(featureFlags, 'fg');
		fgSpy.mockClear();
		const claim = jest.fn(() => true);

		expect(
			acceptChatLinkDraft(toPayload({ prompt: 'Summarize my week' }, claim), {
				...AVAILABLE,
				isChatAvailable: false,
			}),
		).toBeUndefined();
		expect(claim).not.toHaveBeenCalled();
		expect(fgSpy).not.toHaveBeenCalled();
	});

	it.each([
		[
			'has no claim function, as a relayed copy does',
			{
				type: 'chat-link-draft',
				source: 'chat-link-draft',
				data: { input: { prompt: 'Hi' } },
			} as ChatLinkDraftPayload,
		],
		['has no data', { type: 'chat-link-draft', source: 'x' } as ChatLinkDraftPayload],
	])('does nothing for a payload that %s', (_, payload) => {
		expect(acceptChatLinkDraft(payload, AVAILABLE)).toBeUndefined();
		expect(hasPendingLinkHydration('helper')).toBe(false);
	});

	it.each([
		['a blank prompt', { prompt: '  ' }],
		['a URL that is not a chat link', { url: '/wiki/home?rovoChatPathway=agents-browse' }],
		['nothing', undefined],
	])('does not claim a launch with %s', (_, input) => {
		const claim = jest.fn(() => true);

		expect(acceptChatLinkDraft(toPayload(input, claim), AVAILABLE)).toBeUndefined();
		expect(claim).not.toHaveBeenCalled();
		expect(hasPendingLinkHydration('helper')).toBe(false);
	});
});
