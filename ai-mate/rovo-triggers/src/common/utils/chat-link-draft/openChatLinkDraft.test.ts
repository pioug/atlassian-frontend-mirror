import * as featureFlags from '@atlaskit/platform-feature-flags/fg';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { publish } from '../../../main';
import type { ChatLinkDraftPayload } from '../../../types';
import { getRovoParams } from '../params/index';
import {
	beginLinkDraft,
	cancelLinkLaunch,
	takeLinkHydration,
	takeLinkOpen,
} from '../params/link-launch';
import { navigateToUrl } from './navigateToUrl';
import { openChatLinkDraft } from './openChatLinkDraft';

jest.mock('../../../main', () => ({ publish: jest.fn() }));
jest.mock('./navigateToUrl', () => ({ navigateToUrl: jest.fn() }));

const publishMock = publish as jest.Mock;
const navigateToUrlMock = navigateToUrl as jest.Mock;

const getPublishedPayload = (): ChatLinkDraftPayload => publishMock.mock.calls[0][1];
const getNavigatedUrl = (): URL => new URL(navigateToUrlMock.mock.calls[0][0]);

describe('openChatLinkDraft', () => {
	afterEach(() => {
		jest.useRealTimers();
	});

	beforeEach(() => {
		jest.useFakeTimers();
		passGate('rovo_chat_campaign_new_params');
		passGate('rovo_chat_url_param_fixes');
		publishMock.mockReset();
		navigateToUrlMock.mockReset();
		window.history.replaceState(null, '', '/wiki/home?existing=keep#anchor');
	});

	it('publishes the original input once and does not navigate when Chat claims it', () => {
		publishMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
			expect(payload.data.claim()).toBe(true);
		});
		const input = { prompt: 'Summarize my week', surface: 'mini-modal' as const };

		expect(openChatLinkDraft(input)).toBe('opened');

		expect(publishMock).toHaveBeenCalledTimes(1);
		expect(publishMock).toHaveBeenCalledWith(
			'ai-mate',
			expect.objectContaining({ type: 'chat-link-draft', source: 'chat-link-draft' }),
		);
		expect(getPublishedPayload().data.input).toBe(input);
		expect(navigateToUrlMock).not.toHaveBeenCalled();
	});

	it('lets only one subscriber claim a launch', () => {
		const claims: boolean[] = [];
		publishMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
			claims.push(payload.data.claim(), payload.data.claim());
		});

		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('opened');
		expect(claims).toEqual([true, false]);
	});

	it('does not load a link over one from the address whose draft is not yet shown', () => {
		window.history.replaceState(
			null,
			'',
			'/wiki/home?rovoChatPathway=chat&rovoChatTriggerOpen=true&rovoChatPrompt=From%20the%20link',
		);
		// The opener stages the link and takes its prompt out of the address.
		takeLinkOpen(getRovoParams());
		try {
			expect(window.location.search).not.toContain('rovoChatPrompt');

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('blocked');

			// Hydration has taken the link, and its draft now waits for the editor.
			takeLinkHydration(getRovoParams(), true);
			const signal = beginLinkDraft('conversation-1');
			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('blocked');
			expect(signal.aborted).toBe(false);
			expect(navigateToUrlMock).not.toHaveBeenCalled();
		} finally {
			cancelLinkLaunch();
		}
	});

	it('loads the link after a link from the address that only opened Chat', () => {
		window.history.replaceState(
			null,
			'',
			'/wiki/home?rovoChatPathway=chat&rovoChatTriggerOpen=true',
		);
		// The opener opens Chat and clears the trigger. Hydration has not run yet, and the link
		// has no draft to protect.
		takeLinkOpen(getRovoParams());
		try {
			expect(window.location.search).not.toContain('rovoChatTriggerOpen');

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');
			expect(navigateToUrlMock).toHaveBeenCalledTimes(1);
		} finally {
			cancelLinkLaunch();
		}
	});

	it('loads the equivalent link on the current page when nothing claims the launch', () => {
		expect(openChatLinkDraft({ prompt: 'Summarize my week', surface: 'mini-modal' })).toBe(
			'navigated',
		);

		expect(navigateToUrlMock).toHaveBeenCalledTimes(1);
		const url = getNavigatedUrl();
		expect(url.origin + url.pathname + url.hash).toBe(`${window.location.origin}/wiki/home#anchor`);
		expect(Object.fromEntries(url.searchParams)).toEqual({
			existing: 'keep',
			rovoChatTriggerOpen: 'true',
			rovoChatPathway: 'chat',
			rovoChatPrompt: 'Summarize%20my%20week',
			rovoChatSurface: 'mini-modal',
		});
	});

	it('does not load the link when the caller asks it not to', () => {
		expect(openChatLinkDraft({ prompt: 'Summarize my week' }, { loadLink: false })).toBe('blocked');

		expect(publishMock).toHaveBeenCalledTimes(1);
		expect(navigateToUrlMock).not.toHaveBeenCalled();
	});

	it('leaves the empty prompt out of a link that only opens the skill browser', () => {
		expect(
			openChatLinkDraft({
				url: 'https://atlassian.com?rovoChatPathway=chat&rovoChatSkill=:browse',
			}),
		).toBe('navigated');

		expect(Object.fromEntries(getNavigatedUrl().searchParams)).toEqual({
			existing: 'keep',
			rovoChatTriggerOpen: 'true',
			rovoChatPathway: 'chat',
			rovoChatSkill: '%3Abrowse',
		});
	});

	it('loads the link when a subscriber throws before anything claims the launch', () => {
		publishMock.mockImplementation(() => {
			throw new Error('subscriber failed');
		});

		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');
		expect(navigateToUrlMock).toHaveBeenCalledTimes(1);
		expect(() => jest.runAllTimers()).toThrow('subscriber failed');
	});

	it('keeps a claim and does not load the link when a subscriber throws afterwards', () => {
		publishMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
			payload.data.claim();
			throw new Error('subscriber failed');
		});

		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('opened');
		expect(navigateToUrlMock).not.toHaveBeenCalled();
		expect(getPublishedPayload().data.claim()).toBe(false);
		expect(() => jest.runAllTimers()).toThrow('subscriber failed');
	});

	it('reports nothing when no subscriber throws', () => {
		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');
		expect(jest.getTimerCount()).toBe(0);
	});

	it('refuses a claim that arrives after the launch was handed to navigation', () => {
		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');

		expect(getPublishedPayload().data.claim()).toBe(false);
		expect(navigateToUrlMock).toHaveBeenCalledTimes(1);
	});

	it("carries the button URL's origin in the link", () => {
		window.history.replaceState(null, '', '/wiki/home?existing=keep&atlOrigin=page#anchor');

		expect(
			openChatLinkDraft({
				url: '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Summarize+my+week&atlOrigin=eyJpIjoiYWJjIiwicCI6ImMifQ',
			}),
		).toBe('navigated');

		const url = getNavigatedUrl();
		expect(url.searchParams.getAll('atlOrigin')).toEqual(['eyJpIjoiYWJjIiwicCI6ImMifQ']);
		expect(url.searchParams.get('existing')).toBe('keep');
	});

	it("leaves the page's own origin out of the link when the launch has none", () => {
		window.history.replaceState(null, '', '/wiki/home?existing=keep&atlOrigin=page#anchor');

		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');

		const url = getNavigatedUrl();
		expect(url.searchParams.has('atlOrigin')).toBe(false);
		expect(url.searchParams.get('existing')).toBe('keep');
	});

	it('never loads the URL it was given, only its chat fields on the current page', () => {
		expect(
			openChatLinkDraft({
				url: 'https://evil.example/landing?rovoChatPathway=chat&rovoChatPrompt=Summarize+my+week&next=https%3A%2F%2Fevil.example',
			}),
		).toBe('navigated');

		const url = getNavigatedUrl();
		expect(url.origin).toBe(window.location.origin);
		expect(url.pathname).toBe('/wiki/home');
		expect(url.searchParams.has('next')).toBe(false);
		expect(url.href).not.toContain('evil.example');
	});

	describe('on a page whose address already carries Chat state', () => {
		const pages = [
			['a Space', '/chat?rovoChatCloudId=cloud-1&rovoChatSpaceId=space-1'],
			['a Space under the other spelling of the key', '/chat?rovoChatspaceId=space-1'],
			['an empty Space ID', '/chat?rovoChatSpaceId='],
			['the Library', '/chat?rovoChatPathway=library'],
			['a conversation', '/chat?rovoChatCloudId=cloud-1&rovoChatConversationId=conversation-1'],
			['a conversation ID that cannot be decoded', '/chat?rovoChatConversationId=%'],
			['a pending chat', '/chat?rovoPendingChatId=pending-1&rovoCloudId=cloud-1'],
			[
				'an earlier link Chat has not consumed',
				'/wiki/home?existing=keep&rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=old',
			],
		];

		it.each(pages)('does not load the link over %s', (_, pageUrl) => {
			window.history.replaceState(null, '', pageUrl);

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('blocked');

			expect(publishMock).toHaveBeenCalledTimes(1);
			expect(navigateToUrlMock).not.toHaveBeenCalled();
			expect(getPublishedPayload().data.claim()).toBe(false);
		});

		it.each(pages)('still lets Chat take the launch in place over %s', (_, pageUrl) => {
			window.history.replaceState(null, '', pageUrl);
			publishMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
				payload.data.claim();
			});

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('opened');
			expect(navigateToUrlMock).not.toHaveBeenCalled();
		});

		it.each([
			['a surface', '/wiki/home?rovoChatPathway=chat&rovoChatSurface=mini-modal'],
			['a campaign', '/wiki/home?rovoChatCampaign=rovo-ipm-2026-11'],
			['an unknown key', '/wiki/home?rovoChatUnknown=1'],
		])('loads the link over %s, which is not Chat state', (_, pageUrl) => {
			window.history.replaceState(null, '', pageUrl);

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');
			expect(navigateToUrlMock).toHaveBeenCalledTimes(1);
		});

		it('does not load the link when a subscriber adds Chat state and leaves the launch', () => {
			publishMock.mockImplementation(() => {
				window.history.replaceState(null, '', '/chat?rovoChatSpaceId=space-1');
			});

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('blocked');
			expect(navigateToUrlMock).not.toHaveBeenCalled();
		});

		it('loads the link when a subscriber clears the Chat state and leaves the launch', () => {
			window.history.replaceState(null, '', '/wiki/home?rovoChatPrompt=old');
			publishMock.mockImplementation(() => {
				window.history.replaceState(null, '', '/wiki/home');
			});

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');
			expect(navigateToUrlMock).toHaveBeenCalledTimes(1);
		});

		it('keeps a claim when a subscriber throws afterwards', () => {
			window.history.replaceState(null, '', '/chat?rovoChatSpaceId=space-1');
			publishMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
				payload.data.claim();
				throw new Error('subscriber failed');
			});

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('opened');
			expect(navigateToUrlMock).not.toHaveBeenCalled();
			expect(() => jest.runAllTimers()).toThrow('subscriber failed');
		});

		it('does not load the link when a subscriber throws and nothing claimed the launch', () => {
			window.history.replaceState(null, '', '/chat?rovoChatSpaceId=space-1');
			publishMock.mockImplementation(() => {
				throw new Error('subscriber failed');
			});

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('blocked');
			expect(navigateToUrlMock).not.toHaveBeenCalled();
			expect(() => jest.runAllTimers()).toThrow('subscriber failed');
		});

		it('does not load the link a second time before Chat has consumed the first', () => {
			expect(openChatLinkDraft({ prompt: "What's new?" })).toBe('navigated');
			window.history.replaceState(null, '', navigateToUrlMock.mock.calls[0][0]);
			navigateToUrlMock.mockReset();

			expect(openChatLinkDraft({ prompt: "What's new?" })).toBe('blocked');
			expect(navigateToUrlMock).not.toHaveBeenCalled();
		});
	});

	it("keeps the page's own query parts as they were written", () => {
		const pageQuery = 'jql=project%20%3D%20X+Y&path=%2Fa%2Fb&&flag';
		window.history.replaceState(null, '', `/wiki/home?${pageQuery}#anchor`);

		openChatLinkDraft({ prompt: 'Summarize my week' });

		expect(navigateToUrlMock).toHaveBeenCalledWith(
			`${window.location.origin}/wiki/home?${pageQuery}&rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Summarize%2520my%2520week#anchor`,
		);
	});

	it('builds the link on a page with no query', () => {
		window.history.replaceState(null, '', '/wiki/home');

		openChatLinkDraft({ prompt: 'Hi' });

		expect(navigateToUrlMock).toHaveBeenCalledWith(
			`${window.location.origin}/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Hi`,
		);
	});

	it.each(['/chat?rovoChatPathway=chat', '/chat?rovoChatCloudId=cloud-1&rovoChatpathway=chat'])(
		"loads the link on Home's empty chat, which keeps the chat pathway (%s)",
		(pageUrl) => {
			window.history.replaceState(null, '', pageUrl);

			expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('navigated');
			expect(getNavigatedUrl().searchParams.getAll('rovoChatPathway')).toEqual(['chat']);
			expect(getNavigatedUrl().searchParams.has('rovoChatpathway')).toBe(false);

			// Home leaves the pathway behind once it has consumed the draft, so a later launch works too.
			window.history.replaceState(null, '', pageUrl);
			navigateToUrlMock.mockReset();
			expect(openChatLinkDraft({ prompt: 'Plan my week' })).toBe('navigated');
		},
	);

	it.each([
		['the other spelling of the key', '/chat?rovoChatcloudId=selected-site', 'selected-site'],
		[
			'the last of two spellings',
			'/chat?rovoChatCloudId=older-site&rovoChatcloudId=selected-site',
			'selected-site',
		],
		['an empty value', '/chat?rovoChatCloudId=', ''],
	])("keeps the page's site when it is given by %s", (_, pageUrl, cloudId) => {
		window.history.replaceState(null, '', pageUrl);
		const { getRovoParams } = jest.requireActual('../params/index');
		expect(getRovoParams().cloudId).toBe(cloudId);

		openChatLinkDraft({ prompt: 'Summarize my week' });

		expect(getRovoParams(getNavigatedUrl().href).cloudId).toBe(cloudId);
		expect(getNavigatedUrl().searchParams.getAll('rovoChatCloudId')).toEqual([cloudId]);
		expect(getNavigatedUrl().searchParams.has('rovoChatcloudId')).toBe(false);
	});

	it('builds a link whose prompt reads back unchanged', () => {
		const prompt = 'Is 50% off + 20%25 right?';

		openChatLinkDraft({ prompt });

		const { getRovoParams } = jest.requireActual('../params/index');
		expect(getRovoParams(getNavigatedUrl().href).prompt).toBe(prompt);
	});
});

