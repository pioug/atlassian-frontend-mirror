import * as featureFlags from '@atlaskit/platform-feature-flags/fg';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { publish } from '../../../main';
import type { ChatLinkDraftInput, ChatLinkDraftPayload } from '../../../types';
import { acceptChatLinkDraft } from '../chat-link-draft/acceptChatLinkDraft';
import { navigateToUrl } from '../chat-link-draft/navigateToUrl';
import { openChatLinkDraft } from '../chat-link-draft/openChatLinkDraft';
import { getRovoParams } from './index';
import {
	beginLinkDraft,
	cancelLinkLaunch,
	cancelPendingLinkDraft,
	claimLinkDraft,
	finishLinkDraft,
	type LinkLaunchOutcome,
	readLinkLaunchAttribution,
	releaseLinkInputAfterCleanup,
	reportLegacyLinkLaunch,
	subscribeToLinkLaunchOutcomes,
	takeLinkHydration,
	takeLinkOpen,
	takeLinkOpenWithSurface,
} from './link-launch';
import * as outcomeModule from './link-launch-outcome';
import { type LinkLaunchRecord, toCampaignId, toOriginId } from './link-launch-outcome';

jest.mock('../../../main', () => ({ publish: jest.fn() }));
jest.mock('../chat-link-draft/navigateToUrl', () => ({ navigateToUrl: jest.fn() }));

const publishMock = publish as jest.Mock;
const navigateToUrlMock = navigateToUrl as jest.Mock;

// {"i":"2a05c3882c04486f9996b793404840ca","p":"rovo-chat-test"}, the tech spec's test origin.
const ATL_ORIGIN =
	'eyJpIjoiMmEwNWMzODgyYzA0NDg2Zjk5OTZiNzkzNDA0ODQwY2EiLCJwIjoicm92by1jaGF0LXRlc3QifQ';
const ORIGIN_ID = '2a05c3882c04486f9996b793404840ca';
const CONVERSATION_ID = 'new-conversation';
const AVAILABLE = { isChatAvailable: true, hasUnsentContent: false };

// A gate is forced only in a test whose code reads it.
const enableLinkHandling = (): void => {
	passGate('rovo_chat_url_param_fixes');
	passGate('rovo_chat_campaign_attribution');
};

const enableHelper = (): void => {
	enableLinkHandling();
	passGate('rovo_chat_campaign_new_params');
};

// Nothing reaches the recorder, so the result does not depend on the attribution gate.
const expectNothingRecorded = (outcomes: LinkLaunchOutcome[]): void => {
	expect(outcomes).toEqual([]);
	expect(outcomeModule.reportLinkLaunchOutcome).not.toHaveBeenCalled();
};

// What the composer does with a draft: it claims it, inserts it and reports the insert, with
// whether it showed the draft without the review banner.
const insertDraft = (
	signal: AbortSignal,
	inserted = true,
	reviewBannerHidden?: boolean,
): boolean => {
	const claimed = claimLinkDraft(signal, CONVERSATION_ID);
	if (claimed) {
		finishLinkDraft(signal, inserted, reviewBannerHidden);
	}
	return claimed;
};

// What Chat does with a link on the page: the opener and hydration each take their action, and
// the editor inserts the draft.
const handleLink = (): void => {
	takeLinkOpen(getRovoParams());
	const hydration = takeLinkHydration(getRovoParams(), true);
	if (hydration?.prompt) {
		insertDraft(beginLinkDraft(CONVERSATION_ID));
	}
};

// The address the page was loaded with, as the browser reports it: one entry for the page's life.
const originalGetEntriesByType = performance.getEntriesByType;
const loadPageWith = (pageLoadUrl: string): void => {
	const entry = { name: pageLoadUrl } as PerformanceEntry;
	performance.getEntriesByType = jest.fn((type: string) =>
		type === 'navigation' ? [entry] : [],
	) as typeof performance.getEntriesByType;
};

// The page's own Chat taking a helper launch in place, as ChatOpenerSubscriber does.
const chatTakesHelperLaunches = (options = AVAILABLE): void => {
	publishMock.mockImplementation((_topic, payload: ChatLinkDraftPayload) => {
		acceptChatLinkDraft(payload, options);
	});
};

