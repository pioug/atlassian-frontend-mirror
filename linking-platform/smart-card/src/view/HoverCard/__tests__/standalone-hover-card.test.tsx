import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import Heading from '@atlaskit/heading/heading';
import { SmartCardProvider as Provider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardStore } from '@atlaskit/linking-common/store';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import '@atlaskit/link-test-helpers/jest';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { CardAction } from '../../../constants';
import { HoverCard as StandaloneHoverCard } from '../../../entry-points/hover';
import * as useSmartCardActions from '../../../state/actions';
import { fakeFactory } from '../../../utils/fake-factory';
import { HoverCard } from '../index';
import { mockConfluenceResponse } from './__mocks__/mocks';
import { analyticsTests } from './common/analytics.test-utils';
import {
	flushHoverCardExit,
	forbiddenViewTests,
	mockUrl,
	runCommonHoverCardTests,
	unauthorizedViewTests,
} from './common/common.test-utils';
import {
	setup,
	setupEventPropagationTest,
	type SetUpParams,
	userEventOptionsWithAdvanceTimers,
} from './common/setup.test-utils';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

const TestCanOpenComponent = ({
	canOpen: canOpenOption,
	testId,
}: {
	canOpen?: boolean;
	testId: string;
}) => {
	const mockFetch = jest.fn(() => Promise.resolve(mockConfluenceResponse));
	const mockClient = new (fakeFactory(mockFetch))();
	const [canOpen, setCanOpen] = useState(canOpenOption);

	return (
		<Provider client={mockClient}>
			<HoverCard url={mockUrl} id="some-id" canOpen={canOpen}>
				<div>
					<div data-testid={testId}>Hover and find out</div>
					<div data-testid={`${testId}-can-open`} onMouseEnter={() => setCanOpen(true)}>
						Hover to open
					</div>
					<div data-testid={`${testId}-cannot-open`} onMouseEnter={() => setCanOpen(false)}>
						Hover to hide
					</div>
				</div>
			</HoverCard>
		</Provider>
	);
};

const TestProductComponent = ({ testId = 'hover-trigger-test-id' }: { testId?: string }) => (
	<HoverCard url={mockUrl} id="some-id">
		<div data-testid={testId}>Hover</div>
	</HoverCard>
);