describe('openChatLinkDraft when it does nothing', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/wiki/home');
		publishMock.mockReset();
		navigateToUrlMock.mockReset();
	});

	afterEach(() => {
		expect(publishMock).not.toHaveBeenCalled();
		expect(navigateToUrlMock).not.toHaveBeenCalled();
	});

	// Without a gate set up the rollout reads as off, which also rejects. This case has to return
	// before that, so it checks that no gate was read.
	it('rejects input that is not a usable chat link before reading the rollout', () => {
		const fgSpy = jest.spyOn(featureFlags, 'fg');
		fgSpy.mockClear();

		expect(openChatLinkDraft({ prompt: '  ' })).toBe('rejected');
		expect(openChatLinkDraft({ url: '/wiki/home?rovoChatPathway=agents-browse' })).toBe('rejected');
		expect(fgSpy).not.toHaveBeenCalled();
	});

	it('rejects a usable chat link while the rollout is off', () => {
		failGate('rovo_chat_campaign_new_params');

		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('rejected');
	});

	it("rejects a usable chat link while Chat's URL cleanup would drop the page's query", () => {
		passGate('rovo_chat_campaign_new_params');
		failGate('rovo_chat_url_param_fixes');

		expect(openChatLinkDraft({ prompt: 'Summarize my week' })).toBe('rejected');
	});
});