describe('rovoChatLink handled outcomes', () => {
	let outcomes: LinkLaunchOutcome[];
	let unsubscribe: () => void;
	let reportSpy: jest.SpyInstance;

	beforeEach(() => {
		jest.useFakeTimers();
		reportSpy = jest.spyOn(outcomeModule, 'reportLinkLaunchOutcome');
		publishMock.mockReset();
		navigateToUrlMock.mockReset();
		window.history.replaceState(null, '', '/wiki/home?existing=keep#anchor');
		outcomes = [];
		unsubscribe = subscribeToLinkLaunchOutcomes((outcome) => outcomes.push(outcome));
	});

	afterEach(() => {
		cancelLinkLaunch();
		// A link stays consumed until the address no longer carries it.
		window.history.replaceState(null, '', '/wiki/home');
		releaseLinkInputAfterCleanup();
		unsubscribe();
		reportSpy.mockRestore();
		performance.getEntriesByType = originalGetEntriesByType;
		jest.useRealTimers();
	});

	describe('from a link', () => {
		it('records the surface Chat opened with for the link', () => {
			enableHelper();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=mini-modal',
			);

			expect(takeLinkOpenWithSurface(getRovoParams()).surface).toBe('mini-modal');
			takeLinkHydration(getRovoParams(), true);

			expect(outcomes).toEqual([
				expect.objectContaining({
					entry: 'link',
					requestedSurface: 'mini-modal',
					appliedOpen: true,
					appliedSurface: 'mini-modal',
				}),
			]);
		});

		it('records a sidebar open for a mini-modal link on a page that has no mini-modal', () => {
			enableHelper();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=mini-modal',
			);

			expect(takeLinkOpenWithSurface(getRovoParams(), 'unsupported')).toEqual({
				open: true,
				surface: 'sidebar',
			});
			takeLinkHydration(getRovoParams(), true);

			expect(outcomes).toEqual([
				expect.objectContaining({
					requestedSurface: 'mini-modal',
					appliedOpen: true,
					appliedSurface: 'sidebar',
					fallbackReason: 'surfaceUnavailable',
					timeToOpenMs: expect.any(Number),
				}),
			]);
		});

		describe('when the host opens Chat for the launch', () => {
			const visitLink = (surface: string): void => {
				window.history.replaceState(
					null,
					'',
					`/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=${surface}`,
				);
			};

			it.each([
				['sidebar', undefined, 'mini-modal', 'mini-modal', 'surfaceForced'],
				['mini-modal', undefined, 'sidebar', 'sidebar', 'surfaceUnavailable'],
				['mini-modal', 'unsupported', 'mini-modal', 'mini-modal', 'none'],
				['sidebar', undefined, 'sidebar', 'sidebar', 'none'],
				['sidebar', undefined, undefined, 'sidebar', 'none'],
				['mini-modal', 'unsupported', undefined, 'sidebar', 'surfaceUnavailable'],
				// Not a surface a link can be in, so it is not recorded.
				['sidebar', undefined, 'large-modal', 'sidebar', 'none'],
			] as const)(
				'records a %s link (%s) whose host reports %s as %s with %s',
				(requested, miniModal, reported, appliedSurface, fallbackReason) => {
					enableHelper();
					visitLink(requested);
					const openHost = jest.fn(() => reported as 'sidebar' | 'mini-modal' | undefined);

					const link = takeLinkOpenWithSurface(getRovoParams(), miniModal, openHost);
					takeLinkHydration(getRovoParams(), true);

					expect(link.hostOpened).toBe(true);
					expect(openHost).toHaveBeenCalledTimes(1);
					expect(openHost).toHaveBeenCalledWith(link.surface);
					expect(outcomes).toEqual([
						expect.objectContaining({
							requestedSurface: requested,
							appliedOpen: true,
							appliedSurface,
							fallbackReason,
						}),
					]);
				},
			);

			it('records the surface the host reports when the open settles the launch', () => {
				enableHelper();
				visitLink('sidebar');
				takeLinkHydration(getRovoParams(), true);
				const openHost = jest.fn(() => {
					// The event is sent only once the host has answered.
					expect(outcomes).toEqual([]);
					return 'mini-modal' as const;
				});

				takeLinkOpenWithSurface(getRovoParams(), undefined, openHost);

				expect(outcomes).toEqual([
					expect.objectContaining({
						requestedSurface: 'sidebar',
						appliedSurface: 'mini-modal',
						fallbackReason: 'surfaceForced',
					}),
				]);
			});

			it('finishes the launch with the surface it asked for when the host throws', () => {
				enableHelper();
				visitLink('sidebar');
				takeLinkHydration(getRovoParams(), true);

				const link = takeLinkOpenWithSurface(getRovoParams(), undefined, () => {
					throw new Error('host failed');
				});

				expect(link).toEqual({ open: true, surface: 'sidebar', hostOpened: true });
				expect(outcomes).toEqual([
					expect.objectContaining({ appliedSurface: 'sidebar', fallbackReason: 'none' }),
				]);
			});

			it('records the open and its surface when the host takes hydration as it opens', () => {
				enableHelper();
				visitLink('sidebar');

				takeLinkOpenWithSurface(getRovoParams(), undefined, () => {
					takeLinkHydration(getRovoParams(), true);
					return 'mini-modal';
				});

				expect(outcomes).toEqual([
					expect.objectContaining({
						appliedOpen: true,
						appliedSurface: 'mini-modal',
						fallbackReason: 'surfaceForced',
					}),
				]);
			});

			it('leaves a launch that replaced this one as the host opened untouched', () => {
				enableHelper();
				visitLink('sidebar');

				const link = takeLinkOpenWithSurface(getRovoParams(), undefined, () => {
					cancelLinkLaunch();
					visitLink('mini-modal');
					takeLinkHydration(getRovoParams(), true);
					return 'sidebar';
				});
				cancelLinkLaunch();

				expect(link).toEqual({ open: true, surface: 'sidebar', hostOpened: true });
				expect(outcomes).toEqual([
					expect.objectContaining({ requestedSurface: 'sidebar', appliedOpen: false }),
					expect.objectContaining({
						requestedSurface: 'mini-modal',
						appliedOpen: false,
						appliedSurface: 'default',
					}),
				]);
			});

			// A host that hydrates and inserts the draft before its open returns.
			const openAndInsertDraft = (): 'mini-modal' => {
				takeLinkHydration(getRovoParams(), true);
				insertDraft(beginLinkDraft(CONVERSATION_ID));
				return 'mini-modal';
			};

			it.each([
				['at once', () => undefined],
				['after the open was held', () => takeLinkOpenWithSurface(getRovoParams(), 'hold')],
			])(
				'records one outcome with the draft the host inserts as it opens %s',
				(_when, takeFirst) => {
					enableHelper();
					visitLink('mini-modal&rovoChatPrompt=Hi');
					takeFirst();

					takeLinkOpenWithSurface(getRovoParams(), undefined, openAndInsertDraft);

					expect(outcomes).toEqual([
						expect.objectContaining({
							appliedOpen: true,
							appliedSurface: 'mini-modal',
							appliedDraft: true,
							fallbackReason: 'none',
						}),
					]);
				},
			);

			it('does not let the host take the same open again as it opens', () => {
				enableHelper();
				visitLink('sidebar');
				const secondHost = jest.fn(() => 'mini-modal' as const);
				let second: ReturnType<typeof takeLinkOpenWithSurface> | undefined;

				takeLinkOpenWithSurface(getRovoParams(), undefined, () => {
					second = takeLinkOpenWithSurface(getRovoParams(), undefined, secondHost);
					return 'sidebar';
				});
				takeLinkHydration(getRovoParams(), true);

				expect(second).toEqual({ open: false });
				expect(secondHost).not.toHaveBeenCalled();
				expect(outcomes).toEqual([
					expect.objectContaining({ appliedSurface: 'sidebar', fallbackReason: 'none' }),
				]);
			});

			it('keeps the default surface for an unknown value, whatever the host reports', () => {
				enableHelper();
				visitLink('banana');
				const openHost = jest.fn(() => 'mini-modal' as const);

				takeLinkOpenWithSurface(getRovoParams(), undefined, openHost);
				takeLinkHydration(getRovoParams(), true);

				expect(openHost).toHaveBeenCalledWith(undefined);
				expect(outcomes).toEqual([
					expect.objectContaining({
						requestedSurface: 'default',
						appliedSurface: 'default',
						fallbackReason: 'unknownValue',
					}),
				]);
			});

			it('records the default surface with the new link options off, whatever the host reports', () => {
				enableLinkHandling();
				failGate('rovo_chat_campaign_new_params');
				visitLink('sidebar');
				const openHost = jest.fn(() => 'mini-modal' as const);

				takeLinkOpenWithSurface(getRovoParams(), undefined, openHost);
				takeLinkHydration(getRovoParams(), true);

				expect(openHost).toHaveBeenCalledWith(undefined);
				expect(outcomes).toEqual([
					expect.objectContaining({
						requestedSurface: 'sidebar',
						appliedSurface: 'default',
						fallbackReason: 'none',
					}),
				]);
			});

			it('does not call the host while the open is held for the mini-modal', () => {
				enableHelper();
				visitLink('mini-modal');
				const openHost = jest.fn();

				expect(takeLinkOpenWithSurface(getRovoParams(), 'hold', openHost)).toEqual({
					open: false,
					held: true,
				});
				expect(openHost).not.toHaveBeenCalled();
			});

			it('leaves an open that is not a launch to the caller', () => {
				window.history.replaceState(null, '', '/wiki/home?rovoChatTriggerOpen=true');
				const openHost = jest.fn();

				expect(takeLinkOpenWithSurface(getRovoParams(), undefined, openHost)).toEqual({
					open: undefined,
				});
				expect(openHost).not.toHaveBeenCalled();
			});
		});

		it('records an unknown surface that Chat ignored', () => {
			enableHelper();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=fullscreen',
			);

			expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({ open: true });
			takeLinkHydration(getRovoParams(), true);

			expect(outcomes).toEqual([
				expect.objectContaining({
					requestedSurface: 'default',
					appliedOpen: true,
					appliedSurface: 'default',
					fallbackReason: 'unknownValue',
				}),
			]);
		});

		it('records why the draft was dropped ahead of a surface fallback', () => {
			enableHelper();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Hi&rovoChatSurface=mini-modal',
			);

			takeLinkOpenWithSurface(getRovoParams(), 'unsupported');
			cancelLinkLaunch('navigatedAway');

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedSurface: 'sidebar', fallbackReason: 'navigatedAway' }),
			]);
		});

		describe('held for the mini-modal', () => {
			const HELD_LINK =
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=mini-modal';

			it('records the open when a later call takes it', () => {
				enableHelper();
				window.history.replaceState(null, '', HELD_LINK);

				expect(takeLinkOpenWithSurface(getRovoParams(), 'hold')).toEqual({
					open: false,
					held: true,
				});
				takeLinkHydration(getRovoParams(), true);
				expect(outcomes).toEqual([]);

				expect(takeLinkOpenWithSurface(getRovoParams())).toEqual({
					open: true,
					surface: 'mini-modal',
				});
				expect(outcomes).toEqual([
					expect.objectContaining({
						appliedOpen: true,
						appliedSurface: 'mini-modal',
						fallbackReason: 'none',
					}),
				]);
			});

			it('records the sidebar fallback when the wait runs out', () => {
				enableHelper();
				window.history.replaceState(null, '', HELD_LINK);

				expect(takeLinkOpenWithSurface(getRovoParams(), 'hold')).toEqual({
					open: false,
					held: true,
				});
				takeLinkHydration(getRovoParams(), true);
				expect(outcomes).toEqual([]);

				expect(takeLinkOpenWithSurface(getRovoParams(), 'unsupported')).toEqual({
					open: true,
					surface: 'sidebar',
				});
				expect(outcomes).toEqual([
					expect.objectContaining({
						requestedSurface: 'mini-modal',
						appliedOpen: true,
						appliedSurface: 'sidebar',
						fallbackReason: 'surfaceUnavailable',
					}),
				]);
			});

			it('keeps the skill timeout when the held mini-modal falls back to the sidebar', () => {
				enableHelper();
				window.history.replaceState(
					null,
					'',
					HELD_LINK + '&rovoChatPrompt=Hi&rovoChatSkill=test-skill',
				);
				takeLinkOpenWithSurface(getRovoParams(), 'hold');
				const hydration = takeLinkHydration(getRovoParams(), true);
				const signal = beginLinkDraft(CONVERSATION_ID, hydration?.skill);
				expect(claimLinkDraft(signal, CONVERSATION_ID)).toBe(true);
				finishLinkDraft(signal, true, false, 'skill-timeout');
				expect(outcomes).toEqual([]);

				takeLinkOpenWithSurface(getRovoParams(), 'unsupported');

				expect(outcomes).toEqual([
					expect.objectContaining({
						appliedDraft: true,
						requestedSurface: 'mini-modal',
						appliedSurface: 'sidebar',
						fallbackReason: 'skill-timeout',
					}),
				]);
			});

			it('has no open left once the launch is cancelled', () => {
				enableHelper();
				window.history.replaceState(null, '', HELD_LINK);
				takeLinkOpenWithSurface(getRovoParams(), 'hold');

				cancelLinkLaunch('navigatedAway');

				expect(takeLinkOpenWithSurface(getRovoParams()).open).toBeFalsy();
				expect(outcomes).toEqual([
					expect.objectContaining({
						appliedOpen: false,
						appliedSurface: 'default',
						fallbackReason: 'navigatedAway',
					}),
				]);
			});

			describe('with a draft inserted while the open is held', () => {
				beforeEach(() => {
					enableHelper();
					window.history.replaceState(null, '', `${HELD_LINK}&rovoChatPrompt=Hi`);
					takeLinkOpenWithSurface(getRovoParams(), 'hold');
					takeLinkHydration(getRovoParams(), true);
					const signal = beginLinkDraft(CONVERSATION_ID);
					jest.advanceTimersByTime(400);
					insertDraft(signal);
					jest.advanceTimersByTime(1000);
				});

				it('records the draft and the open once the open is taken', () => {
					expect(outcomes).toEqual([]);

					takeLinkOpenWithSurface(getRovoParams());

					expect(outcomes).toEqual([
						expect.objectContaining({
							appliedDraft: true,
							appliedOpen: true,
							appliedSurface: 'mini-modal',
							fallbackReason: 'none',
							timeToOpenMs: 400,
						}),
					]);
				});

				it('records the draft without an open when the launch is cancelled', () => {
					cancelLinkLaunch('navigatedAway');

					expect(outcomes).toEqual([
						expect.objectContaining({
							appliedDraft: true,
							appliedOpen: false,
							appliedSurface: 'default',
							fallbackReason: 'navigatedAway',
							timeToOpenMs: 400,
						}),
					]);
				});
			});

			it('records a draft that failed while the open was held once the open is taken', () => {
				enableHelper();
				window.history.replaceState(null, '', `${HELD_LINK}&rovoChatPrompt=Hi`);
				takeLinkOpenWithSurface(getRovoParams(), 'hold');
				takeLinkHydration(getRovoParams(), true);
				insertDraft(beginLinkDraft(CONVERSATION_ID), false);
				expect(outcomes).toEqual([]);

				takeLinkOpenWithSurface(getRovoParams());

				expect(outcomes).toEqual([
					expect.objectContaining({
						appliedDraft: false,
						appliedOpen: true,
						fallbackReason: 'prefillFailed',
					}),
				]);
			});

			it('does not hold a link that asks for the sidebar', () => {
				enableHelper();
				window.history.replaceState(null, '', HELD_LINK.replace('mini-modal', 'sidebar'));

				expect(takeLinkOpenWithSurface(getRovoParams(), 'hold')).toEqual({
					open: true,
					surface: 'sidebar',
				});
			});
		});

		it('records the default surface while the new link options are off', () => {
			enableLinkHandling();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=mini-modal',
			);

			expect(takeLinkOpenWithSurface(getRovoParams()).surface).toBeUndefined();
			takeLinkHydration(getRovoParams(), true);

			expect(outcomes).toEqual([
				expect.objectContaining({
					requestedSurface: 'mini-modal',
					appliedOpen: true,
					appliedSurface: 'default',
				}),
			]);
		});

		it.each(['none', 'skill-unavailable'] as const)(
			'waits for browser-only completion without counting a draft (%s)',
			(reason) => {
				enableLinkHandling();
				passGate('rovo_chat_campaign_new_params');
				window.history.replaceState(null, '', '/chat?rovoChatPathway=chat&rovoChatSkill=%3Abrowse');
				const hydration = takeLinkHydration(getRovoParams(), true);
				expect(hydration?.skill).toBe(':browse');
				const signal = beginLinkDraft(CONVERSATION_ID, hydration?.skill);
				expect(claimLinkDraft(signal, CONVERSATION_ID)).toBe(true);
				expect(outcomes).toEqual([]);
				finishLinkDraft(signal, false, false, reason);
				expect(outcomes).toEqual([
					expect.objectContaining({
						requestedDraft: false,
						appliedDraft: false,
						fallbackReason: reason,
					}),
				]);
			},
		);

		it('reports a missing skill without claiming that an empty draft was applied', () => {
			enableLinkHandling();
			passGate('rovo_chat_campaign_new_params');
			window.history.replaceState(null, '', '/chat?rovoChatPathway=chat&rovoChatSkill=missing');
			const hydration = takeLinkHydration(getRovoParams(), true);
			const signal = beginLinkDraft(CONVERSATION_ID, hydration?.skill);
			expect(claimLinkDraft(signal, CONVERSATION_ID)).toBe(true);
			finishLinkDraft(signal, false, false, 'skill-unavailable');
			expect(outcomes).toEqual([
				expect.objectContaining({
					requestedDraft: true,
					appliedDraft: false,
					fallbackReason: 'skill-unavailable',
				}),
			]);
		});

		it('records one outcome per handled launch, with both join keys', () => {
			enableLinkHandling();
			// The link path never reads the new params gate, which is off unless a test forces it.
			expect(featureFlags.fg('rovo_chat_campaign_new_params')).toBeFalsy();
			window.history.replaceState(
				null,
				'',
				`/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Plan+my+week&atlOrigin=${ATL_ORIGIN}&rovoChatCampaign=rovo-email.2026_12`,
			);
			jest.advanceTimersByTime(250);

			handleLink();
			// A remount reads the same address again.
			handleLink();

			expect(outcomes).toEqual([
				{
					entry: 'link',
					requestedDraft: true,
					requestedOpen: true,
					requestedSurface: 'default',
					appliedDraft: true,
					reviewBannerHidden: false,
					appliedOpen: true,
					appliedSurface: 'default',
					fallbackReason: 'none',
					timeToOpenMs: 0,
					legacyHandling: false,
					originId: ORIGIN_ID,
					campaignId: 'rovo-email.2026_12',
				},
			]);
			// The campaign ID stays where it was, as before. Nothing else reads it.
			expect(new URLSearchParams(window.location.search).get('rovoChatCampaign')).toBe(
				'rovo-email.2026_12',
			);
		});

		it('records the time from reading the link to the draft being in the composer', () => {
			enableLinkHandling();
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');

			const hydration = takeLinkHydration(getRovoParams(), true);
			expect(hydration?.prompt).toBe('Hi');
			const signal = beginLinkDraft(CONVERSATION_ID);
			jest.advanceTimersByTime(1200);
			expect(outcomes).toEqual([]);
			insertDraft(signal);

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedDraft: true, appliedOpen: false, timeToOpenMs: 1200 }),
			]);
			expect(outcomes[0]).not.toHaveProperty('originId');
			expect(outcomes[0]).not.toHaveProperty('campaignId');
		});

		it('records a promptless link once both of its actions are taken', () => {
			enableLinkHandling();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatPathway=chat&rovoChatTriggerOpen=true',
			);

			expect(takeLinkOpen(getRovoParams())).toBe(true);
			expect(outcomes).toEqual([]);
			takeLinkHydration(getRovoParams(), true);

			expect(outcomes).toEqual([
				expect.objectContaining({
					requestedDraft: false,
					appliedDraft: false,
					appliedOpen: true,
					fallbackReason: 'none',
				}),
			]);
		});

		it.each([
			['no Chat params', '/wiki/home?atlOrigin=abc&rovoChatCampaign=pilot'],
			['another pathway', '/wiki/home?rovoChatPathway=library&rovoChatPrompt=Hi'],
			[
				'a linked conversation without a prompt',
				'/wiki/home?rovoChatPathway=chat&rovoChatConversationId=c1&rovoChatTriggerOpen=true',
			],
		])('records nothing for a link Chat does not handle: %s', (_, url) => {
			window.history.replaceState(null, '', url);

			handleLink();
			jest.runAllTimers();

			expectNothingRecorded(outcomes);
		});

		it('records nothing when Chat skips conversation selection and never takes the link', () => {
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');

			expect(takeLinkHydration(getRovoParams(), false)).toBeUndefined();
			jest.runAllTimers();

			expectNothingRecorded(outcomes);
		});

		it('records invalid for a campaign ID outside the allowed shape, and the draft still arrives', () => {
			enableLinkHandling();
			const url =
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Plan+my+week&rovoChatCampaign=spring%20sale';
			window.history.replaceState(null, '', url);

			expect(takeLinkOpen(getRovoParams())).toBe(true);
			expect(takeLinkHydration(getRovoParams(), true)).toMatchObject({
				pathway: 'chat',
				prompt: 'Plan my week',
			});
			insertDraft(beginLinkDraft(CONVERSATION_ID));

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedDraft: true, campaignId: 'invalid' }),
			]);
		});

		it('records the launch with the same draft and cleanup with and without a campaign ID', () => {
			enableLinkHandling();
			const base = '/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Hi';
			const results = ['', '&rovoChatCampaign=pilot', '&rovoChatCampaign=%3Cb%3E'].map(
				(campaign) => {
					window.history.replaceState(null, '', '/wiki/home');
					releaseLinkInputAfterCleanup();
					window.history.replaceState(null, '', base + campaign);
					const open = takeLinkOpen(getRovoParams());
					const hydration = takeLinkHydration(getRovoParams(), true);
					const signal = beginLinkDraft(CONVERSATION_ID);
					return {
						open,
						hydration,
						claimed: insertDraft(signal),
						search: window.location.search.replace(campaign, ''),
					};
				},
			);

			expect(results[1]).toEqual(results[0]);
			expect(results[2]).toEqual(results[0]);
			expect(outcomes.map(({ campaignId }) => campaignId)).toEqual([undefined, 'pilot', 'invalid']);
		});

		it.each([
			[
				'expired',
				() => {
					jest.advanceTimersByTime(30_000);
				},
			],
			['userEdited', () => cancelPendingLinkDraft(CONVERSATION_ID)],
			['chatClosed', () => cancelLinkLaunch('chatClosed')],
			[
				'pageHidden',
				() => {
					window.dispatchEvent(new Event('pagehide'));
				},
			],
			[
				'navigatedAway',
				() => {
					window.history.replaceState(null, '', '/wiki/spaces');
				},
			],
		])('records a prefill that fails with %s', (fallbackReason, fail) => {
			enableLinkHandling();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Hi&rovoChatCampaign=pilot',
			);
			takeLinkOpen(getRovoParams());
			takeLinkHydration(getRovoParams(), true);
			const signal = beginLinkDraft(CONVERSATION_ID);

			fail();

			expect(claimLinkDraft(signal, CONVERSATION_ID)).toBe(false);
			expect(outcomes).toEqual([
				expect.objectContaining({
					requestedDraft: true,
					appliedDraft: false,
					appliedOpen: true,
					fallbackReason,
					campaignId: 'pilot',
				}),
			]);
		});

		it('records a draft the editor could not insert as prefillFailed', () => {
			enableLinkHandling();
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');
			takeLinkHydration(getRovoParams(), true);

			expect(insertDraft(beginLinkDraft(CONVERSATION_ID), false)).toBe(true);

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedDraft: false, fallbackReason: 'prefillFailed' }),
			]);
		});

		it.each([
			{
				name: 'records a draft the composer showed without its review banner',
				inserted: true,
				reviewBannerHidden: true,
				expected: true,
			},
			{
				name: 'records the banner as shown when the composer reports no decision',
				inserted: true,
				reviewBannerHidden: undefined,
				expected: false,
			},
			{
				name: 'never records a hidden banner for a draft the editor could not insert',
				inserted: false,
				reviewBannerHidden: true,
				expected: false,
			},
		])('$name', ({ inserted, reviewBannerHidden, expected }) => {
			enableLinkHandling();
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');
			takeLinkHydration(getRovoParams(), true);

			insertDraft(beginLinkDraft(CONVERSATION_ID), inserted, reviewBannerHidden);

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedDraft: inserted, reviewBannerHidden: expected }),
			]);
		});

		it('records a claimed draft the editor never reports as expired', () => {
			enableLinkHandling();
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');
			takeLinkHydration(getRovoParams(), true);

			expect(claimLinkDraft(beginLinkDraft(CONVERSATION_ID), CONVERSATION_ID)).toBe(true);
			jest.advanceTimersByTime(30_000);

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedDraft: false, fallbackReason: 'expired' }),
			]);
		});

		it('records an inserted draft even when no opener took the open request', () => {
			enableLinkHandling();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Hi',
			);
			takeLinkHydration(getRovoParams(), true);
			insertDraft(beginLinkDraft(CONVERSATION_ID));

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedDraft: true, appliedOpen: false, fallbackReason: 'none' }),
			]);
		});

		it('stops the open time when Chat opens, not when the draft expires', () => {
			enableLinkHandling();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Hi',
			);
			takeLinkHydration(getRovoParams(), true);
			jest.advanceTimersByTime(300);
			takeLinkOpen(getRovoParams());
			beginLinkDraft(CONVERSATION_ID);
			jest.advanceTimersByTime(30_000);

			expect(outcomes).toEqual([
				expect.objectContaining({
					appliedOpen: true,
					fallbackReason: 'expired',
					timeToOpenMs: 300,
				}),
			]);
		});

		it('records no open time for a launch Chat never opened', () => {
			enableLinkHandling();
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');
			takeLinkHydration(getRovoParams(), true);
			beginLinkDraft(CONVERSATION_ID);
			jest.advanceTimersByTime(30_000);

			expect(outcomes).toEqual([expect.objectContaining({ fallbackReason: 'expired' })]);
			expect(outcomes[0]).not.toHaveProperty('timeToOpenMs');
		});

		it('settles a link whose prompt Chat drops as a launch without a draft', () => {
			enableLinkHandling();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=undefined',
			);

			takeLinkOpen(getRovoParams());
			takeLinkHydration(getRovoParams(), true);

			expect(outcomes).toEqual([
				expect.objectContaining({
					requestedDraft: false,
					appliedOpen: true,
					fallbackReason: 'none',
				}),
			]);
		});

		it('records a pending draft dropped for another conversation as conversationChanged', () => {
			enableLinkHandling();
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');
			takeLinkHydration(getRovoParams(), true);
			beginLinkDraft(CONVERSATION_ID);

			// What Chat does when the user picks another agent or starts a new chat.
			cancelPendingLinkDraft(undefined, 'conversationChanged');

			expect(outcomes).toEqual([
				expect.objectContaining({ appliedDraft: false, fallbackReason: 'conversationChanged' }),
			]);
		});

		it('records a repeated campaign ID as invalid', () => {
			enableLinkHandling();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatCampaign=a&rovoChatCampaign=b',
			);

			handleLink();

			expect(outcomes).toEqual([expect.objectContaining({ campaignId: 'invalid' })]);
		});

		it('records a link replaced by a later one as superseded, then the later one', () => {
			enableLinkHandling();
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=First');
			takeLinkHydration(getRovoParams(), true);
			beginLinkDraft(CONVERSATION_ID);

			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Second',
			);
			takeLinkHydration(getRovoParams(), true);
			insertDraft(beginLinkDraft(CONVERSATION_ID));

			expect(outcomes.map(({ fallbackReason }) => fallbackReason)).toEqual(['superseded', 'none']);
		});
	});

	describe('from the draft helper', () => {
		it('records one helper outcome when Chat takes the launch in place, and does not navigate', () => {
			enableHelper();
			chatTakesHelperLaunches();

			expect(
				openChatLinkDraft({
					url: `/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week&rovoChatSurface=mini-modal&atlOrigin=${ATL_ORIGIN}&rovoChatCampaign=ipm-q4`,
				}),
			).toBe('opened');
			jest.advanceTimersByTime(40);
			// LinkDraftDelivery runs the hydration a link goes through.
			takeLinkHydration(getRovoParams(), true);
			insertDraft(beginLinkDraft(CONVERSATION_ID));

			expect(navigateToUrlMock).not.toHaveBeenCalled();
			expect(outcomes).toEqual([
				{
					entry: 'helper',
					requestedDraft: true,
					requestedOpen: true,
					requestedSurface: 'mini-modal',
					appliedDraft: true,
					reviewBannerHidden: false,
					appliedOpen: true,
					appliedSurface: 'mini-modal',
					fallbackReason: 'none',
					timeToOpenMs: 40,
					legacyHandling: false,
					originId: ORIGIN_ID,
					campaignId: 'ipm-q4',
				},
			]);
		});

		it('records a button launch that only opens the skill browser as a direct link does', () => {
			enableHelper();
			chatTakesHelperLaunches();

			expect(
				openChatLinkDraft(
					{ url: '/wiki/home?rovoChatPathway=chat&rovoChatSkill=:browse' },
					{ loadLink: false },
				),
			).toBe('opened');
			const hydration = takeLinkHydration(getRovoParams(), true);
			expect(hydration).toMatchObject({ prompt: '', skill: ':browse' });
			const signal = beginLinkDraft(CONVERSATION_ID, hydration?.skill);
			expect(claimLinkDraft(signal, CONVERSATION_ID)).toBe(true);
			// It waits for the skill browser, as a direct link does.
			expect(outcomes).toEqual([]);
			finishLinkDraft(signal, false, false, 'none');

			expect(outcomes).toEqual([
				expect.objectContaining({
					entry: 'helper',
					requestedDraft: false,
					appliedDraft: false,
					fallbackReason: 'none',
				}),
			]);
		});

		it('takes both join keys from a typed call, which has no URL', () => {
			enableHelper();
			chatTakesHelperLaunches();

			openChatLinkDraft({ prompt: 'Plan my week', campaign: 'ipm-q4', atlOrigin: ATL_ORIGIN });
			takeLinkHydration(getRovoParams(), true);
			insertDraft(beginLinkDraft(CONVERSATION_ID));

			expect(outcomes).toEqual([
				expect.objectContaining({ entry: 'helper', originId: ORIGIN_ID, campaignId: 'ipm-q4' }),
			]);
		});

		it('records a repeated campaign ID in a button URL as invalid', () => {
			enableHelper();
			chatTakesHelperLaunches();

			openChatLinkDraft({
				url: '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi&rovoChatCampaign=a&rovoChatCampaign=b',
			});
			takeLinkHydration(getRovoParams(), true);
			insertDraft(beginLinkDraft(CONVERSATION_ID));

			expect(outcomes).toEqual([expect.objectContaining({ campaignId: 'invalid' })]);
		});

		it('records the dropped draft when the new chat already has unsent text', () => {
			enableHelper();
			chatTakesHelperLaunches({ isChatAvailable: true, hasUnsentContent: true });

			expect(openChatLinkDraft({ prompt: 'Plan my week', campaign: 'ipm-q4' })).toBe('opened');

			expect(takeLinkHydration(getRovoParams(), true)).toBeUndefined();
			expect(outcomes).toEqual([
				expect.objectContaining({
					entry: 'helper',
					appliedDraft: false,
					appliedOpen: true,
					fallbackReason: 'unsentContent',
					campaignId: 'ipm-q4',
				}),
			]);
		});

		it('records an expired helper launch once', () => {
			enableHelper();
			chatTakesHelperLaunches();

			openChatLinkDraft({ prompt: 'Plan my week' });
			jest.advanceTimersByTime(30_000);
			cancelLinkLaunch();

			expect(outcomes).toEqual([
				expect.objectContaining({
					entry: 'helper',
					appliedDraft: false,
					fallbackReason: 'expired',
				}),
			]);
		});

		it('records one outcome for a launch that falls back to navigation, from the page that loads it', () => {
			enableHelper();
			const input: ChatLinkDraftInput = {
				url: `/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week&atlOrigin=${ATL_ORIGIN}&rovoChatCampaign=ipm-q4`,
			};
			// A Chat that cannot deliver the draft leaves it to the helper.
			chatTakesHelperLaunches({ isChatAvailable: false, hasUnsentContent: false });

			expect(openChatLinkDraft(input)).toBe('navigated');
			expect(outcomes).toEqual([]);

			// The page loads the link and Chat handles it like any other.
			const loaded = new URL(navigateToUrlMock.mock.calls[0][0]);
			window.history.replaceState(null, '', loaded.pathname + loaded.search + loaded.hash);
			handleLink();

			expect(outcomes).toEqual([
				expect.objectContaining({
					entry: 'link',
					appliedDraft: true,
					appliedOpen: true,
					originId: ORIGIN_ID,
					campaignId: 'ipm-q4',
				}),
			]);
		});

		it('carries an invalid campaign ID through navigation as invalid', () => {
			enableHelper();

			expect(openChatLinkDraft({ prompt: 'Plan my week', campaign: 'not valid!' })).toBe(
				'navigated',
			);
			const loaded = new URL(navigateToUrlMock.mock.calls[0][0]);
			expect(loaded.searchParams.get('rovoChatCampaign')).toBe('invalid');
			window.history.replaceState(null, '', loaded.pathname + loaded.search + loaded.hash);
			handleLink();

			expect(outcomes).toEqual([expect.objectContaining({ campaignId: 'invalid' })]);
		});

		it('records nothing for a launch nothing handles', () => {
			passGate('rovo_chat_campaign_new_params');
			passGate('rovo_chat_url_param_fixes');
			window.history.replaceState(null, '', '/wiki/home?rovoChatSpaceId=space-1');

			expect(openChatLinkDraft({ prompt: 'Plan my week' })).toBe('blocked');
			expect(openChatLinkDraft({ url: '/wiki/home?rovoChatPrompt=No+pathway' })).toBe('rejected');
			jest.runAllTimers();

			expectNothingRecorded(outcomes);
		});
	});

	describe('rollout and rollback', () => {
		it('does not count a skill-only draft as applied during rollback', () => {
			passGate('rovo_chat_campaign_attribution');
			passGate('rovo_chat_campaign_new_params');
			failGate('rovo_chat_url_param_fixes');
			const params = { pathway: 'chat' as const, triggerOpen: true, skill: 'demo' };
			reportLegacyLinkLaunch(params, readLinkLaunchAttribution(params));
			expect(outcomes).toEqual([
				expect.objectContaining({ requestedDraft: false, appliedDraft: false }),
			]);
		});

		it('records a link once with the URL cleanup gate off, as legacy handling', () => {
			passGate('rovo_chat_campaign_attribution');
			// Hydration reports a link this way only when it has read the URL cleanup gate as off.
			expect(featureFlags.fg('rovo_chat_url_param_fixes')).toBeFalsy();
			window.history.replaceState(
				null,
				'',
				`/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatPrompt=Hi&atlOrigin=${ATL_ORIGIN}&rovoChatCampaign=pilot`,
			);

			reportLegacyLinkLaunch(getRovoParams(), readLinkLaunchAttribution(getRovoParams()));
			// That handling removes the prompt and can leave the open trigger for a remount to see.
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatCampaign=pilot',
			);
			reportLegacyLinkLaunch(getRovoParams(), readLinkLaunchAttribution(getRovoParams()));

			expect(outcomes).toEqual([
				{
					entry: 'link',
					requestedDraft: true,
					requestedOpen: true,
					requestedSurface: 'default',
					appliedDraft: true,
					reviewBannerHidden: false,
					appliedOpen: true,
					appliedSurface: 'default',
					fallbackReason: 'none',
					timeToOpenMs: 0,
					legacyHandling: true,
					originId: ORIGIN_ID,
					campaignId: 'pilot',
				},
			]);
		});

		it('records a later promptless link from another campaign on the same route with legacy handling', () => {
			passGate('rovo_chat_campaign_attribution');
			expect(featureFlags.fg('rovo_chat_url_param_fixes')).toBeFalsy();
			const link = '/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatCampaign=';

			for (const campaign of ['a', 'b']) {
				window.history.replaceState(null, '', link + campaign);
				reportLegacyLinkLaunch(getRovoParams(), readLinkLaunchAttribution(getRovoParams()));
			}

			expect(outcomes.map(({ campaignId }) => campaignId)).toEqual(['a', 'b']);
		});

		it('records the same promptless link again after hydration has read an address without it', () => {
			passGate('rovo_chat_campaign_attribution');
			expect(featureFlags.fg('rovo_chat_url_param_fixes')).toBeFalsy();
			const link = '/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatCampaign=a';
			// What hydration does with the URL cleanup gate off, on a pass that applies a link.
			const hydrate = (): void => {
				const params = getRovoParams();
				reportLegacyLinkLaunch(params, readLinkLaunchAttribution(params));
			};

			window.history.replaceState(null, '', link);
			hydrate();
			// A remount on the same link is the launch already recorded.
			hydrate();
			// The user leaves for an ordinary page, then opens the link again.
			window.history.replaceState(null, '', '/wiki/home');
			// A pass with no link only reads the address.
			readLinkLaunchAttribution(getRovoParams());
			window.history.replaceState(null, '', link);
			hydrate();

			expect(outcomes.map(({ campaignId }) => campaignId)).toEqual(['a', 'a']);
		});

		it('records nothing with the attribution gate off, and the launch still works', () => {
			passGate('rovo_chat_url_param_fixes');
			failGate('rovo_chat_campaign_attribution');
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');

			expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('Hi');
			expect(insertDraft(beginLinkDraft(CONVERSATION_ID))).toBe(true);

			expect(outcomes).toEqual([]);
		});

		it('keeps the draft usable when recording the outcome fails', () => {
			enableLinkHandling();
			unsubscribe();
			unsubscribe = subscribeToLinkLaunchOutcomes(() => {
				throw new Error('analytics is down');
			});
			window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi');

			expect(takeLinkHydration(getRovoParams(), true)?.prompt).toBe('Hi');
			expect(insertDraft(beginLinkDraft(CONVERSATION_ID))).toBe(true);
		});
	});

	describe('delivery', () => {
		it('holds outcomes settled before any Chat subscribed and sends each to one subscriber', () => {
			enableLinkHandling();
			unsubscribe();
			window.history.replaceState(
				null,
				'',
				'/wiki/home?rovoChatPathway=chat&rovoChatTriggerOpen=true',
			);
			handleLink();

			const first: LinkLaunchOutcome[] = [];
			const second: LinkLaunchOutcome[] = [];
			const unsubscribeFirst = subscribeToLinkLaunchOutcomes((outcome) => first.push(outcome));
			const unsubscribeSecond = subscribeToLinkLaunchOutcomes((outcome) => second.push(outcome));
			reportLegacyLinkLaunch({ pathway: 'chat', prompt: 'Later' }, {});

			expect(first).toHaveLength(2);
			expect(second).toHaveLength(0);
			unsubscribeFirst();
			unsubscribeSecond();
			unsubscribe = subscribeToLinkLaunchOutcomes((outcome) => outcomes.push(outcome));
		});

		it('carries only the event attributes, whatever else is on the record', () => {
			passGate('rovo_chat_campaign_attribution');
			const record: LinkLaunchRecord = {
				entry: 'helper',
				requestedDraft: true,
				requestedOpen: true,
				requestedSurface: 'default',
				appliedOpen: true,
				appliedSurface: 'default',
				legacyHandling: false,
				startedAt: 0,
			};

			outcomeModule.reportLinkLaunchOutcome(
				{ ...record, ...{ prompt: 'free text' } },
				{ appliedDraft: true, fallbackReason: 'none' },
			);

			expect(outcomes).toHaveLength(1);
			expect(outcomes[0]).not.toHaveProperty('prompt');
			expect(outcomes[0]).not.toHaveProperty('startedAt');
		});

		it('holds a send recorded before any Chat subscribed, with only the event attributes', () => {
			passGate('rovo_chat_campaign_attribution');
			unsubscribe();

			outcomeModule.reportLinkSendOutcome({
				surface: 'mini-modal',
				atlOrigin: ATL_ORIGIN,
				campaignId: 'ipm-q4',
				...{ prompt: 'free text', skill: 'get-data-insights' },
			});
			expect(outcomeModule.getQueuedOutcomeCount()).toBe(1);
			unsubscribe = subscribeToLinkLaunchOutcomes((outcome) => outcomes.push(outcome));

			expect(outcomes).toStrictEqual([
				{
					entry: 'send',
					requestedDraft: false,
					requestedOpen: true,
					requestedSurface: 'mini-modal',
					appliedDraft: false,
					reviewBannerHidden: false,
					appliedOpen: true,
					appliedSurface: 'mini-modal',
					fallbackReason: 'none',
					legacyHandling: false,
					originId: ORIGIN_ID,
					campaignId: 'ipm-q4',
				},
			]);
		});
	});
});

