import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { getRovoParams, updatePageRovoParams } from './index';
import {
	beginLinkDraft,
	beginLinkLaunchFromPrompt,
	cancelLinkLaunch,
	cancelPendingLinkDraft,
	claimLinkDraft,
	checkLinkLaunchGateAndCancelIfDisabled,
	hasPendingLinkDraft,
	leaveLinkConversation,
	releaseLinkInputAfterCleanup,
	takeLinkHydration,
	takeLinkOpen,
	takeLinkOpenWithSurface,
} from './link-launch';

function enableLifecycle() {
	passGate('rovo_chat_url_param_fixes');
	expect(checkLinkLaunchGateAndCancelIfDisabled()).toBe(true);
}

const launch =
	'/chat?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=hello&ref=example%2fvalue&other=keep%20this#anchor';
describe('Chat link delivery', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', launch);
	});
	afterEach(() => {
		cancelLinkLaunch();
		window.history.replaceState(null, '', '/chat');
		releaseLinkInputAfterCleanup();
		jest.useRealTimers();
	});

	it('opens once and lets a later mount hydrate after cleanup', () => {
		enableLifecycle();
		expect(takeLinkOpen(getRovoParams())).toBe(true);
		expect(window.location.search + window.location.hash).toBe(
			'?rovoChatPathway=chat&ref=example%2fvalue&other=keep%20this#anchor',
		);
		expect(takeLinkOpen(getRovoParams())).toBe(false);
		expect(takeLinkHydration(getRovoParams(), false)).toBeUndefined();
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
		expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
	});

	it('consumes both actions only once while batched URL cleanup is pending', () => {
		enableLifecycle();
		const paramsToClear = {};
		expect(takeLinkHydration(getRovoParams(), true, paramsToClear)?.prompt).toBe('hello');
		expect(takeLinkHydration(getRovoParams(), true, paramsToClear)).toBeUndefined();
		expect(takeLinkOpen(getRovoParams())).toBe(true);
		expect(takeLinkOpen(getRovoParams())).toBe(false);
		expect(takeLinkHydration(getRovoParams(), true, paramsToClear)).toBeUndefined();

		const next = new URL(window.location.href);
		next.searchParams.set('rovoChatPrompt', 'next');
		window.history.replaceState(null, '', next);
		expect(takeLinkHydration(getRovoParams(), true, paramsToClear)?.prompt).toBe('next');
		expect(takeLinkOpen(getRovoParams())).toBe(true);
	});

	it.each([
		['a local edit', () => cancelPendingLinkDraft('a')],
		['dismissal', cancelLinkLaunch],
		['a conversation switch', () => leaveLinkConversation('b')],
		['timeout', () => jest.advanceTimersByTime(30_000)],
		['page hide', () => window.dispatchEvent(new Event('pagehide'))],
		['Back navigation', () => window.dispatchEvent(new PopStateEvent('popstate'))],
	] as const)('ignores the still-visible launch after %s until the URL is cleaned', (_, cancel) => {
		enableLifecycle();
		jest.useFakeTimers();
		const paramsToClear = {};
		expect(takeLinkHydration(getRovoParams(), true, paramsToClear)?.prompt).toBe('hello');
		const signal = beginLinkDraft('a');
		cancel();
		expect(signal.aborted).toBe(true);
		expect(takeLinkHydration(getRovoParams(), true, {})).toBeUndefined();
		expect(takeLinkOpen(getRovoParams())).toBe(false);

		updatePageRovoParams(paramsToClear, { historyMode: 'replace' });
		releaseLinkInputAfterCleanup();
		window.history.replaceState(null, '', launch);
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
	});

	it('accepts the same inputs on a different route after cancellation', () => {
		enableLifecycle();
		takeLinkHydration(getRovoParams(), true, {});
		cancelLinkLaunch();
		window.history.replaceState(null, '', launch.replace('/chat?', '/other?'));
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
	});

	it('does not reopen when the opener reads the same URL before its write takes effect', () => {
		enableLifecycle();
		const write = jest.spyOn(window.history, 'replaceState').mockImplementationOnce(() => {});
		try {
			expect(takeLinkOpen(getRovoParams())).toBe(true);
			expect(takeLinkOpen(getRovoParams())).toBe(false);
			expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
			expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
			expect(write).toHaveBeenCalledTimes(1);
		} finally {
			write.mockRestore();
		}
	});

	it('accepts an identical launch after the batched write removes its inputs', () => {
		enableLifecycle();
		const paramsToClear = {};
		expect(takeLinkHydration(getRovoParams(), true, paramsToClear)?.prompt).toBe('hello');
		const previousDraft = beginLinkDraft('a');
		updatePageRovoParams(paramsToClear, { historyMode: 'replace' });
		releaseLinkInputAfterCleanup();
		window.history.replaceState(null, '', launch);
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
		expect(previousDraft.aborted).toBe(true);
	});

	it('leaves a prompt-only link for its consuming Chat instance', () => {
		enableLifecycle();
		window.history.replaceState(null, '', '/chat?rovoChatPathway=chat&rovoChatPrompt=hello');
		expect(takeLinkOpen(getRovoParams())).toBeUndefined();
		expect(takeLinkHydration(getRovoParams(), false)).toBeUndefined();
		expect(getRovoParams().prompt).toBe('hello');
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
		expect(getRovoParams().prompt).toBeUndefined();
	});

	it.each(['', '&rovoChatCampaign=pilot'])(
		'opens a promptless link once regardless of attribution (%s)',
		(attribution) => {
			enableLifecycle();
			const pathway = '?rovoChatPathway=chat';
			window.history.replaceState(
				null,
				'',
				`/chat${pathway}&rovoChatTriggerOpen=true${attribution}`,
			);
			expect(takeLinkHydration(getRovoParams(), true)?.triggerOpen).toBeTruthy();
			expect(takeLinkOpen(getRovoParams())).toBe(true);
			expect(takeLinkOpen(getRovoParams())).toBeUndefined();
			expect(window.location.search).toBe(pathway + attribution);
		},
	);

	it.each(['', '&rovoChatCampaign=pilot'])(
		'preserves the open trigger for a linked agent session (%s)',
		(attribution) => {
			enableLifecycle();
			const url =
				'/chat?rovoChatPathway=chat&rovoChatConversationId=linked&rovoChatTriggerOpen=true' +
				attribution;
			window.history.replaceState(null, '', url);
			expect(takeLinkOpen(getRovoParams())).toBeUndefined();
			expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
			expect(window.location.pathname + window.location.search).toBe(url);
		},
	);

	it('keeps the session-card trigger when a linked conversation also supplies a prompt', () => {
		enableLifecycle();
		const url = new URL(window.location.href);
		url.searchParams.set('rovoChatConversationId', 'linked');
		window.history.replaceState(null, '', url);
		expect(takeLinkOpen(getRovoParams())).toBe(true);
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
		expect(getRovoParams().prompt).toBeUndefined();
		expect(new URLSearchParams(window.location.search).get('rovoChatTriggerOpen')).toBe('true');
	});

	it('can hydrate first and still open only once', () => {
		enableLifecycle();
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
		expect(takeLinkOpen(getRovoParams())).toBe(true);
		expect(takeLinkOpen(getRovoParams())).toBeUndefined();
	});

	it('discards a dismissed launch before a remount and accepts a fresh visit to the same link', () => {
		enableLifecycle();
		takeLinkOpen(getRovoParams());
		cancelLinkLaunch();
		expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
		window.history.replaceState(null, '', launch);
		expect(takeLinkOpen(getRovoParams())).toBe(true);
	});

	it('does not hydrate a pending launch after changing routes', () => {
		enableLifecycle();
		takeLinkOpen(getRovoParams());
		window.history.replaceState(null, '', '/elsewhere');
		expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
	});

	it('discards a pending prompt when the host selects another issue on the same board', () => {
		enableLifecycle();
		const url = new URL(window.location.href);
		url.searchParams.set('selectedIssue', 'TEST-1');
		window.history.replaceState(null, '', url);
		expect(takeLinkOpen(getRovoParams())).toBe(true);

		const next = new URL(window.location.href);
		next.searchParams.set('selectedIssue', 'TEST-2');
		window.history.pushState(null, '', next);
		expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
	});

	it('discards a delayed draft after same-path host navigation', () => {
		enableLifecycle();
		const signal = beginLinkDraft('a');
		const next = new URL(window.location.href);
		next.searchParams.set('selectedIssue', 'TEST-2');
		window.history.replaceState(null, '', next);
		expect(hasPendingLinkDraft('a')).toBe(false);
		expect(claimLinkDraft(signal, 'a')).toBe(false);
		expect(signal.aborted).toBe(true);
	});

	it('keeps a draft claimable when origin tracing removes atlOrigin after Chat took the launch', () => {
		enableLifecycle();
		window.history.replaceState(null, '', `${launch.replace('#anchor', '')}&atlOrigin=abc#anchor`);
		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
		const signal = beginLinkDraft('a');
		const traced = new URL(window.location.href);
		traced.searchParams.delete('atlOrigin');
		window.history.replaceState(null, '', traced);
		expect(hasPendingLinkDraft('a')).toBe(true);
		expect(claimLinkDraft(signal, 'a')).toBe(true);
		expect(signal.aborted).toBe(false);
	});

	it('does not reopen or recapture the old issue’s prompt while URL cleanup is pending', () => {
		enableLifecycle();
		expect(takeLinkHydration(getRovoParams(), true, {})?.prompt).toBe('hello');
		const next = new URL(window.location.href);
		next.searchParams.set('selectedIssue', 'TEST-2');
		window.history.pushState(null, '', next);
		expect(takeLinkOpen(getRovoParams())).toBe(false);
		expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
	});

	it('keeps a draft claimable across Chat URL cleanup', () => {
		enableLifecycle();
		const signal = beginLinkDraft('a');
		updatePageRovoParams({ prompt: undefined, triggerOpen: undefined }, { historyMode: 'replace' });
		expect(hasPendingLinkDraft('a')).toBe(true);
		expect(claimLinkDraft(signal, 'a')).toBe(true);
	});

	it('allows Home to initialize its cloud ID but cancels the draft on a later cloud switch', () => {
		enableLifecycle();
		const signal = beginLinkDraft('a');
		const next = new URL(window.location.href);
		next.searchParams.set('cloudId', 'first');
		window.history.replaceState(null, '', next);
		expect(hasPendingLinkDraft('a')).toBe(true);
		next.searchParams.set('cloudId', 'second');
		window.history.pushState(null, '', next);
		expect(claimLinkDraft(signal, 'a')).toBe(false);
		expect(signal.aborted).toBe(true);
	});

	it('only the matching draft can claim work, once across mounts', () => {
		enableLifecycle();
		const signal = beginLinkDraft('a');
		expect(claimLinkDraft(signal, 'b')).toBe(false);
		expect(claimLinkDraft(signal, 'a')).toBe(true);
		expect(claimLinkDraft(signal, 'a')).toBe(false);
	});

	it.each([
		['an edit', () => cancelPendingLinkDraft('a')],
		['dismissal', cancelLinkLaunch],
		['Back navigation', () => window.dispatchEvent(new PopStateEvent('popstate'))],
		['a conversation switch', () => leaveLinkConversation('b')],
		['a new draft reusing the same conversation ID', () => beginLinkDraft('a')],
	])('ignores late composer work after %s', async (_, cancel) => {
		enableLifecycle();
		const signal = beginLinkDraft('a');
		const result = Promise.resolve().then(() => claimLinkDraft(signal, 'a'));
		cancel();
		expect(signal.aborted).toBe(true);
		await expect(result).resolves.toBe(false);
	});

	it('expires pending work at 30 seconds', () => {
		enableLifecycle();
		jest.useFakeTimers();
		const signal = beginLinkDraft('a');
		jest.advanceTimersByTime(29999);
		expect(signal.aborted).toBe(false);
		jest.advanceTimersByTime(1);
		expect(signal.aborted).toBe(true);
	});

	it('cancels pending work when URL fixes turn off', () => {
		const signal = beginLinkDraft('a');
		failGate('rovo_chat_url_param_fixes');
		expect(checkLinkLaunchGateAndCancelIfDisabled()).toBe(false);
		expect(signal.aborted).toBe(true);
		expect(claimLinkDraft(signal, 'a')).toBe(false);
		expect(window.location.pathname + window.location.search + window.location.hash).toBe(launch);
	});
});

