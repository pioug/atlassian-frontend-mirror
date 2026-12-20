import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { mocks } from '@atlaskit/link-test-helpers/smart-card/mocks/clients';
import type { CardStore } from '@atlaskit/linking-common/store';
import type { CardType } from '@atlaskit/linking-common/types';
import type { SmartLinkResponse } from '@atlaskit/linking-types/smart-link';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent } from '@atlassian/testing-library/testing-library/react';
import { within } from '@atlassian/testing-library/within';

import { closeEmbedModal } from '../../../../__tests__/__utils__/unit-helpers';
import { CardAction } from '../../../../constants';
import { PROVIDER_KEYS_WITH_THEMING } from '../../../../extractors/constants';
import * as UseSmartLinkCrossProductUrlWrapperExport from '../../../../state/hooks/use-smart-link-cross-product-url-wrapper';
import * as analytics from '../../../../utils/analytics/analytics';
import { type InternalCardActionOptions as CardActionOptions } from '../../../../view/Card/types';
import {
	mockBaseResponseWithErrorPreview,
	mockConfluenceResponse,
	mockJiraResponse,
	mockUnauthorisedResponse,
} from '../__mocks__/mocks';
import { type setup as hoverCardSetup, type SetUpParams } from './setup.test-utils';

const userEventOptionsWithAdvanceTimers = {
	advanceTimers: jest.advanceTimersByTime,
};

// The hover card can finish closing in a later task and microtask (top-layer popover),
// so flush pending timers and then microtasks before asserting it is gone.
export const flushHoverCardExit = async (): Promise<void> => {
	await act(async () => {
		jest.runOnlyPendingTimers();
		await Promise.resolve();
	});
};

export const mockUrl = 'https://some.url';

type TestConfig = {
	mockType?: 'store' | 'client';
	testIds: {
		erroredTestId?: string;
		secondaryChildTestId: string;
		unauthorizedTestId: string;
	};
};

const getUnresolvedParams = (status: CardType, details: SmartLinkResponse, mockType?: string) => {
	const url = ((details.data as JsonLd.Data.BaseData)!.url as string) ?? 'https://some.url';
	const mockFetch = jest.fn(() => Promise.resolve(details));
	return mockType === 'store'
		? {
				initialState: { [url]: { status, details, metadataStatus: 'pending' } } as CardStore,
				mockFetch,
			}
		: { mockFetch };
};

export const forbiddenViewTests = (
	setup: (params?: SetUpParams) => ReturnType<typeof hoverCardSetup>,
): void => {
	describe('when link response has forbidden status', () => {
		const hoverCardForbiddenViewTestId = 'hover-card-forbidden-view';
		const forbiddenStatus = 'forbidden';

		describe.each([
			['when link has not been resolved', 'client'],
			['when link has partial been resolved', 'store'],
		])('%s', (_: string, mockType: string) => {
			it.each([
				['request access', mocks.unresolved('REQUEST_ACCESS', 'not_found')],
				['request exists', mocks.unresolved('PENDING_REQUEST_EXISTS', 'not_found')],
				['request access denied', mocks.unresolved('DENIED_REQUEST_EXISTS', 'not_found')],
				['direct access', mocks.unresolved('DIRECT_ACCESS', 'not_found')],
				[
					'site access exists but not on the object',
					mocks.unresolved('ACCESS_EXISTS', 'restricted'),
				],
				[
					'site access forbidden, cannot request access',
					mocks.unresolved('FORBIDDEN', 'not_found'),
				],
			])('renders forbidden view for %s', async (_: string, details: SmartLinkResponse) => {
				const params = getUnresolvedParams(forbiddenStatus, details, mockType);
				await setup(params);

				act(() => jest.runAllTimers());

				expect(await screen.findByTestId(hoverCardForbiddenViewTestId)).toBeInTheDocument();
			});

			it('does not render forbidden view with no auth flow', async () => {
				const params = getUnresolvedParams(forbiddenStatus, mocks.forbidden, mockType);
				await setup(params);

				act(() => jest.runAllTimers());

				expect(screen.queryByTestId(hoverCardForbiddenViewTestId)).not.toBeInTheDocument();
			});
		});
	});
};

