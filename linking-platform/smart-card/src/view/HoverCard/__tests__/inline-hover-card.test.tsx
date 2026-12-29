jest.mock('react-lazily-render', () => (data: any) => data.content);
jest.mock('react-transition-group/Transition', () => (data: any) => data.children);
jest.doMock('../../../utils/analytics/analytics');
jest.mock('react-render-image', () => ({ src, errored, onError }: any) => {
	switch (src) {
		case 'src-error':
			onError && onError();
			return errored;
		default:
			return null;
	}
});

import '@atlaskit/link-test-helpers/jest';
import React from 'react';

import type CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider as Provider } from '@atlaskit/link-provider/smart-card-provider';
import type {
	LinkProviderCustomHoverProps,
	LinkProviderPluginResolver,
} from '@atlaskit/link-provider/types';
import { Popup } from '@atlaskit/popup/popup';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import * as useSmartCardActions from '../../../state/actions';
import * as crossProduct from '../../../state/hooks/use-smart-link-cross-product-url-wrapper';
import { fakeFactory } from '../../../utils/fake-factory';
import { Card } from '../../Card';
import {
	mockConfluenceResponse,
	mockSSRResponse,
	mockUnauthorisedResponse,
} from './__mocks__/mocks';
import { analyticsTests } from './common/analytics.test-utils';
import {
	forbiddenViewTests,
	mockUrl,
	runCommonHoverCardTests,
	unauthorizedViewTests,
} from './common/common.test-utils';
import {
	mockIntersectionObserver,
	setup,
	setupEventPropagationTest,
	type SetUpParams,
	userEventOptionsWithAdvanceTimers,
} from './common/setup.test-utils';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('HoverCard', () => {
	let mockClient: CardClient;
	let mockFetch: jest.Mock;

	beforeEach(() => {
		jest.useFakeTimers({ legacyFakeTimers: true });
		mockIntersectionObserver();
	});

	afterEach(() => {
		// Nested suites (e.g. analytics) may call `useRealTimers()` in their own afterEach first;
		// `runAllTimers` then warns if fake timers are no longer active.
		if (jest.isMockFunction(setTimeout)) {
			act(() => jest.runAllTimers()); // Suppress act errors after test ends
		}
		jest.useRealTimers();
		jest.restoreAllMocks();
	});

	describe('smart-card', () => {
		const testsConfig = {
			testIds: {
				unauthorizedTestId: 'inline-card-unauthorized-view',
				secondaryChildTestId: 'inline-card-icon-and-title',
				erroredTestId: 'inline-card-errored-view',
			},
		};

		describe('Common tests', () => {
			runCommonHoverCardTests((setupProps?: SetUpParams) => setup(setupProps), testsConfig);
			forbiddenViewTests((setupProps?: SetUpParams) =>
				setup({
					testId: 'inline-card-forbidden-view',
					...setupProps,
				}),
			);
			unauthorizedViewTests((setupProps?: SetUpParams) =>
				setup({
					testId: 'inline-card-unauthorized-view',
					...setupProps,
					extraCardProps: { showHoverPreview: true },
				}),
			);
			analyticsTests((setupProps?: SetUpParams) => setup(setupProps), {
				display: 'inline',
				isAnalyticsContextResolvedOnHover: true,
			});
		});

		it('should not call loadMetadata if link state is not pending', async () => {
			let loadMetadataSpy = jest.fn();

			const mockedActions = {
				authorize: jest.fn(),
				connect: jest.fn(),
				invoke: jest.fn(),
				register: jest.fn(),
				reload: jest.fn(),
				loadMetadata: loadMetadataSpy,
			};

			await setup({ userEventOptions: userEventOptionsWithAdvanceTimers });

			jest
				.spyOn(useSmartCardActions, 'useSmartCardActions')
				.mockImplementation(() => mockedActions);

			act(() => {
				jest.advanceTimersByTime(100);
			});
			expect(loadMetadataSpy).toHaveBeenCalledTimes(0);
		});

		it('should still render the full screen view action on inline link hover when disabled via flexui prop', async () => {
			await setup();
			const previewButton = await screen.findByTestId('smart-action-preview-action');
			expect(previewButton).toHaveTextContent('Open preview');
		});

		describe('event propagation', () => {
			it('does not propagate event to parent when clicking inside hover card content', async () => {
				const mockOnClick = jest.fn();
				const { event } = await setupEventPropagationTest({
					mockOnClick,
				});

				const content = await screen.findByTestId('smart-links-container');
				await event.click(content);

				const link = await screen.findByTestId('smart-element-link');
				await event.click(link);

				const copyLinkButton = await screen.findByTestId('smart-action-copy-link-action');
				await event.click(copyLinkButton);

				expect(mockOnClick).not.toHaveBeenCalled();
			});

			it('does not propagate event to parent when clicking on trigger element', async () => {
				const mockOnClick = jest.fn();
				const { element, event } = await setupEventPropagationTest({
					mockOnClick,
				});

				await event.click(element);

				expect(mockOnClick).not.toHaveBeenCalled();
			});
		});

		describe('SSR links', () => {
			const setupWithSSR = async () => {
				let resolveFetch = (_value: unknown) => {};
				let rejectFetch = (_reason: any) => {};
				const mockPromise = new Promise((resolve, reject) => {
					resolveFetch = resolve;
					rejectFetch = reject;
				});
				mockFetch = jest.fn(() => mockPromise);
				mockClient = new (fakeFactory(mockFetch))();
				const storeOptions: any = {
					initialState: {
						[mockUrl]: {
							status: 'resolved',
							details: mockSSRResponse,
						},
					},
				};

				const { findAllByTestId, findByTestId, queryByTestId, debug } = render(
					<Provider client={mockClient} storeOptions={storeOptions}>
						<Card appearance="inline" url={mockUrl} showHoverPreview={true} />
					</Provider>,
				);

				expect(mockFetch).toHaveBeenCalledTimes(0);
				const element = await screen.findByTestId('inline-card-resolved-view');
				expect(element).toHaveTextContent('I am a fan of cheese');

				jest.useFakeTimers({ legacyFakeTimers: true });
				const event = userEvent.setup({ delay: null });
				await event.hover(element);

				act(() => {
					jest.runAllTimers();
				});

				await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));

				return {
					findAllByTestId,
					findByTestId,
					queryByTestId,
					resolveFetch,
					rejectFetch,
					event,
					debug,
				};
			};

			it('should render hover card view correctly', async () => {
				const { resolveFetch } = await setupWithSSR();

				await screen.findByTestId('hover-card-loading-view');
				resolveFetch(mockConfluenceResponse);

				await screen.findAllByTestId('smart-block-metadata-resolved-view');
				const titleBlock = await screen.findByTestId('smart-block-title-resolved-view');
				const snippetBlock = await screen.findByTestId('smart-block-snippet-resolved-view');
				const footerBlock = await screen.findByTestId('smart-ai-footer-block-resolved-view');
				expect(screen.queryByTestId('hover-card-loading-view')).toBeNull();

				// trim because the icons are causing new lines in the textContent
				expect(titleBlock).toHaveTextContent(/I love cheese$/);
				expect(snippetBlock).toHaveTextContent(/Here is your serving of cheese$/);
				expect(footerBlock).toHaveTextContent('Confluence');
			});

			it('should fall back to default path if fetch fails', async () => {
				const { rejectFetch } = await setupWithSSR();

				await screen.findByTestId('hover-card-loading-view');
				rejectFetch('error');

				const titleBlock = await screen.findByTestId('smart-block-title-resolved-view');
				const snippetBlock = await screen.findByTestId('smart-block-snippet-resolved-view');
				const footerBlock = await screen.findByTestId('smart-ai-footer-block-resolved-view');
				expect(screen.queryByTestId('hover-card-loading-view')).toBeNull();

				// trim because the icons are causing new lines in the textContent
				expect(titleBlock).toHaveTextContent('I am a fan of cheese');
				expect(snippetBlock).toHaveTextContent('');
				expect(footerBlock).toHaveTextContent('');
			});

			it('should capture and report a11y violations', async () => {
				const mockClient = new (fakeFactory(mockFetch))();
				const storeOptions: any = {
					initialState: {
						[mockUrl]: {
							status: 'resolved',
							details: mockSSRResponse,
						},
					},
				};

				const { container } = render(
					<Provider client={mockClient} storeOptions={storeOptions}>
						<Card appearance="inline" url={mockUrl} showHoverPreview={true} />
					</Provider>,
				);
				await expect(container).toBeAccessible();
			});
		});

		describe('unauthorised hover card', () => {
			const openUnauthorisedHoverCard = async (isRovoEnabled: boolean) => {
				await setup({
					extraCardProps: { showHoverPreview: true },
					mock: mockUnauthorisedResponse,
					testId: 'inline-card-unauthorized-view',
					rovoOptions: { isRovoEnabled, isRovoLLMEnabled: true },
				});
				act(() => jest.runAllTimers());
			};

			it('renders the Rovo view and connect action when Rovo is enabled', async () => {
				await openUnauthorisedHoverCard(true);

				expect(await screen.findByTestId('hover-card-rovo-unauthorised-view')).toBeInTheDocument();
				expect(
					screen.getByTestId('hover-card-rovo-unauthorised-view-connect-account'),
				).toBeInTheDocument();
				expect(screen.queryByTestId('hover-card-unauthorised-view')).not.toBeInTheDocument();
			});

			it('renders the default view when Rovo is disabled', async () => {
				await openUnauthorisedHoverCard(false);

				expect(await screen.findByTestId('hover-card-unauthorised-view')).toBeInTheDocument();
				expect(screen.queryByTestId('hover-card-rovo-unauthorised-view')).not.toBeInTheDocument();
			});
		});
	});
	describe('shared custom inline hover', () => {
		const Preview = ({ onDismiss }: LinkProviderCustomHoverProps) => (
			<button onClick={onDismiss}>Promote inferred project</button>
		);
		const getRenderer = jest.fn(() => Preview);
		const plugins: LinkProviderPluginResolver = {
			resolve: () => ({ customHover: { getRenderer } }),
		};

		beforeEach(() => {
			getRenderer.mockClear();
		});

		it.each([true, false])(
			'uses the decorated visit URL for custom titles with attribution enabled (%s)',
			async (enabled) => {
				passGate('rovo_smartlink_enable_inferred_project_hover');
				const visitUrl = 'https://home.atlassian.com/project?source=chat#overview';
				jest.spyOn(crossProduct, 'useSmartLinkCrossProductUrlWrapper').mockReturnValue((url) => {
					const destination = new URL(url);
					destination.searchParams.set('xpis', 'wrapped');
					return destination.href;
				});
				const Title = ({ resource, onTitleInteraction }: LinkProviderCustomHoverProps) => (
					<a
						href={resource.url}
						target="_blank"
						rel="noopener noreferrer"
						onClick={onTitleInteraction}
						onAuxClick={onTitleInteraction}
						onContextMenu={onTitleInteraction}
					>
						Project title
					</a>
				);
				const { analyticsSpy, event } = await setup({
					userEventOptions: userEventOptionsWithAdvanceTimers,
					plugins: { resolve: () => ({ customHover: { getRenderer: () => Title } }) },
					mock: {
						...mockConfluenceResponse,
						meta: { ...mockConfluenceResponse.meta, resourceType: 'inferred-project' },
						data: { ...mockConfluenceResponse.data, 'atlassian:visitUrl': visitUrl },
					},
					getNavigationIdParam: enabled
						? (type) => (type === 'inferred-project' ? 'ipNavigationId' : undefined)
						: undefined,
				});
				act(() => jest.advanceTimersByTime(1000));
				const title = await screen.findByRole('link', { name: 'Project title' });
				const navigationId = () =>
					new URL(title.getAttribute('href')!).searchParams.get('ipNavigationId');
				const expectVisitUrl = () => {
					const destination = new URL(title.getAttribute('href')!);
					destination.searchParams.delete('ipNavigationId');
					expect(destination.href).toBe(
						'https://home.atlassian.com/project?source=chat&xpis=wrapped#overview',
					);
				};
				const clicks = (subject: string) =>
					analyticsSpy.mock.calls
						.map(([event]) => event.payload)
						.filter(
							({ action, actionSubject }) => action === 'clicked' && actionSubject === subject,
						);
				const expectTitleClick = (count: number) => {
					expectVisitUrl();
					const smartClicks = clicks('smartLink');
					expect(smartClicks).toHaveLength(count);
					expect(clicks('link')).toHaveLength(count);
					const click = smartClicks[count - 1];
					expect(click.actionSubjectId).toBe('titleGoToLink');
					expect(click.attributes.display).toBe('hoverCardPreview');
					if (enabled) {
						expect(navigationId()).toEqual(expect.any(String));
						expect(click.attributes.navigationId).toBe(navigationId());
					} else {
						expect(navigationId()).toBeNull();
						expect(click.attributes).not.toHaveProperty('navigationId');
					}
				};
				await event.click(title);
				expectTitleClick(1);
				const first = navigationId();
				fireEvent(title, new MouseEvent('auxclick', { button: 1, bubbles: true, detail: 1 }));
				expectTitleClick(2);
				if (enabled) {
					expect(navigationId()).not.toBe(first);
				}
				fireEvent.contextMenu(title);
				expectVisitUrl();
				const menuId = navigationId();
				if (enabled) {
					expect(menuId).not.toBe(clicks('smartLink')[1].attributes.navigationId);
				}
				fireEvent(title, new MouseEvent('auxclick', { button: 2, bubbles: true }));
				expect(navigationId()).toBe(menuId);
				expect(clicks('smartLink')).toHaveLength(2);
				expect(clicks('link')).toHaveLength(2);
			},
		);

		it('changes only the hover body and retains it while its controls are being used', async () => {
			passGate('rovo_smartlink_enable_inferred_project_hover');
			const { element, event } = await setup({
				plugins,
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});
			act(() => jest.advanceTimersByTime(1000));
			const control = await screen.findByRole('button', { name: 'Promote inferred project' });
			expect(element).toHaveTextContent(mockConfluenceResponse.data.name);
			await event.hover(control);
			act(() => control.focus());
			await event.unhover(control);
			act(() => jest.advanceTimersByTime(1000));
			expect(control).toBeVisible();
			await event.keyboard('{Escape}');
			act(() => jest.advanceTimersByTime(1000));
			expect(
				screen.queryByRole('button', { name: 'Promote inferred project' }),
			).not.toBeInTheDocument();
			expect(element).toHaveFocus();
		});

		it.each([
			['legacy', failGate],
			['top-layer', passGate],
		] as const)(
			'opens custom content with Space and restores focus on Escape (%s)',
			async (_layer, mockGate) => {
				mockGate('platform-dst-top-layer');
				passGate('rovo_smartlink_enable_inferred_project_hover');
				const { element, event } = await setup({
					plugins,
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});
				await event.unhover(element);
				act(() => jest.advanceTimersByTime(1000));
				act(() => element.focus());
				await event.keyboard(' ');
				act(() => jest.advanceTimersByTime(1000));
				expect(
					await screen.findByRole('group', { name: mockConfluenceResponse.data.name }),
				).toHaveFocus();
				await event.tab();
				expect(screen.getByRole('button', { name: 'Promote inferred project' })).toHaveFocus();
				await event.keyboard('{Escape}');
				act(() => jest.advanceTimersByTime(1000));
				await waitFor(() =>
					expect(
						screen.queryByRole('button', { name: 'Promote inferred project' }),
					).not.toBeInTheDocument(),
				);
				expect(element).toHaveFocus();
			},
		);

		it.each([
			['legacy', failGate],
			['top-layer', passGate],
		] as const)(
			'dismisses interacted custom content on outside click without stealing focus (%s)',
			async (_layer, mockGate) => {
				mockGate('platform-dst-top-layer');
				passGate('rovo_smartlink_enable_inferred_project_hover');
				const InteractivePreview = () => <button>Project action</button>;
				const interactivePlugins: LinkProviderPluginResolver = {
					resolve: () => ({ customHover: { getRenderer: () => InteractivePreview } }),
				};
				render(<button>Outside control</button>);
				const { event } = await setup({
					plugins: interactivePlugins,
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});
				act(() => jest.advanceTimersByTime(1000));
				const action = await screen.findByRole('button', { name: 'Project action' });
				await event.click(action);
				await event.unhover(action);
				act(() => jest.advanceTimersByTime(1000));
				expect(action).toBeVisible();
				const outside = screen.getByRole('button', { name: 'Outside control' });
				await event.click(outside);
				act(() => jest.advanceTimersByTime(1000));
				await waitFor(() =>
					expect(screen.queryByRole('button', { name: 'Project action' })).not.toBeInTheDocument(),
				);
				expect(outside).toHaveFocus();
			},
		);

		it.each([
			['legacy', failGate],
			['top-layer', passGate],
		] as const)(
			'restores mouse-leave dismissal after custom content becomes unavailable (%s)',
			async (_layer, mockGate) => {
				mockGate('platform-dst-top-layer');
				passGate('rovo_smartlink_enable_inferred_project_hover');
				const UnavailablePreview = ({ onUnavailable }: LinkProviderCustomHoverProps) => (
					<button onClick={onUnavailable}>Use standard preview</button>
				);
				const { event } = await setup({
					plugins: { resolve: () => ({ customHover: { getRenderer: () => UnavailablePreview } }) },
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});
				act(() => jest.advanceTimersByTime(1000));
				await event.click(await screen.findByRole('button', { name: 'Use standard preview' }));
				const hoverCard = await screen.findByTestId('hover-card');
				const fallbackTitle = within(hoverCard).getByText(mockConfluenceResponse.data.name);
				await event.hover(fallbackTitle);
				await event.unhover(fallbackTitle);
				act(() => jest.advanceTimersByTime(1000));
				await waitFor(() => expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument());
			},
		);

		it('keeps custom content available while a contributor popup is used through a portal', async () => {
			passGate('rovo_smartlink_enable_inferred_project_hover');
			const onProfileAction = jest.fn();
			const ProfilePreview = () => {
				const [profileOpen, setProfileOpen] = React.useState(false);
				return (
					<Popup
						isOpen={profileOpen}
						onClose={() => setProfileOpen(false)}
						autoFocus={false}
						content={() => <button onClick={onProfileAction}>View contributor</button>}
						trigger={(props) => (
							<button {...props} onMouseEnter={() => setProfileOpen(true)}>
								Contributor
							</button>
						)}
					/>
				);
			};
			const profilePlugins: LinkProviderPluginResolver = {
				resolve: () => ({ customHover: { getRenderer: () => ProfilePreview } }),
			};
			const { event } = await setup({
				plugins: profilePlugins,
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});
			act(() => jest.advanceTimersByTime(1000));
			await event.hover(await screen.findByRole('button', { name: 'Contributor' }));
			const action = await screen.findByRole('button', { name: 'View contributor' });
			await event.hover(action);
			act(() => jest.advanceTimersByTime(1000));
			expect(action).toBeVisible();
			await event.click(action);
			expect(onProfileAction).toHaveBeenCalledTimes(1);
			expect(screen.getByRole('button', { name: 'Contributor' })).toBeVisible();
		});

		it('retains explicit caller hover overrides ahead of shared custom selection', async () => {
			passGate('rovo_smartlink_enable_inferred_project_hover');
			await setup({
				plugins,
				userEventOptions: userEventOptionsWithAdvanceTimers,
				extraCardProps: { hoverPreviewOptions: { render: () => <span>Caller preview</span> } },
			});
			act(() => jest.advanceTimersByTime(1000));
			expect(await screen.findByText('Caller preview')).toBeVisible();
			expect(getRenderer).not.toHaveBeenCalled();
		});

		it('does not select custom content for unauthorized links', async () => {
			passGate('rovo_smartlink_enable_inferred_project_hover');
			await setup({
				plugins,
				mock: mockUnauthorisedResponse,
				testId: 'inline-card-unauthorized-view',
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});
			act(() => jest.advanceTimersByTime(1000));
			expect(getRenderer).not.toHaveBeenCalled();
		});
	});
});