describe('Chat link launch from the helper', () => {
	it('does not take fields without a prompt', () => {
		// @ts-expect-error The helper's launch always carries a prompt.
		const withoutPrompt: Parameters<typeof beginLinkLaunchFromPrompt>[0] = {};

		expect(withoutPrompt).toEqual({});
	});

	const HELPER_FIELDS = {
		triggerOpen: undefined,
		pathway: 'chat',
		prompt: 'hello',
		insertPrompt: undefined,
		initiator: undefined,
		conversationId: undefined,
		agentId: undefined,
		rovoJourneyId: undefined,
		surface: undefined,
	};

	beforeEach(() => {
		window.history.replaceState(null, '', '/chat');
	});
	afterEach(() => {
		cancelLinkLaunch();
		releaseLinkInputAfterCleanup();
	});

	it.each([
		['a bare prompt', 'hello'],
		['fields with some left out', { prompt: 'hello' }],
		['fields naming another pathway', { pathway: 'ai-inbox', prompt: 'hello' }],
		['fields with the pathway undefined', { pathway: undefined, prompt: 'hello' }],
		[
			'fields the helper does not carry',
			{
				triggerOpen: true,
				pathway: 'chat',
				prompt: 'hello',
				insertPrompt: 'highlight-action',
				initiator: 'campaign-button',
				conversationId: 'conversation-1',
				agentId: 'agent-1',
				rovoJourneyId: 'journey-1',
			},
		],
	] as const)('stages the same fields, each one present, from %s', (_name, input) => {
		enableLifecycle();
		beginLinkLaunchFromPrompt(input);

		const fields = takeLinkHydration(getRovoParams(), true);

		expect(fields).toEqual(HELPER_FIELDS);
		expect(Object.keys({ ...fields })).toEqual(Object.keys(HELPER_FIELDS));
	});
});