// A gate keeps one value for a whole test, so the rollback is two tests in this order. Each checks
// the queue it starts with, so neither passes on its own without checking anything.
describe('outcomes queued before the attribution gate is turned off', () => {
	const RECORD: LinkLaunchRecord = {
		entry: 'helper',
		requestedDraft: true,
		requestedOpen: true,
		requestedSurface: 'default',
		appliedOpen: true,
		appliedSurface: 'default',
		legacyHandling: false,
		startedAt: 0,
	};
	const settle = (): void =>
		outcomeModule.reportLinkLaunchOutcome(RECORD, { appliedDraft: true, fallbackReason: 'none' });

	it('are held while no Chat has subscribed', () => {
		passGate('rovo_chat_campaign_attribution');
		// Empties the queue.
		subscribeToLinkLaunchOutcomes(() => {})();

		settle();

		expect(outcomeModule.getQueuedOutcomeCount()).toBe(1);
	});

	it('are dropped, not sent, when a Chat subscribes with the gate off', () => {
		failGate('rovo_chat_campaign_attribution');
		expect(outcomeModule.getQueuedOutcomeCount()).toBe(1);
		const delivered: LinkLaunchOutcome[] = [];

		subscribeToLinkLaunchOutcomes((outcome) => delivered.push(outcome))();

		expect(delivered).toEqual([]);
		expect(outcomeModule.getQueuedOutcomeCount()).toBe(0);
	});
});

