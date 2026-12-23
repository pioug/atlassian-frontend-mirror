import {
	ROVO_SKILL_COMBINED_EXTENSION_KEY,
	ROVO_SKILL_EXTENSION_TYPE,
} from '@atlassian/conversation-assistant-content-transformer/utils/skills';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { publish as publishToPubSub } from '../../../main';
import type { ChatLinkDraftPayload, ChatNewPayload } from '../../../types';
import { acceptChatLinkDraft } from '../chat-link-draft/acceptChatLinkDraft';
import { navigateToUrl } from '../chat-link-draft/navigateToUrl';
import {
	cancelLinkLaunch,
	hasPendingLinkHydration,
	type LinkLaunchOutcome,
	subscribeToLinkLaunchOutcomes,
} from '../params/link-launch';
import * as outcomeModule from '../params/link-launch-outcome';
import { sendChatLink } from './sendChatLink';

// Only the skill browser goes through the module's publish, from the draft helper.
jest.mock('../../../main', () => ({ publish: jest.fn() }));
jest.mock('../chat-link-draft/navigateToUrl', () => ({ navigateToUrl: jest.fn() }));

const publishToPubSubMock = publishToPubSub as jest.Mock;
const navigateToUrlMock = navigateToUrl as jest.Mock;

const BUTTON_URL = 'https://atlassian.com?rovoChatPathway=chat&rovoChatTriggerOpen=true';
const SOURCE = 'post-office-marketing';
// {"i":"2a05c3882c04486f9996b793404840ca","p":"rovo-chat-test"}, the tech spec's test origin.
const ATL_ORIGIN =
	'eyJpIjoiMmEwNWMzODgyYzA0NDg2Zjk5OTZiNzkzNDA0ODQwY2EiLCJwIjoicm92by1jaGF0LXRlc3QifQ';
const ORIGIN_ID = '2a05c3882c04486f9996b793404840ca';

const linkTo = (params: string): string => `${BUTTON_URL}&${params}`;

const send = (url: string) => {
	const publish = jest.fn();
	sendChatLink({ url, source: SOURCE, publish });
	const payload: ChatNewPayload | undefined = publish.mock.calls[0]?.[0];
	return { publish, payload };
};

// The chip's key and type come from the module Chat reads them with, so a change there fails here.
const skillChip = (slug: string) => ({
	type: 'inlineExtension',
	attrs: {
		extensionKey: ROVO_SKILL_COMBINED_EXTENSION_KEY,
		extensionType: ROVO_SKILL_EXTENSION_TYPE,
		parameters: { slug },
	},
});

// Each test mocks only the gates its path reads, so it fails if the helper stops reading one.
// The caller owns the rollout gate. Only a skill reads it here, with the skill gate, as a direct
// link's skill does.
const enableSkills = () => {
	passGate('rovo_chat_campaign_new_params');
	passGate('rovo_chat_url_param_fixes');
};
const disableSkills = () => {
	passGate('rovo_chat_campaign_new_params');
	failGate('rovo_chat_url_param_fixes');
};

const docOf = (...content: unknown[]) => ({
	type: 'doc',
	version: 1,
	content: [{ type: 'paragraph', content }],
});