describe('Chat link surface', () => {
	const passNewLinkOptionGates = (): void => {
		passGate('rovo_chat_campaign_new_params');
		passGate('rovo_chat_strict_boolean_url_params');
		passGate('rovo_chat_params_single_decode');
	};
	const visit = (query: string): void => {
		window.history.replaceState(null, '', `/wiki/home?${query}`);
	};
	const draftLink = (surface: string): string =>
		`rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=hello&rovoChatSurface=${surface}&other=keep`;

	afterEach(() => {
		cancelLinkLaunch();
		window.history.replaceState(null, '', '/chat');
		releaseLinkInputAfterCleanup();
	});

	it.each(['sidebar', 'mini-modal'] as const)(
		'opens in the %s the link asks for and takes it out of the address',
		(surface) => {
			enableLifecycle();
			passNewLinkOptionGates();
			visit(draftLink(surface));

			expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: true, surface });
			expect(window.location.search).toBe('?rovoChatPathway=chat&other=keep');
			expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: false });
		},
	);

	it('keeps the surface for the opener when hydration reads the link first', () => {
		enableLifecycle();
		passNewLinkOptionGates();
		visit(draftLink('mini-modal'));

		expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('hello');
		expect(window.location.search).not.toContain('rovoChatSurface');
		expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: true, surface: 'mini-modal' });
	});

	// The gates are read only for a surface a link can ask for.
	it.each(['large-modal', 'banana', ''])('ignores the unknown surface %p', (surface) => {
		enableLifecycle();
		visit(draftLink(surface));

		expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: true });
		expect(window.location.search).toBe('?rovoChatPathway=chat&other=keep');
	});

	// Each gate is read only when the ones before it are on.
	it.each([
		[[], 'rovo_chat_campaign_new_params'],
		[['rovo_chat_campaign_new_params'], 'rovo_chat_strict_boolean_url_params'],
		[
			['rovo_chat_campaign_new_params', 'rovo_chat_strict_boolean_url_params'],
			'rovo_chat_params_single_decode',
		],
	])('opens in the default surface with %j on and %s off', (on, off) => {
		enableLifecycle();
		on.forEach((gate) => passGate(gate));
		failGate(off);
		visit(draftLink('mini-modal'));

		expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: true });
		expect(window.location.search).not.toContain('rovoChatSurface');
	});

	it('gives no surface to a link that does not open Chat', () => {
		enableLifecycle();
		visit('rovoChatPathway=chat&rovoChatPrompt=hello&rovoChatSurface=mini-modal');

		expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: undefined });
	});

	it('gives the surface for a link that only opens a conversation, which the opener falls back to', () => {
		enableLifecycle();
		passNewLinkOptionGates();
		visit(
			'rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatConversationId=c1&rovoChatSurface=mini-modal',
		);

		expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({
			open: undefined,
			surface: 'mini-modal',
		});
		expect(window.location.search).toBe(
			'?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatConversationId=c1',
		);
		// A remount reads the address again and opens in the host's default.
		expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: undefined });
	});

	it('takes the surface out of the address for a link with only an open trigger', () => {
		enableLifecycle();
		passNewLinkOptionGates();
		visit('rovoChatTriggerOpen=true&rovoChatSurface=sidebar&other=keep');

		expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({
			open: undefined,
			surface: 'sidebar',
		});
		expect(window.location.search).toBe('?rovoChatTriggerOpen=true&other=keep');
	});

	it('leaves the surface out of takeLinkOpen', () => {
		enableLifecycle();
		visit(draftLink('mini-modal'));

		expect(takeLinkOpen(getRovoParams())).toBe(true);
	});
});