describe('attribution values', () => {
	it.each([
		['rovo-email-2026-12', 'rovo-email-2026-12'],
		['A.b_C-9', 'A.b_C-9'],
		['a'.repeat(64), 'a'.repeat(64)],
		['a'.repeat(65), 'invalid'],
		['', 'invalid'],
		['two words', 'invalid'],
		[42, 'invalid'],
		[undefined, undefined],
	])('reads campaign ID %p as %p', (value, expected) => {
		expect(toCampaignId(value)).toBe(expected);
	});

	it.each([
		[ATL_ORIGIN, ORIGIN_ID],
		// Padded in part or in full, which the tracing library also reads.
		[`${ATL_ORIGIN}=`, ORIGIN_ID],
		[`${ATL_ORIGIN}==`, ORIGIN_ID],
		[null, undefined],
		['', undefined],
		['%%%', 'invalid'],
		// {"p":"rovo-chat-test"}: no ID.
		['eyJwIjoicm92by1jaGF0LXRlc3QifQ', 'invalid'],
		// {"i":"not an id!","p":"c"}
		['eyJpIjoibm90IGFuIGlkISIsInAiOiJjIn0', 'invalid'],
	])('reads origin %p as %p', (value, expected) => {
		expect(toOriginId(value)).toBe(expected);
	});
});