describe('standalone hover card', () => {
	beforeEach(() => {
		jest.useFakeTimers({ legacyFakeTimers: true });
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

	const childTestId = 'hover-test-div';
	const secondaryChildTestId = 'secondary-child-test-id';

	const standaloneSetUp = async (
		setUpParams?: SetUpParams,
		props?: Partial<React.ComponentProps<typeof StandaloneHoverCard>>,
	) => {
		const hoverCardComponent = (
			<StandaloneHoverCard url={mockUrl} {...setUpParams?.extraCardProps} {...props}>
				<div data-testid={childTestId}>
					<Heading testId={secondaryChildTestId} size="large">
						Hover on me
					</Heading>
				</div>
			</StandaloneHoverCard>
		);

		return await setup({
			testId: childTestId,
			component: hoverCardComponent,
			...setUpParams,
		});
	};

	const testConfig = {
		testIds: {
			secondaryChildTestId: 'secondary-child-test-id',
			unauthorizedTestId: 'hover-test-div',
			erroredTestId: 'hover-test-div',
		},
	};

	describe('Common tests', () => {
		runCommonHoverCardTests((setupProps?: SetUpParams) => standaloneSetUp(setupProps), testConfig);
		forbiddenViewTests((setupProps?: SetUpParams) => standaloneSetUp(setupProps));
		unauthorizedViewTests((setupProps?: SetUpParams) => standaloneSetUp(setupProps));
		analyticsTests((setupProps?: SetUpParams) => standaloneSetUp(setupProps), {
			display: undefined,
			isAnalyticsContextResolvedOnHover: false,
		});
	});

	it('should capture and report a11y violations', async () => {
		const testId = 'h1-hover-card-trigger';
		const mockFetch = jest.fn(() => Promise.resolve(mockConfluenceResponse));
		const mockClient = new (fakeFactory(mockFetch))();
		const ComponentWithHoverCard = () => (
			<StandaloneHoverCard url={mockUrl} id={'1234'}>
				<Heading testId={testId} size="xlarge">
					Hover over me!
				</Heading>
			</StandaloneHoverCard>
		);
		const FirstRenderComponent = () => (
			<div data-testid="first">
				<ComponentWithHoverCard />
			</div>
		);
		const SecondRenderComponent = () => (
			<div data-testid="second">
				<ComponentWithHoverCard />
			</div>
		);
		const SetUp = () => {
			const [hasHovered, setHasHovered] = useState(false);

			const handleOnMouseOver = () => {
				setHasHovered(true);
			};

			return (
				<div>
					<IntlProvider locale="en">
						<Provider client={mockClient}>
							<div onMouseOver={handleOnMouseOver}>
								{!hasHovered ? <FirstRenderComponent /> : <SecondRenderComponent />}
							</div>
						</Provider>
					</IntlProvider>
				</div>
			);
		};
		const { container } = render(<SetUp />);

		await expect(container).toBeAccessible();
	});

	describe('placement', () => {
		it('should open the card below the pointer when no placement is given', async () => {
			await standaloneSetUp();

			expect(await screen.findByTestId('hover-card')).toHaveAttribute(
				'data-placement',
				'bottom-start',
			);
		});

		it('should open the card at the given placement when the experiment is enabled', async () => {
			mockExpEnabled('confluence_1p_and_3p_connection_byline_experiment');

			await standaloneSetUp(undefined, { placement: 'left-start' });

			// jsdom gives the trigger no size, so popper flips to whichever side has room. What the
			// placement buys is a card beside the trigger instead of one over it, so assert the axis
			// rather than the side it lands on.
			const card = await screen.findByTestId('hover-card');
			expect(card.getAttribute('data-placement')).toMatch(/^(left|right)-start$/);
		});

		it('should ignore the given placement when the experiment is disabled', async () => {
			mockExpDisabled('confluence_1p_and_3p_connection_byline_experiment');

			await standaloneSetUp(undefined, { placement: 'left-start' });

			expect(await screen.findByTestId('hover-card')).toHaveAttribute(
				'data-placement',
				'bottom-start',
			);
		});
	});

	it('should apply accessibility props to the hover card', async () => {
		await standaloneSetUp(undefined, {
			role: 'dialog',
			label: 'test-label',
			titleId: 'test-titleId',
		});

		const hoverCard = await screen.findByTestId('hover-card');
		// Legacy puts these on the hover card. On the top layer they are on the layer host around it,
		// and a `titleId` names the dialog alone: `aria-labelledby` wins over `aria-label` anyway.
		const dialog = hoverCard.closest('[role="dialog"]');

		expect(dialog).toContainElement(hoverCard);
		expect(dialog).toHaveAttribute('aria-labelledby', 'test-titleId');
	});

	it('should call onVisibilityChange when the hover card is visible or hidden', async () => {
		const onVisibilityChange = jest.fn();
		await standaloneSetUp(undefined, {
			onVisibilityChange,
			noFadeDelay: true,
		});
		const triggerWrapper = await screen.findByTestId('hover-card-trigger-wrapper');

		// Test showing the hover card
		fireEvent.mouseOver(triggerWrapper);
		expect(onVisibilityChange).toHaveBeenCalledWith(true);

		// Test hiding the hover card
		fireEvent.mouseLeave(triggerWrapper);
		expect(onVisibilityChange).toHaveBeenCalledWith(false);

		expect(onVisibilityChange).toHaveBeenCalledTimes(2);
	});

	it('should render a correct view of a hover card over a div', async () => {
		await standaloneSetUp();
		const titleBlock = await screen.findByTestId('smart-block-title-resolved-view');
		await screen.findAllByTestId('smart-block-metadata-resolved-view');
		const snippetBlock = await screen.findByTestId('smart-block-snippet-resolved-view');
		const footerBlock = await screen.findByTestId('smart-ai-footer-block-resolved-view');
		// trim because the icons are causing new lines in the textContent
		expect(titleBlock).toHaveTextContent(/I love cheese$/);
		expect(snippetBlock).toHaveTextContent('Here is your serving of cheese');
		expect(footerBlock).toHaveTextContent('Confluence');
	});

	it('should clear up timeout if the component unmounts before the hover card shows up', async () => {
		const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
		const testId = 'h1-hover-card-trigger';
		const mockFetch = jest.fn(() => Promise.resolve(mockConfluenceResponse));
		const mockClient = new (fakeFactory(mockFetch))();
		const event = userEvent.setup({ delay: null });

		const ComponentWithHoverCard = () => (
			<StandaloneHoverCard url={mockUrl} id={'1234'}>
				<Heading testId={testId} size="xlarge">
					Hover over me!
				</Heading>
			</StandaloneHoverCard>
		);

		const FirstRenderComponent = () => (
			<div data-testid="first">
				<ComponentWithHoverCard />
			</div>
		);

		const SecondRenderComponent = () => (
			<div data-testid="second">
				<ComponentWithHoverCard />
			</div>
		);

		const SetUp = () => {
			const [hasHovered, setHasHovered] = useState(false);

			const handleOnMouseOver = () => {
				setHasHovered(true);
			};

			return (
				<div>
					<IntlProvider locale="en">
						<Provider client={mockClient}>
							<div onMouseOver={handleOnMouseOver}>
								{!hasHovered ? <FirstRenderComponent /> : <SecondRenderComponent />}
							</div>
						</Provider>
					</IntlProvider>
				</div>
			);
		};

		render(<SetUp />);

		// should render the first component on the first render.
		const firstComponent = await screen.findByTestId('first');
		expect(firstComponent).toBeDefined();

		const componentWithHoverCard = await screen.findByTestId('hover-card-trigger-wrapper');
		expect(componentWithHoverCard).toBeDefined();

		// this should trigger the HoverCard mount for the first component
		// along with unmount of the first component and the mount of the second component
		await event.hover(componentWithHoverCard);

		const secondComponent = await screen.findByTestId('second');
		expect(secondComponent).toBeDefined();

		// making sure that error "Can't perform a React state update on an unmounted component" is not shown in the console
		const isUnmountErrorMessagePresent = consoleSpy.mock.calls.some((callArgs) =>
			callArgs.some((arg) =>
				arg.includes("Can't perform a React state update on an unmounted component"),
			),
		);

		expect(isUnmountErrorMessagePresent).toBeFalsy();
	});

	describe('event propagation', () => {
		const renderComponent = async (params: Parameters<typeof setupEventPropagationTest>[0]) => {
			const testId = 'hover-test-div';
			const component = (
				<IntlProvider locale="en">
					<StandaloneHoverCard url={mockUrl} id="some-id">
						<div data-testid={testId}>Hover on me</div>
					</StandaloneHoverCard>
				</IntlProvider>
			);

			return await setupEventPropagationTest({
				component,
				testId,
				...params,
			});
		};

		it('does not propagate event to parent when clicking inside hover card content', async () => {
			const mockOnClick = jest.fn();
			const { event } = await renderComponent({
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
			const { element, event } = await renderComponent({ mockOnClick });

			await event.click(element);

			expect(mockOnClick).not.toHaveBeenCalled();
		});

		describe('allowEventPropagation prop', () => {
			const renderAllowEventPropagationTest = async (allowEventPropagation?: boolean) => {
				const mockOnClick = jest.fn();
				const testId = 'hover-test-div';

				const hoverCardProps: any = {
					url: mockUrl,
					id: 'some-id',
				};
				if (allowEventPropagation) {
					hoverCardProps.allowEventPropagation = allowEventPropagation;
				}

				const { element, event } = await setupEventPropagationTest({
					mockOnClick,
					component: (
						<IntlProvider locale="en">
							<StandaloneHoverCard {...hoverCardProps}>
								<div data-testid={testId}>Hover on me</div>
							</StandaloneHoverCard>
						</IntlProvider>
					),
					testId,
				});

				return { element, event, mockOnClick };
			};

			it('should prevent event propagation by default', async () => {
				const { element, event, mockOnClick } = await renderAllowEventPropagationTest();

				await event.click(element);

				expect(mockOnClick).not.toHaveBeenCalled();
			});

			it('should allow event propagation when set to true', async () => {
				const { element, event, mockOnClick } = await renderAllowEventPropagationTest(true);

				await event.click(element);

				expect(mockOnClick).toHaveBeenCalledTimes(1);
			});

			it('should prevent event propagation when explicitly set to false', async () => {
				const { element, event, mockOnClick } = await renderAllowEventPropagationTest(false);

				await event.click(element);

				expect(mockOnClick).not.toHaveBeenCalled();
			});
		});
	});

	describe('starts resolving a link after 100ms on hover', () => {
		const registerSpy = jest.fn();
		let loadMetadataSpy = jest.fn();

		beforeEach(() => {
			registerSpy.mockReset();
			// register() is async and returns a promise, which the hover card attaches a catch to.
			registerSpy.mockResolvedValue(undefined);
			loadMetadataSpy = jest.fn();

			const mockedActions = {
				authorize: jest.fn(),
				connect: jest.fn(),
				invoke: jest.fn(),
				register: registerSpy,
				reload: jest.fn(),
				loadMetadata: loadMetadataSpy,
			};

			jest
				.spyOn(useSmartCardActions, 'useSmartCardActions')
				.mockImplementation(() => mockedActions);
		});

		it('should not call loadMetadata nor register if mouseLeave is fired before the delay runs out', async () => {
			const { event } = await standaloneSetUp({
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});

			// Delay not completed yet
			act(() => {
				jest.advanceTimersByTime(99);
			});
			expect(loadMetadataSpy).not.toHaveBeenCalled();
			expect(registerSpy).not.toHaveBeenCalled();

			// Delay completed
			const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
			await event.unhover(triggerArea);

			act(() => {
				jest.advanceTimersByTime(1);
			});
			expect(loadMetadataSpy).not.toHaveBeenCalled();
			expect(registerSpy).not.toHaveBeenCalled();
		});

		const storeOptions = {
			initialState: {
				[mockConfluenceResponse.data.url]: {
					status: 'resolved',
					details: mockConfluenceResponse,
				},
			} as CardStore,
		};

		describe('when link has already been partially resolved', () => {
			it('should call loadMetadata if mouseLeave is fired before the delay runs out but then the mouse enters again and waits for 100ms', async () => {
				const { event } = await standaloneSetUp({
					storeOptions,
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});

				// Hovering on the hover area for the first time and then moving the mouse before the 100 ms elapses
				act(() => {
					jest.advanceTimersByTime(99);
				});
				expect(loadMetadataSpy).not.toHaveBeenCalled();

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				await event.unhover(triggerArea);

				// Making sure the loadMetadata was not called
				act(() => {
					jest.advanceTimersByTime(1);
				});
				expect(loadMetadataSpy).not.toHaveBeenCalled();

				// Hover on the hover area for the second time and waiting for 100ms
				await event.hover(triggerArea);
				act(() => {
					jest.advanceTimersByTime(100);
				});

				// Making sure the loadMetadata was called
				expect(loadMetadataSpy).toHaveBeenCalled();
			});

			it('should call loadMetadata after a delay if link state is pending', async () => {
				const { event } = await standaloneSetUp({
					storeOptions,
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				expect(triggerArea).toBeDefined();

				await event.hover(triggerArea);

				// Delay not completed yet
				act(() => {
					jest.advanceTimersByTime(99);
				});

				expect(loadMetadataSpy).not.toHaveBeenCalled();

				// Delay completed
				act(() => {
					jest.advanceTimersByTime(1);
				});

				expect(loadMetadataSpy).toHaveBeenCalled();
			});

			it('should call loadMetadata only once if multiple mouseOver events are sent and if link state is pending', async () => {
				const { event } = await standaloneSetUp({
					storeOptions,
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				expect(triggerArea).toBeDefined();

				// Firing the first mouseOver event
				await event.hover(triggerArea);

				// Delay not completed yet
				act(() => {
					jest.advanceTimersByTime(1);
				});

				// Firing the second mouseOver event
				await event.hover(triggerArea);

				// Delay completed
				act(() => {
					jest.advanceTimersByTime(99);
				});

				expect(loadMetadataSpy).toHaveBeenCalledTimes(1);
			});
		});

		describe('when link has not been registered', () => {
			it('should call register if mouseLeave is fired before the delay runs out but then the mouse enters again and waits for 100ms', async () => {
				const { event } = await standaloneSetUp({
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});

				// Hovering on the hover area for the first time and then moving the mouse before the 100 ms elapses
				act(() => {
					jest.advanceTimersByTime(99);
				});
				expect(registerSpy).not.toHaveBeenCalled();

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				await event.unhover(triggerArea);

				// Making sure the loadMetadata was not called
				act(() => {
					jest.advanceTimersByTime(1);
				});
				expect(registerSpy).not.toHaveBeenCalled();

				// Hover on the hover area for the second time and waiting for 100ms
				await event.hover(triggerArea);
				act(() => {
					jest.advanceTimersByTime(100);
				});

				// Making sure the loadMetadata was called
				expect(registerSpy).toHaveBeenCalled();
			});

			it('should call register after a delay if link state is pending', async () => {
				const { event } = await standaloneSetUp({
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				expect(triggerArea).toBeDefined();

				await event.hover(triggerArea);

				// Delay not completed yet
				act(() => {
					jest.advanceTimersByTime(99);
				});

				expect(registerSpy).not.toHaveBeenCalled();

				// Delay completed
				act(() => {
					jest.advanceTimersByTime(1);
				});

				expect(registerSpy).toHaveBeenCalled();
			});

			it('should call register only once if multiple mouseOver events are sent and if link state is pending', async () => {
				const { event } = await standaloneSetUp({
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				expect(triggerArea).toBeDefined();

				// Firing the first mouseOver event
				await event.hover(triggerArea);

				// Delay not completed yet
				act(() => {
					jest.advanceTimersByTime(1);
				});

				// Firing the second mouseOver event
				await event.hover(triggerArea);

				// Delay completed
				act(() => {
					jest.advanceTimersByTime(99);
				});

				expect(registerSpy).toHaveBeenCalledTimes(1);
			});

			it('should catch a fatal register rejection', async () => {
				let catchSpy: jest.SpyInstance | undefined;
				registerSpy.mockImplementation(() => {
					const rejection = Promise.reject(
						Object.assign(new Error('URL not supported'), {
							name: 'APIError',
							kind: 'fatal',
							type: 'ResolveUnsupportedError',
						}),
					);
					catchSpy = jest.spyOn(rejection, 'catch');
					return rejection;
				});

				const { event } = await standaloneSetUp({
					userEventOptions: userEventOptionsWithAdvanceTimers,
				});

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				await event.hover(triggerArea);
				act(() => {
					jest.advanceTimersByTime(100);
				});

				expect(registerSpy).toHaveBeenCalledTimes(1);
				expect(catchSpy).toHaveBeenCalledTimes(1);
			});
		});
	});

	describe('internal hover card props', () => {
		describe('closeOnChildClick', () => {
			it.each<['should' | 'should not', boolean]>([
				['should', true],
				['should not', false],
			])(
				'%s close hoverCard when a user clicks on a child when closeOnChildClick is %s',
				async (outcome, closeOnChildClick) => {
					const testId = 'hover-test-div';

					const { event } = await standaloneSetUp(undefined, {
						closeOnChildClick,
					});

					expect(await screen.findByTestId('hover-card')).toBeDefined();
					await event.click(await screen.findByTestId(testId));

					if (outcome === 'should') {
						await flushHoverCardExit();
						expect(screen.queryByTestId('hover-card')).toBeNull();
					} else {
						expect(await screen.findByTestId('hover-card')).toBeDefined();
					}
				},
			);
		});

		describe('noFadeDelay', () => {
			it('noFadeDelay should cancel fade in/out timeouts when is true', async () => {
				const { event } = await standaloneSetUp(undefined, {
					noFadeDelay: true,
				});

				act(() => {
					jest.advanceTimersByTime(0); // No Fade In Delay
				});
				expect(await screen.findByTestId('hover-card')).toBeInTheDocument();

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				expect(triggerArea).toBeDefined();

				await act(async () => {
					await event.unhover(triggerArea);
					jest.advanceTimersByTime(0); // No Fade Out Delay
				});
				await flushHoverCardExit();
				expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();
			});

			it('noFadeDelay should not cancel fade in/out timeouts when is false', async () => {
				const { event } = await standaloneSetUp(undefined, {
					noFadeDelay: false,
				});

				act(() => {
					jest.advanceTimersByTime(499);
				});
				expect(screen.queryByTestId('hover-card')).toBeNull();

				act(() => {
					jest.advanceTimersByTime(1); // Fade In Delay completed
				});

				expect(screen.queryByTestId('hover-card')).not.toBeNull();

				const triggerArea = await screen.findByTestId('hover-card-trigger-wrapper');
				expect(triggerArea).toBeDefined();

				await event.unhover(triggerArea);

				act(() => {
					jest.advanceTimersByTime(299); // Fade Out Delay not completed yet
				});
				expect(screen.queryByTestId('hover-card')).not.toBeNull();

				act(() => {
					jest.advanceTimersByTime(1); // Fade Out Delay completed
				});
				await flushHoverCardExit();
				expect(screen.queryByTestId('hover-card')).toBeNull();
			});
		});

		describe('can open', () => {
			const testId = 'hover-test-can-open-div';
			const contentTestId = 'smart-block-title-resolved-view';

			it.each<['should' | 'should not', boolean]>([
				['should', true],
				['should not', false],
			])('%s show hover card when canOpen is %s', async (outcome, canOpen) => {
				await setup({
					testId,
					component: <TestCanOpenComponent canOpen={canOpen} testId={testId} />,
				});
				if (outcome === 'should') {
					const hoverContent = await screen.findByTestId(contentTestId);
					expect(hoverContent).toBeInTheDocument();
				} else {
					const hoverContent = screen.queryByTestId(contentTestId);
					expect(hoverContent).not.toBeInTheDocument();
				}
			});

			it('show and hide hover card when at canOpen change value', async () => {
				const { event } = await setup({
					testId,
					component: <TestCanOpenComponent testId={testId} />,
				});
				// Element has not set canOpen value (default)
				expect(await screen.findByTestId(contentTestId)).toBeInTheDocument();
				// Element sets to can open
				const canOpenElement = await screen.findByTestId(`${testId}-can-open`);
				await event.hover(canOpenElement);
				expect(await screen.findByTestId(contentTestId)).toBeInTheDocument();
				// Element sets to cannot open
				const cannotOpenElement = await screen.findByTestId(`${testId}-cannot-open`);
				await act(async () => {
					await event.hover(cannotOpenElement);
				});
				await flushHoverCardExit();
				expect(screen.queryByTestId(contentTestId)).not.toBeInTheDocument();
				// Go back to element sets to can open again
				const canOpenElementAgain = await screen.findByTestId(`${testId}-can-open`);
				await event.hover(canOpenElementAgain);
				expect(await screen.findByTestId(contentTestId)).toBeInTheDocument();
			});
		});

		describe('custom hoverPreviewOptions render via feature flag', () => {
			const customContentTestId = 'custom-hover-card-content';

			it('renders custom content instead of default view', async () => {
				await standaloneSetUp(undefined, {
					noFadeDelay: true,
					hoverPreviewOptions: {
						render: () => <div data-testid={customContentTestId}>Custom Content</div>,
					},
				});

				expect(await screen.findByTestId(customContentTestId)).toBeInTheDocument();
				expect(screen.queryByTestId('smart-block-title-resolved-view')).toBeNull();
			});

			it('falls back to default view when render returns null', async () => {
				await standaloneSetUp(undefined, {
					noFadeDelay: true,
					hoverPreviewOptions: {
						render: () => null,
					},
				});

				expect(screen.queryByTestId(customContentTestId)).toBeNull();
				expect(await screen.findByTestId('smart-block-title-resolved-view')).toBeInTheDocument();
			});
		});

		describe('z-index', () => {
			it('renders with defaults z-index', async () => {
				// Legacy only: the z-index is on the portal. The top-layer case is below.
				failGate('platform-dst-top-layer');
				await standaloneSetUp();
				const hoverCard = await screen.findByTestId('hover-card');
				const portal = hoverCard.closest('.atlaskit-portal');
				expect(portal).toHaveStyle('z-index: 510');
			});
			it('renders with provided z-index', async () => {
				// Legacy only: the z-index is on the portal. The top-layer case is below.
				failGate('platform-dst-top-layer');
				await standaloneSetUp(undefined, {
					zIndex: 10,
				});
				const hoverCard = await screen.findByTestId('hover-card');
				const portal = hoverCard.closest('.atlaskit-portal');
				expect(portal).toHaveStyle('z-index: 10');
			});

			it('renders in the top layer, where z-index is not used (top layer)', async () => {
				passGate('platform-dst-top-layer');
				await standaloneSetUp(undefined, {
					zIndex: 10,
				});
				await screen.findByTestId('hover-card');
				// The popover host has the `--container` test id.
				expect(screen.getByTestId('hover-card--container').matches(':popover-open')).toBe(true);
			});
		});

		describe('hide preview via actionOptions prop', () => {
			it('should not show the full screen view action if excluded via actionOptions prop', async () => {
				await standaloneSetUp(undefined, {
					actionOptions: {
						hide: false,
						exclude: [CardAction.PreviewAction],
					},
				});
				const footerBlock = await screen.findByTestId('smart-ai-footer-block-resolved-view');
				expect(footerBlock).toBeTruthy();
				const fullscreenButton = screen.queryByTestId('preview-content-button-wrapper');
				expect(fullscreenButton).toBeFalsy();
			});
		});

		describe('shouldRenderToParent and popupComponent props', () => {
			it('should render popup not in portal when shouldRenderToParent is true', async () => {
				await standaloneSetUp(undefined, {
					shouldRenderToParent: true,
					noFadeDelay: true,
				});

				const hoverCard = await screen.findByTestId('hover-card');
				expect(hoverCard).toBeInTheDocument();
				// When shouldRenderToParent is true, the popup should NOT be in a portal
				expect(hoverCard.closest('.atlaskit-portal')).not.toBeInTheDocument();
			});

			it('should render popup in portal when shouldRenderToParent is false', async () => {
				// Legacy only: the top-layer popup never uses a portal. The top-layer case is below.
				failGate('platform-dst-top-layer');
				await standaloneSetUp(undefined, {
					shouldRenderToParent: false,
					noFadeDelay: true,
				});

				const hoverCard = await screen.findByTestId('hover-card');
				expect(hoverCard).toBeInTheDocument();
				// When shouldRenderToParent is false, the popup should be rendered in a portal
				expect(hoverCard.closest('.atlaskit-portal')).toBeInTheDocument();
			});

			it('should render popup in place, in the top layer, when shouldRenderToParent is false (top layer)', async () => {
				passGate('platform-dst-top-layer');
				await standaloneSetUp(undefined, {
					shouldRenderToParent: false,
					noFadeDelay: true,
				});

				const hoverCard = await screen.findByTestId('hover-card');
				expect(hoverCard.closest('.atlaskit-portal')).not.toBeInTheDocument();
				// The popover host has the `--container` test id.
				expect(screen.getByTestId('hover-card--container').matches(':popover-open')).toBe(true);
			});
		});
	});
});

describe('link functionality in Atlas', () => {
	beforeEach(() => {
		jest.useFakeTimers({ legacyFakeTimers: true });
	});

	afterEach(() => {
		act(() => jest.runAllTimers());
		jest.useRealTimers();
		jest.restoreAllMocks();
	});

	it('should open the title link in same tab when product is Atlas', async () => {
		const testId = 'hover-trigger-test-id';
		await setup({
			testId,
			component: <TestProductComponent testId={testId} />,
			product: 'ATLAS',
		});
		// Need to advance timers to show the hover card
		act(() => {
			jest.advanceTimersByTime(500); // Default hover delay
		});
		const titleBlockLinkElement = await screen.findByTestId('smart-element-link');
		// When target is '_self', the target attribute is not set (defaults to _self)
		expect(titleBlockLinkElement).not.toHaveAttribute('target');
	});
	it('should still render title even when product is not set', async () => {
		const testId = 'hover-trigger-test-id';
		await setup({
			testId,
			component: <TestProductComponent testId={testId} />,
		});
		// Need to advance timers to show the hover card
		act(() => {
			jest.advanceTimersByTime(500); // Default hover delay
		});
		const titleBlockLinkElement = await screen.findByTestId('smart-element-link');
		expect(titleBlockLinkElement).toBeVisible();
	});
});