export const unauthorizedViewTests = (
	setup: (params?: SetUpParams) => ReturnType<typeof hoverCardSetup>,
): void => {
	describe('when link response has unauthorized status', () => {
		const hoverCardUnauthorisedViewTestId = 'hover-card-unauthorised-view';
		const unauthorizedStatus = 'unauthorized';
		const details = mocks.unauthorized('https://some.url') as SmartLinkResponse;

		describe.each([
			['when link has not been resolved', 'client'],
			['when link has partial been resolved', 'store'],
		])('%s', (_: string, mockType: string) => {
			it('renders unauthorized view', async () => {
				const params = getUnresolvedParams(unauthorizedStatus, details, mockType);
				await setup(params);

				act(() => jest.runAllTimers());

				expect(await screen.findByTestId(hoverCardUnauthorisedViewTestId)).toBeInTheDocument();
			});
		});

		it('renders the correct view of unauthorised hover card', async () => {
			await setup({
				mock: mockUnauthorisedResponse,
			});

			const hoverCard = await screen.findByTestId(hoverCardUnauthorisedViewTestId);

			for (const [testId, expectToBeInTheDocument] of [
				['hover-card-unauthorised-view-title', true],
				['smart-element-icon', true],
				['hover-card-unauthorised-view-content', true],
				['hover-card-unauthorised-view-button', true],
				['smart-action-edit-action', false],
				['action-group-more-button', false],
			] as [string, boolean][]) {
				if (expectToBeInTheDocument) {
					expect(within(hoverCard).getByTestId(testId)).toBeInTheDocument();
				} else {
					expect(within(hoverCard).queryByTestId(testId)).not.toBeInTheDocument();
				}
			}
		});

		it('should fire viewed event when hover card is opened', async () => {
			const { mockAnalyticsClient } = await setup({
				mock: mockUnauthorisedResponse,
				testId: 'hover-card-trigger-wrapper',
			});

			// wait for card to be resolved
			await screen.findByTestId(hoverCardUnauthorisedViewTestId);
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'viewed',
					actionSubject: 'hoverCard',
					attributes: expect.objectContaining({
						previewDisplay: 'card',
						previewInvokeMethod: 'mouse_hover',
						extensionKey: 'google-object-provider',
						status: 'unauthorized',
						definitionId: '440fdd47-25ac-4ac2-851f-1b7526365ade',
						destinationObjectType: 'file',
					}),
				}),
			);
		});

		it('should fire dismissed event when hover card is opened then closed', async () => {
			const { element, event, mockAnalyticsClient } = await setup({
				mock: mockUnauthorisedResponse,
				testId: 'hover-card-trigger-wrapper',
			});
			// wait for card to be resolved
			await screen.findByTestId(hoverCardUnauthorisedViewTestId);
			await event.unhover(element);
			act(() => {
				jest.runAllTimers();
			});
			await flushHoverCardExit();
			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'dismissed',
					actionSubject: 'hoverCard',
					attributes: expect.objectContaining({
						previewDisplay: 'card',
						previewInvokeMethod: 'mouse_hover',
						extensionKey: 'google-object-provider',
						hoverTime: 0,
						status: 'unauthorized',
						definitionId: '440fdd47-25ac-4ac2-851f-1b7526365ade',
						destinationObjectType: 'file',
					}),
				}),
			);
		});

		it('does not render auth tooltip when the auth flow is not present in the response', async () => {
			await setup({
				extraCardProps: { showHoverPreview: true },
				mock: {
					...mockUnauthorisedResponse,
					meta: {
						...mockUnauthorisedResponse.meta,
						auth: [],
					},
				},
			});
			expect(screen.queryByTestId('hover-card-unauthorised-view')).toBeNull();
		});
	});
};