describe('join keys origin tracing removed before Chat read the launch', () => {
	const LINK = '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Hi&rovoChatCampaign=c1';
	let outcomes: LinkLaunchOutcome[];
	let unsubscribe: () => void;

	beforeEach(() => {
		jest.useFakeTimers();
		outcomes = [];
		unsubscribe = subscribeToLinkLaunchOutcomes((outcome) => outcomes.push(outcome));
	});

	afterEach(() => {
		cancelLinkLaunch();
		window.history.replaceState(null, '', '/wiki/home');
		releaseLinkInputAfterCleanup();
		unsubscribe();
		performance.getEntriesByType = originalGetEntriesByType;
		jest.useRealTimers();
	});

	it('reads them from the page-load address for the launch the page was loaded with, timed from navigation start', () => {
		enableLinkHandling();
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		// Tracing has already removed the origin.
		window.history.replaceState(null, '', LINK);
		jest.advanceTimersByTime(500);

		handleLink();

		expect(outcomes).toEqual([
			expect.objectContaining({ originId: ORIGIN_ID, campaignId: 'c1', fallbackReason: 'none' }),
		]);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(outcomes[0].timeToOpenMs).toBeGreaterThanOrEqual(500);
	});

	it('keeps the new campaign without borrowing the page-load origin', () => {
		enableLinkHandling();
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		window.history.replaceState(null, '', LINK.replace('c1', 'c2'));

		handleLink();

		expect(outcomes).toEqual([expect.objectContaining({ campaignId: 'c2', appliedDraft: true })]);
		expect(outcomes[0]).not.toHaveProperty('originId');
	});

	it('uses an explicit origin on the new campaign', () => {
		enableLinkHandling();
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		const origin = btoa(JSON.stringify({ i: 'second' }));
		window.history.replaceState(null, '', `${LINK.replace('c1', 'c2')}&atlOrigin=${origin}`);

		handleLink();

		expect(outcomes).toEqual([expect.objectContaining({ campaignId: 'c2', originId: 'second' })]);
	});

	it('keeps the page-load origin when the host adds a campaign before capture', () => {
		enableLinkHandling();
		const untaggedLink = LINK.replace('&rovoChatCampaign=c1', '');
		loadPageWith(`http://localhost${untaggedLink}&atlOrigin=${ATL_ORIGIN}`);
		window.history.replaceState(null, '', LINK);

		handleLink();

		expect(outcomes).toEqual([expect.objectContaining({ campaignId: 'c1', originId: ORIGIN_ID })]);
	});

	it('keeps the page-load origin when the host removes the campaign', () => {
		enableLinkHandling();
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		window.history.replaceState(null, '', LINK.replace('&rovoChatCampaign=c1', ''));

		handleLink();

		expect(outcomes).toEqual([expect.objectContaining({ originId: ORIGIN_ID })]);
		expect(outcomes[0]).not.toHaveProperty('campaignId');
	});

	it('also withholds the previous origin after a campaign change for legacy handling', () => {
		passGate('rovo_chat_campaign_attribution');
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		window.history.replaceState(null, '', LINK.replace('c1', 'c2'));
		const params = getRovoParams();

		reportLegacyLinkLaunch(params, readLinkLaunchAttribution(params));

		expect(outcomes).toEqual([expect.objectContaining({ legacyHandling: true, campaignId: 'c2' })]);
		expect(outcomes[0]).not.toHaveProperty('originId');
	});

	it('gives a later visit to the same link in the app neither the origin nor the page-load start', () => {
		enableLinkHandling();
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		window.history.replaceState(null, '', LINK);
		handleLink();
		// The page's router opens the same link again after Chat cleaned up the address.
		jest.advanceTimersByTime(60_000);
		window.history.replaceState(null, '', LINK);
		jest.advanceTimersByTime(200);

		handleLink();

		expect(outcomes).toHaveLength(2);
		expect(outcomes[0]).toEqual(expect.objectContaining({ originId: ORIGIN_ID, campaignId: 'c1' }));
		// The campaign ID is still in the address; the origin was only in the page-load address.
		expect(outcomes[1]).toEqual(expect.objectContaining({ campaignId: 'c1' }));
		expect(outcomes[1]).not.toHaveProperty('originId');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(outcomes[1].timeToOpenMs).toBeLessThan(60_000);
	});

	it('gives a later launch on the page none of them', () => {
		enableLinkHandling();
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		window.history.replaceState(null, '', '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Later');

		handleLink();

		expect(outcomes).toHaveLength(1);
		expect(outcomes[0]).not.toHaveProperty('originId');
		expect(outcomes[0]).not.toHaveProperty('campaignId');
	});

	it('gives a later launch that differs only in its surface none of them', () => {
		enableLinkHandling();
		loadPageWith(`http://localhost${LINK}&rovoChatSurface=mini-modal&atlOrigin=${ATL_ORIGIN}`);
		// Chat never took the page-load link. The app later opens the same link for the sidebar.
		window.history.replaceState(null, '', `${LINK}&rovoChatSurface=sidebar`);

		handleLink();

		expect(outcomes).toHaveLength(1);
		expect(outcomes[0]).not.toHaveProperty('originId');
	});

	it('reads them for the page-load launch after the host rewrote the path', () => {
		enableLinkHandling();
		loadPageWith(
			`http://localhost${LINK.replace('/wiki/home', '/wiki/home/')}&atlOrigin=${ATL_ORIGIN}`,
		);
		// The host's router dropped the trailing slash, and tracing removed the origin.
		window.history.replaceState(null, '', LINK);
		jest.advanceTimersByTime(500);

		handleLink();

		expect(outcomes).toEqual([expect.objectContaining({ originId: ORIGIN_ID, campaignId: 'c1' })]);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(outcomes[0].timeToOpenMs).toBeGreaterThanOrEqual(500);
	});

	it('reads them for legacy handling before hydration rewrites the address', () => {
		passGate('rovo_chat_campaign_attribution');
		expect(featureFlags.fg('rovo_chat_url_param_fixes')).toBeFalsy();
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		window.history.replaceState(null, '', LINK);
		const params = getRovoParams();

		const attribution = readLinkLaunchAttribution(params);
		window.history.replaceState(null, '', '/wiki/home');
		reportLegacyLinkLaunch(params, attribution);

		expect(outcomes).toEqual([
			expect.objectContaining({ legacyHandling: true, originId: ORIGIN_ID, campaignId: 'c1' }),
		]);
	});
	it('gives a later legacy launch of the same link none of the page-load origin', () => {
		passGate('rovo_chat_campaign_attribution');
		loadPageWith(`http://localhost${LINK}&atlOrigin=${ATL_ORIGIN}`);
		const launch = (): void => {
			window.history.replaceState(null, '', LINK);
			const params = getRovoParams();
			// Hydration reads the keys on each pass before it records the launch.
			readLinkLaunchAttribution(params);
			const attribution = readLinkLaunchAttribution(params);
			window.history.replaceState(null, '', '/wiki/home?rovoChatCampaign=c1');
			reportLegacyLinkLaunch(params, attribution);
		};

		launch();
		launch();

		expect(outcomes).toHaveLength(2);
		expect(outcomes[0]).toEqual(expect.objectContaining({ originId: ORIGIN_ID }));
		expect(outcomes[1]).not.toHaveProperty('originId');
	});
});