describe('sendChatLink', () => {
	beforeEach(() => {
		publishToPubSubMock.mockReset();
		navigateToUrlMock.mockReset();
		window.history.replaceState(null, '', '/wiki/home?existing=keep');
	});

	afterEach(() => {
		cancelLinkLaunch('superseded');
	});

	it("never reads the page's own address", () => {
		enableSkills();
		window.history.replaceState(
			null,
			'',
			'/wiki/home?rovoChatPathway=chat&rovoChatPrompt=From+the+page&rovoChatSkill=page-skill',
		);

		expect(send('https://atlassian.com?rovoChatTriggerOpen=true').payload?.data).toEqual({
			dialogues: [],
		});
		expect(send(linkTo('rovoChatSkill=link-skill')).payload?.data).toEqual({
			dialogues: [],
			prompt: docOf(skillChip('link-skill')),
			requestedSkills: ['link-skill'],
			placeholderType: 'skill',
		});
	});

	it('sends the prompt as the button does today, for one Chat to handle', () => {
		const { publish } = send(linkTo('rovoChatPrompt=Polish+my+page'));

		expect(publish).toHaveBeenCalledTimes(1);
		expect(publish).toHaveBeenCalledWith({
			type: 'chat-new',
			source: SOURCE,
			consumeOnce: true,
			data: { dialogues: [], prompt: 'Polish my page' },
		});
	});

	it('reads the prompt as a direct link does', () => {
		const { payload } = send(
			linkTo('rovoChatPrompt=first&rovoChatPrompt=50%25+off+%2Fnow+at+https%3A%2F%2Fa.com%2Fb'),
		);

		expect(payload?.data.prompt).toBe('50% off /now at https://a.com/b');
	});

	it.each(['sidebar', 'mini-modal'] as const)('opens Chat in the %s', (surface) => {
		const { payload } = send(linkTo(`rovoChatSurface=${surface}&rovoChatPrompt=Hi`));

		expect(payload).toEqual({
			type: 'chat-new',
			source: SOURCE,
			consumeOnce: true,
			openChatMode: surface,
			data: { dialogues: [], prompt: 'Hi' },
		});
	});

	it('ignores an unknown surface, as a direct link does', () => {
		const { payload } = send(linkTo('rovoChatSurface=large-modal&rovoChatPrompt=Hi'));

		expect(payload).not.toHaveProperty('openChatMode');
	});

	it.each([
		['a slash', 'get-data-insights', 'Compare Q1 and/or Q2 for /team-a'],
		['a web address', 'get-data-insights', 'Analyze https://example.com/a/b?c=d#e for me'],
		['backticks', 'get-data-insights', 'Analyze `metric` for `team`'],
		['a weekly cadence', 'schedule-chat', 'Every Monday at 9 AM, remind me to plan my week'],
	])('sends a skill prompt with %s as written, with one skill chip', (_, skill, prompt) => {
		enableSkills();
		const { payload } = send(
			linkTo(`rovoChatSkill=${skill}&rovoChatPrompt=${encodeURIComponent(prompt)}`),
		);

		expect(payload).toEqual({
			type: 'chat-new',
			source: SOURCE,
			consumeOnce: true,
			data: {
				dialogues: [],
				prompt: docOf(skillChip(skill), { type: 'text', text: ` ${prompt}` }),
				requestedSkills: [skill],
				placeholderType: 'skill',
			},
		});
		// Not a string, so Chat sends it rather than drafting a prompt with placeholders.
		expect(payload?.data).not.toHaveProperty('isPromptPlaceholder');
	});

	it('keeps the line breaks of a skill prompt', () => {
		enableSkills();
		const { payload } = send(
			linkTo(`rovoChatSkill=get-data-insights&rovoChatPrompt=${encodeURIComponent('One\n\nTwo')}`),
		);

		expect(payload?.data.prompt).toEqual(
			docOf(
				skillChip('get-data-insights'),
				{ type: 'text', text: ' One' },
				{ type: 'hardBreak' },
				{ type: 'hardBreak' },
				{ type: 'text', text: 'Two' },
			),
		);
	});

	it('sends a skill on its own when the link has no prompt', () => {
		enableSkills();
		const { payload } = send(linkTo('rovoChatSkill=get-data-insights&rovoChatSurface=mini-modal'));

		expect(payload).toEqual({
			type: 'chat-new',
			source: SOURCE,
			consumeOnce: true,
			openChatMode: 'mini-modal',
			data: {
				dialogues: [],
				prompt: docOf(skillChip('get-data-insights')),
				requestedSkills: ['get-data-insights'],
				placeholderType: 'skill',
			},
		});
	});

	it('sends a skill Chat may not know as written', () => {
		enableSkills();
		const { payload } = send(linkTo('rovoChatSkill=no-such-skill&rovoChatPrompt=Hi'));

		expect(payload?.data.requestedSkills).toEqual(['no-such-skill']);
	});

	it.each([
		['is not a slug', 'rovoChatSkill=get%2Finsights'],
		['is dropped by Chat', 'rovoChatSkill=undefined'],
	])('sends the prompt alone when the skill %s', (_, skillParam) => {
		const { payload } = send(linkTo(`${skillParam}&rovoChatPrompt=Hi`));

		expect(payload?.data).toEqual({ dialogues: [], prompt: 'Hi' });
	});

	it('sends the prompt alone while skill links are off', () => {
		disableSkills();

		const { payload } = send(linkTo('rovoChatSkill=get-data-insights&rovoChatPrompt=Hi'));

		expect(payload?.data).toEqual({ dialogues: [], prompt: 'Hi' });
	});

	it('opens Chat in the requested panel when the link has no prompt and no skill', () => {
		const { payload } = send(linkTo('rovoChatSurface=sidebar'));

		expect(payload).toEqual({
			type: 'chat-new',
			source: SOURCE,
			consumeOnce: true,
			openChatMode: 'sidebar',
			data: { dialogues: [] },
		});
	});

	describe('skill browser', () => {
		it('opens the skill browser in place through the draft helper and sends nothing', () => {
			enableSkills();
			publishToPubSubMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
				expect(payload.data.claim()).toBe(true);
			});
			const url = linkTo('rovoChatSkill=:browse&rovoChatSurface=sidebar');

			const { publish } = send(url);

			expect(publish).not.toHaveBeenCalled();
			expect(publishToPubSubMock).toHaveBeenCalledTimes(1);
			expect(publishToPubSubMock).toHaveBeenCalledWith('ai-mate', {
				type: 'chat-link-draft',
				source: 'chat-link-draft',
				data: { input: { url, isChatLink: true }, claim: expect.any(Function) },
			});
			expect(navigateToUrlMock).not.toHaveBeenCalled();
		});

		it("keeps the user's unsent text and opens Chat without the browser", () => {
			enableSkills();
			const reportSpy = jest.spyOn(outcomeModule, 'reportLinkLaunchOutcome');
			// Chat's real acceptance, with text already in the new-chat composer.
			publishToPubSubMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
				expect(
					acceptChatLinkDraft(payload, { isChatAvailable: true, hasUnsentContent: true }),
				).toBeDefined();
			});

			const { publish } = send(linkTo('rovoChatSkill=:browse&rovoChatSurface=sidebar'));

			// The click is taken, so nothing else is sent and the page is not reloaded.
			expect(publish).not.toHaveBeenCalled();
			expect(navigateToUrlMock).not.toHaveBeenCalled();
			// No draft is staged, so the composer keeps its text and the browser does not open.
			expect(hasPendingLinkHydration('helper')).toBe(false);
			expect(reportSpy).toHaveBeenCalledWith(expect.objectContaining({ browseOnly: true }), {
				appliedDraft: false,
				fallbackReason: 'unsentContent',
			});
			reportSpy.mockRestore();
		});

		it.each([
			['nothing on the page takes it', '/wiki/home?existing=keep'],
			['Chat state in the address blocks it', '/wiki/home?rovoChatConversationId=conversation-1'],
		])('opens Chat in place with nothing sent when %s', (_, pageAddress) => {
			enableSkills();
			window.history.replaceState(null, '', pageAddress);

			const { payload } = send(linkTo('rovoChatSkill=:browse&rovoChatSurface=sidebar'));

			expect(publishToPubSubMock).toHaveBeenCalledTimes(1);
			expect(payload).toEqual({
				type: 'chat-new',
				source: SOURCE,
				consumeOnce: true,
				openChatMode: 'sidebar',
				data: { dialogues: [] },
			});
			// The page is not reloaded.
			expect(navigateToUrlMock).not.toHaveBeenCalled();
		});

		it('opens Chat with nothing sent while skill links are off', () => {
			disableSkills();

			const { payload } = send(linkTo('rovoChatSkill=:browse'));

			expect(payload?.data).toEqual({ dialogues: [] });
			expect(publishToPubSubMock).not.toHaveBeenCalled();
		});

		it('sends the prompt alone when the link also has one', () => {
			enableSkills();
			const { payload } = send(linkTo('rovoChatSkill=:browse&rovoChatPrompt=Hi'));

			expect(payload?.data).toEqual({ dialogues: [], prompt: 'Hi' });
			expect(publishToPubSubMock).not.toHaveBeenCalled();
		});
	});

	describe('link outcome', () => {
		let outcomes: LinkLaunchOutcome[];
		let unsubscribe: () => void;

		// Forced only where the click reaches the recorder.
		const enableRecording = () => passGate('rovo_chat_campaign_attribution');

		// What a click the helper sends records. No time to open is recorded.
		const sendOutcome = (surface: LinkLaunchOutcome['requestedSurface']): LinkLaunchOutcome => ({
			entry: 'send',
			requestedDraft: false,
			requestedOpen: true,
			requestedSurface: surface,
			appliedDraft: false,
			reviewBannerHidden: false,
			appliedOpen: true,
			appliedSurface: surface,
			fallbackReason: 'none',
			legacyHandling: false,
		});

		beforeEach(() => {
			outcomes = [];
			unsubscribe = subscribeToLinkLaunchOutcomes((outcome) => outcomes.push(outcome));
		});

		afterEach(() => {
			unsubscribe();
		});

		it.each(['sidebar', 'mini-modal'] as const)(
			"records one send in the %s with the link's origin ID and campaign ID",
			(surface) => {
				enableRecording();

				const { publish } = send(
					linkTo(
						`rovoChatSurface=${surface}&rovoChatPrompt=Hi&atlOrigin=${ATL_ORIGIN}&rovoChatCampaign=ipm-q4`,
					),
				);

				expect(publish).toHaveBeenCalledTimes(1);
				expect(outcomes).toStrictEqual([
					{ ...sendOutcome(surface), originId: ORIGIN_ID, campaignId: 'ipm-q4' },
				]);
			},
		);

		it('records each click on the same button', () => {
			enableRecording();
			const url = linkTo(`rovoChatPrompt=Hi&atlOrigin=${ATL_ORIGIN}`);

			send(url);
			send(url);

			expect(outcomes).toStrictEqual([
				{ ...sendOutcome('default'), originId: ORIGIN_ID },
				{ ...sendOutcome('default'), originId: ORIGIN_ID },
			]);
		});

		it('records the default panel and no join keys for a link that has none', () => {
			enableSkills();
			enableRecording();

			send(linkTo('rovoChatSurface=large-modal&rovoChatSkill=get-data-insights&rovoChatPrompt=Hi'));

			expect(outcomes).toStrictEqual([sendOutcome('default')]);
		});

		it('records a link without the chat pathway, which the button sends as a Chat link', () => {
			enableRecording();

			send(
				`https://atlassian.com?rovoChatSurface=mini-modal&rovoChatPrompt=Hi&atlOrigin=${ATL_ORIGIN}`,
			);

			expect(outcomes).toStrictEqual([{ ...sendOutcome('mini-modal'), originId: ORIGIN_ID }]);
		});

		it('records join keys Chat cannot use as invalid', () => {
			enableRecording();

			send(linkTo('rovoChatPrompt=Hi&atlOrigin=abc&rovoChatCampaign=bad%20id'));

			expect(outcomes).toStrictEqual([
				{ ...sendOutcome('default'), originId: 'invalid', campaignId: 'invalid' },
			]);
		});

		it('never reads join keys from the page address', () => {
			enableRecording();
			window.history.replaceState(
				null,
				'',
				`/wiki/home?atlOrigin=${ATL_ORIGIN}&rovoChatCampaign=page-campaign`,
			);

			send(linkTo('rovoChatPrompt=Hi'));

			expect(outcomes).toStrictEqual([sendOutcome('default')]);
		});

		it('records a click on a link with no prompt and no skill, which opens Chat empty', () => {
			enableRecording();

			const { payload } = send(linkTo(`rovoChatSurface=sidebar&atlOrigin=${ATL_ORIGIN}`));

			expect(payload?.data).toEqual({ dialogues: [] });
			expect(outcomes).toStrictEqual([{ ...sendOutcome('sidebar'), originId: ORIGIN_ID }]);
		});

		it('sends and records nothing while capture is off', () => {
			failGate('rovo_chat_campaign_attribution');

			const { publish } = send(linkTo(`rovoChatPrompt=Hi&atlOrigin=${ATL_ORIGIN}`));

			expect(publish).toHaveBeenCalledTimes(1);
			expect(outcomes).toEqual([]);
		});

		it('still sends when recording fails', () => {
			enableRecording();
			unsubscribe();
			const failingRecorder = jest.fn(() => {
				throw new Error('The recorder failed');
			});
			unsubscribe = subscribeToLinkLaunchOutcomes(failingRecorder);

			const { publish } = send(linkTo('rovoChatPrompt=Hi'));

			expect(publish).toHaveBeenCalledTimes(1);
			// The click reached the recorder, and its failure stayed out of the click.
			expect(failingRecorder).toHaveBeenCalledTimes(1);
		});

		it('opens Chat empty and does not reach the recorder for a URL that cannot be read', () => {
			// The recorder is never reached, so nothing is recorded whatever the capture gate is.
			const reportSpy = jest.spyOn(outcomeModule, 'reportLinkSendOutcome');

			const { publish } = send('https://');

			expect(publish).toHaveBeenCalledTimes(1);
			expect(reportSpy).not.toHaveBeenCalled();
			reportSpy.mockRestore();
		});

		it('leaves the skill browser Chat takes to the draft helper, which records it once', () => {
			enableSkills();
			enableRecording();
			publishToPubSubMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
				acceptChatLinkDraft(payload, { isChatAvailable: true, hasUnsentContent: false });
			});

			const { publish } = send(linkTo(`rovoChatSkill=:browse&atlOrigin=${ATL_ORIGIN}`));

			expect(publish).not.toHaveBeenCalled();
			// The helper records its launch once Chat settles it, not at the click.
			expect(outcomes).toEqual([]);
			cancelLinkLaunch('superseded');
			expect(outcomes).toEqual([
				expect.objectContaining({ entry: 'helper', requestedDraft: false, originId: ORIGIN_ID }),
			]);
		});

		it('records a send when nothing takes the skill browser and Chat opens without it', () => {
			enableSkills();
			enableRecording();

			const { publish } = send(linkTo('rovoChatSkill=:browse&rovoChatSurface=sidebar'));

			expect(publish).toHaveBeenCalledTimes(1);
			expect(outcomes).toStrictEqual([sendOutcome('sidebar')]);
		});
	});

	it.each([
		['no pathway', 'https://atlassian.com?rovoChatSurface=mini-modal&rovoChatPrompt=Hi'],
		[
			'another pathway',
			'https://atlassian.com?rovoChatPathway=agents&rovoChatSurface=mini-modal&rovoChatPrompt=Hi',
		],
	])('sends a link with %s as a Chat link', (_, url) => {
		const { payload } = send(url);

		expect(payload).toEqual({
			type: 'chat-new',
			source: SOURCE,
			consumeOnce: true,
			openChatMode: 'mini-modal',
			data: { dialogues: [], prompt: 'Hi' },
		});
	});

	it('opens Chat empty when the URL cannot be read', () => {
		const { publish } = send('https://');

		expect(publish).toHaveBeenCalledTimes(1);
		expect(publish).toHaveBeenCalledWith({
			type: 'chat-new',
			source: SOURCE,
			consumeOnce: true,
			data: { dialogues: [] },
		});
	});
});