export const runCommonHoverCardTests = (
	setup: (params?: SetUpParams) => ReturnType<typeof hoverCardSetup>,
	config: TestConfig,
): void => {
	describe('hover card trigger', () => {
		it('should show incompliant hover card trigger', async () => {
			await setup();
			await act(async () => {
				jest.runAllTimers();
			});

			expect(await screen.findByTestId('hover-card-trigger-wrapper')).toHaveAttribute(
				'role',
				'none',
			);
		});
	});

	it('should be accessible', async () => {
		const { container } = await setup();
		await act(async () => {
			jest.runAllTimers();
		});
		expect(await screen.findByTestId('hover-card')).toBeInTheDocument();

		jest.useRealTimers();
		await expect(container).toBeAccessible();
		jest.useFakeTimers();
	});

	it('should show tooltip on copy link button', async () => {
		const { event } = await setup();

		const content = await screen.findByTestId('smart-block-title-resolved-view');
		const copyButton = await screen.findByTestId('smart-action-copy-link-action');
		expect(screen.queryByRole('tooltip')).toBeNull();
		await event.hover(copyButton);
		const tooltip = await screen.findByRole('tooltip');

		expect(content).toBeTruthy();
		expect(tooltip).toHaveTextContent('Copy link');
	});

	describe('show-hide behaviour', () => {
		const {
			testIds: { secondaryChildTestId },
		} = config;

		it('renders hover card', async () => {
			await setup();
			act(() => {
				jest.runAllTimers();
			});
			expect(await screen.findByTestId('hover-card')).toBeInTheDocument();
		});

		it('should wait a default delay before showing', async () => {
			await setup({
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});

			act(() => {
				jest.advanceTimersByTime(499); // Delay not completed yet
			});
			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
			act(() => {
				jest.advanceTimersByTime(1); // Delay completed
			});

			expect(await screen.findByTestId('hover-card')).toBeInTheDocument();
		});

		it('should wait a custom delay before showing if provided', async () => {
			await setup({
				userEventOptions: userEventOptionsWithAdvanceTimers,
				extraCardProps: { hoverPreviewOptions: { fadeInDelay: 1000 } },
			});

			act(() => {
				jest.advanceTimersByTime(999); // Delay not completed yet
			});
			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
			act(() => {
				jest.advanceTimersByTime(1); // Delay completed
			});

			expect(await screen.findByTestId('hover-card')).toBeInTheDocument();
		});

		it('should wait a default delay before hiding', async () => {
			const { element, event } = await setup({
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});
			act(() => {
				jest.runAllTimers();
			});
			await event.unhover(element);
			act(() => {
				jest.advanceTimersByTime(299); // Delay not completed yet
			});

			expect(screen.queryByTestId('hover-card')).toBeInTheDocument();

			act(() => {
				jest.advanceTimersByTime(1); // Delay completed
			});
			await flushHoverCardExit();

			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
		});

		it('should stay shown if theres a mouseEnter before the delay elapses', async () => {
			const { element, event } = await setup({
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});

			act(() => {
				jest.runAllTimers();
			});
			await event.unhover(element);
			act(() => {
				jest.advanceTimersByTime(299); // Delay not completed yet
			});

			expect(screen.queryByTestId('hover-card')).toBeInTheDocument();

			await event.hover(element);
			act(() => {
				jest.advanceTimersByTime(1); // Delay completed
			});

			expect(screen.queryByTestId('hover-card')).toBeInTheDocument();
		});

		it('should stay hidden if there is a mouseLeave before the delay elapses', async () => {
			const { element, event } = await setup({
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});

			act(() => {
				jest.advanceTimersByTime(299); // Delay not completed yet
			});

			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
			await event.unhover(element);
			await act(async () => {
				jest.advanceTimersByTime(1); // Delay completed
			});

			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
		});

		it('should stay shown if mouse moves over the hover card', async () => {
			const { event } = await setup();

			const hoverCard = await screen.findByTestId('hover-card');
			await event.hover(hoverCard);

			expect(screen.queryByTestId('hover-card')).toBeInTheDocument();
		});

		it('should hide if mouse moves on the hover card and then leaves it', async () => {
			const { event } = await setup();

			const hoverCard = await screen.findByTestId('hover-card');
			await event.hover(hoverCard);

			await event.unhover(hoverCard);
			act(() => {
				jest.runAllTimers();
			});
			await flushHoverCardExit();

			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
		});

		it('should hide the card if a mouse sends multiple mouse over events but leaves the hover area before the delay elapses', async () => {
			const { element, event } = await setup({
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});

			act(() => {
				jest.advanceTimersByTime(100);
			});
			const titleAndIcon = await screen.findAllByTestId(secondaryChildTestId);
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await event.hover(titleAndIcon[0]);
			act(() => {
				jest.advanceTimersByTime(199);
			});

			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();

			await event.unhover(element);
			act(() => {
				jest.advanceTimersByTime(1);
			});

			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
		});

		it('should show the card in 500ms the card if a mouse sends multiple mouse over events over children', async () => {
			await setup({
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});

			act(() => {
				jest.advanceTimersByTime(300);
			});

			const titleAndIcon = await screen.findAllByTestId(secondaryChildTestId);

			// @ts-expect-error - TS2345 - Argument type is not assignable.
			fireEvent.mouseOver(titleAndIcon[0]);
			fireEvent(
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				titleAndIcon[0],
				new MouseEvent('mouseleave', {
					bubbles: false,
					cancelable: true,
				}),
			);

			act(() => {
				jest.advanceTimersByTime(100);
			});

			// @ts-expect-error - TS2345 - Argument type is not assignable.
			fireEvent.mouseOver(titleAndIcon[0]);
			fireEvent(
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				titleAndIcon[0],
				new MouseEvent('mouseleave', {
					bubbles: false,
					cancelable: true,
				}),
			);

			act(() => {
				jest.advanceTimersByTime(100);
			});

			expect(screen.queryByTestId('hover-card')).toBeInTheDocument();
		});

		it('should hide after pressing escape', async () => {
			const { event } = await setup();
			await act(async () => {
				await event.keyboard('{Escape}'); // This causes an act error
			});
			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
		});

		it('should close hover card when a user right clicks on child', async () => {
			const { element, event } = await setup();

			expect(await screen.findByTestId('hover-card')).toBeInTheDocument();
			await event.pointer({ keys: '[MouseRight>]', target: element });
			await flushHoverCardExit();

			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
		});
	});

	it('renders hover card redesign', async () => {
		await setup();
		const actionBlock = await screen.findByTestId('smart-block-action');
		expect(actionBlock).toBeInTheDocument();
	});

	describe('client-side actions', () => {
		it('should render smartlink actions', async () => {
			await setup();
			const downloadButton = await screen.findByTestId('smart-action-download-action');
			const previewButton = await screen.findByTestId('smart-action-preview-action');

			expect(downloadButton).toHaveTextContent('Download file');
			expect(previewButton).toHaveTextContent('Open preview');
		});

		it('should not render smartlinks actions if disabled', async () => {
			await setup();

			expect(screen.queryByTestId('smart-action-download-action')).not.toBeInTheDocument();
			expect(screen.queryByTestId('smart-action-preview-action')).not.toBeInTheDocument();
		});

		it('should not render client actions that are excluded', async () => {
			await setup({
				extraCardProps: {
					actionOptions: { hide: false, exclude: [CardAction.DownloadAction] },
				},
			});

			expect(screen.queryByTestId('smart-action-download-action')).not.toBeInTheDocument();
			expect(screen.queryByTestId('smart-action-preview-action')).toBeDefined();
		});

		it('should open preview modal after clicking preview button', async () => {
			const { event } = await setup();
			act(() => jest.runAllTimers());

			const previewButton = await screen.findByTestId('smart-action-preview-action');
			await event.click(previewButton);

			act(() => jest.runAllTimers());

			const previewModal =
				screen.queryByTestId('smart-embed-preview-modal') ??
				(await screen.findByTestId('preview-modal'));
			expect(previewModal).toBeInTheDocument();

			if (previewModal.getAttribute('data-testid') !== 'preview-modal') {
				await screen.findByTestId('block-card-icon');
			}

			await flushHoverCardExit();
			const hoverCard = screen.queryByTestId('hover-card');
			expect(hoverCard).not.toBeInTheDocument();

			await closeEmbedModal(event);
		});

		it('renders copy link action', async () => {
			await setup();
			const hoverCard = await screen.findByTestId('hover-card');
			const block = await within(hoverCard).findByTestId('smart-block-action');
			const button = await within(block).findByTestId('smart-action-copy-link-action');
			expect(button).toBeInTheDocument();
		});

		describe('FF fix embed preview url query params', () => {
			it.each([...PROVIDER_KEYS_WITH_THEMING, 'not-supported-provider'])(
				'should add themeState query param if theming is supported',
				async (providerKey) => {
					const expectedPreviewUrl = 'http://some-preview-url-test.com';

					const mock = {
						...mockConfluenceResponse,
						meta: { ...mockConfluenceResponse.meta, key: providerKey },
						data: {
							...mockConfluenceResponse.data,
							preview: {
								'@type': 'Link',
								href: expectedPreviewUrl,
							},
						},
					};

					const { event } = await setup({
						mock,
						extraCardProps: { url: 'http://some-preview-url-test.com' },
					});
					act(() => jest.runAllTimers());

					const previewButton = await screen.findByTestId('smart-action-preview-action');
					await event.click(previewButton);
					act(() => jest.runAllTimers());

					const previewModal =
						screen.queryByTestId('smart-embed-preview-modal') ??
						(await screen.findByTestId('preview-modal'));
					expect(previewModal).toBeInTheDocument();

					const iframeEl = screen.queryByTestId(`smart-embed-preview-modal-embed`);
					if (iframeEl) {
						if (providerKey !== 'not-supported-provider') {
							expect(iframeEl.getAttribute('src')).toEqual(
								`${expectedPreviewUrl}/?themeState=dark%3Adark+light%3Alight+motion%3Amotion+shape%3Ashape+spacing%3Aspacing+typography%3Atypography+colorMode%3Adark`,
							);
						} else {
							expect(iframeEl.getAttribute('src')).toEqual(expectedPreviewUrl);
						}
					} else {
						// Standalone hover-card flow may only expose the preview mount point in tests.
						expect(previewModal).toHaveAttribute('id', 'twp-editor-preview-iframe');
					}

					await closeEmbedModal(event);
				},
			);
		});
	});

	describe('server-side actions', () => {
		const elementId = 'state-metadata-element--trigger';
		const mock = mockJiraResponse;

		const getCardProps = (actionOptions?: CardActionOptions) => ({
			extraCardProps: {
				actionOptions,
			},
			mock,
		});

		it('shows server action when option not provided', async () => {
			await setup(getCardProps());

			const actionElement = await screen.findByTestId(elementId);
			expect(actionElement).toBeInTheDocument();
		});

		it('shows server actions when actionOptions is provided and hide is false', async () => {
			await setup(getCardProps({ hide: false }));

			const actionElement = await screen.findByTestId(elementId);
			expect(actionElement).toBeInTheDocument();
		});

		it('hides excluded server actions when actionOptions.excluded is provided', async () => {
			await setup(
				getCardProps({
					hide: false,
					exclude: [CardAction.ChangeStatusAction],
				}),
			);

			const actionElement = screen.queryByTestId(elementId);

			expect(actionElement).not.toBeInTheDocument();
		});

		it('does not show server actions when actionOptions is provided and hide is true', async () => {
			await setup(getCardProps({ hide: true }));

			const actionElement = screen.queryByTestId(elementId);

			expect(actionElement).not.toBeInTheDocument();
		});

		it('fires the buttonClicked event on a click of the status lozenge', async () => {
			const { analyticsSpy, event } = await setup(getCardProps());

			const actionElement = await screen.findByTestId(elementId);
			expect(actionElement).toBeInTheDocument();
			await act(async () => {
				await event.click(actionElement); // This causes an act error
			});
			expect(analyticsSpy).toBeFiredWithAnalyticEventOnce(
				{
					payload: {
						action: 'clicked',
						actionSubject: 'button',
						actionSubjectId: 'smartLinkStatusLozenge',
					},
				},
				analytics.ANALYTICS_CHANNEL,
			);
		});
	});

	describe('errored links', () => {
		it('should not show a hover card for an errored link', async () => {
			const {
				testIds: { erroredTestId },
			} = config;
			const mockFetch = jest.fn(() =>
				Promise.reject({
					error: {
						type: 'ResolveUnsupportedError',
						message: 'URL not supported',
						status: 404,
					},
					status: 404,
				}),
			);
			await setup({
				mock: mockBaseResponseWithErrorPreview,
				mockFetch,
				testId: erroredTestId,
			});
			expect(screen.queryByTestId('hover-card-loading-view')).not.toBeInTheDocument();
		});
	});

	describe('link click behaviour', () => {
		const wrappedUrl = `${mockUrl}?xpis=wrapped`;
		let openSpy: jest.SpyInstance;

		beforeEach(() => {
			openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
		});

		afterEach(() => {
			jest.restoreAllMocks();
		});

		it('opens the link via window.open when the title link is clicked', async () => {
			const { event } = await setup();

			const titleBlock = await screen.findByTestId('smart-block-title-resolved-view');
			const titleLink = titleBlock.querySelector('a');

			expect(titleLink).not.toBeNull();

			await act(async () => {
				await event.click(titleLink!);
			});

			expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('some.url'), expect.any(String));
		});

		it('opens in a new tab on modifier+click', async () => {
			const { event } = await setup();

			const titleBlock = await screen.findByTestId('smart-block-title-resolved-view');
			const titleLink = titleBlock.querySelector('a');

			expect(titleLink).not.toBeNull();

			await act(async () => {
				await event.keyboard('{Meta>}');
				await event.click(titleLink!);
				await event.keyboard('{/Meta}');
			});

			expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('some.url'), '_blank');
		});

		it('calls updateAnchorHref with decorated URL on middle-click (auxclick)', async () => {
			jest
				.spyOn(UseSmartLinkCrossProductUrlWrapperExport, 'useSmartLinkCrossProductUrlWrapper')
				.mockImplementation(() => (url) => `${url}?xpis=wrapped`);
			await setup({ mock: mockConfluenceResponse });
			const titleBlock = await screen.findByTestId('smart-block-title-resolved-view');
			const titleLink = titleBlock.querySelector('a');

			expect(titleLink).not.toBeNull();

			fireEvent(
				titleLink!,
				new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true }),
			);

			const updatedTitleLink = titleBlock.querySelector('a');

			expect(updatedTitleLink).toHaveAttribute('href', wrappedUrl);
		});

		it('calls updateAnchorHref with decorated URL on right-click (contextmenu)', async () => {
			jest
				.spyOn(UseSmartLinkCrossProductUrlWrapperExport, 'useSmartLinkCrossProductUrlWrapper')
				.mockImplementation(() => (url) => `${url}?xpis=wrapped`);

			await setup({ mock: mockConfluenceResponse });
			const titleBlock = await screen.findByTestId('smart-block-title-resolved-view');
			const titleLink = titleBlock.querySelector('a');

			expect(titleLink).not.toBeNull();

			fireEvent.contextMenu(titleLink!);

			const updatedTitleLink = titleBlock.querySelector('a');

			expect(updatedTitleLink).toHaveAttribute('href', wrappedUrl);
		});
	});
};
