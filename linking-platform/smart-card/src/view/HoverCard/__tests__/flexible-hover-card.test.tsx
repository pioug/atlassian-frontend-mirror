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

import type {
	LinkProviderCustomHoverProps,
	LinkProviderPluginResolver,
} from '@atlaskit/link-provider/types';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, waitFor } from '@atlassian/testing-library/testing-library/react';

import { closeOpenEmbedModal } from '../../../__tests__/__utils__/unit-helpers';
import { ActionName, ElementName } from '../../../constants';
import { Card, type CardAppearance } from '../../Card';
import { default as TitleBlock } from '../../FlexibleCard/components/blocks/title-block';
import { mockConfluenceResponse } from './__mocks__/mocks';
import { analyticsTests } from './common/analytics.test-utils';
import {
	forbiddenViewTests,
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

describe('hover card over flexible smart links', () => {
	const hoverCardTestId = 'hover-card';
	const triggerTestId = 'smart-block-title-resolved-view';
	const secondaryChildTestId = 'smart-element-icon';

	beforeEach(() => {
		jest.useFakeTimers({ legacyFakeTimers: true });
		mockIntersectionObserver();
		act(() => jest.runAllTimers());
		jest.restoreAllMocks();
	});

	afterEach(async () => {
		await closeOpenEmbedModal();
		jest.useRealTimers();
	});

	const appearance = 'block' as const;
	const noop = () => {};
	const children = (
		<TitleBlock
			actions={[
				{ name: ActionName.EditAction, onClick: noop },
				{ name: ActionName.DeleteAction, onClick: noop },
				{ name: ActionName.CustomAction, onClick: noop, content: 'custom' },
			]}
			metadata={[{ name: ElementName.AuthorGroup }]}
		/>
	);

	const hoverAndVerify = async (
		{ element: trigger, event }: Awaited<ReturnType<typeof setup>>,
		hoverCardTestId: string,
		testId: string,
		expectToBeInTheDocument: boolean,
	) => {
		await event.unhover(trigger);
		act(() => {
			jest.runAllTimers();
		});
		// The top-layer hover card unmounts after its exit settles, after the timers above.
		await waitFor(() => expect(screen.queryByTestId(hoverCardTestId)).not.toBeInTheDocument());

		const element = await screen.findByTestId(testId);
		expect(element).toBeInTheDocument();

		await event.hover(element);

		if (expectToBeInTheDocument) {
			expect(await screen.findByTestId(hoverCardTestId)).toBeInTheDocument();
		} else {
			expect(screen.queryByTestId(hoverCardTestId)).not.toBeInTheDocument();
		}
	};

	const clickMoreActionAndVerifyNotToBeInDocument = async (
		{ element: trigger, event }: Awaited<ReturnType<typeof setup>>,
		hoverCardTestId: string,
		testId: string,
	) => {
		await event.hover(trigger);
		await event.unhover(trigger);

		const moreButton = await screen.findByTestId('action-group-more-button');
		await event.click(moreButton);

		const element = await screen.findByTestId(testId);
		expect(element).toBeInTheDocument();

		await event.hover(element);
		await event.hover(element);

		expect(screen.queryByTestId(hoverCardTestId)).not.toBeInTheDocument();
	};

	const setupComponent = (setupProps?: SetUpParams) =>
		setup({
			testId: triggerTestId,
			...setupProps,
			extraCardProps: {
				appearance: 'block' as CardAppearance,
				children: children,
				...setupProps?.extraCardProps,
			},
		});

	const testConfig = {
		testIds: {
			unauthorizedTestId: 'smart-block-title-errored-view',
			secondaryChildTestId: secondaryChildTestId,
			erroredTestId: 'smart-block-title-errored-view',
		},
	};

	describe('shared custom hover', () => {
		const Preview = ({ onDismiss }: LinkProviderCustomHoverProps) => (
			<button onClick={onDismiss}>Custom project preview</button>
		);
		const getRenderer = jest.fn(() => Preview);
		const plugins: LinkProviderPluginResolver = {
			resolve: () => ({ customHover: { getRenderer } }),
		};

		beforeEach(() => {
			jest.useFakeTimers();
			getRenderer.mockClear();
		});

		it('renders custom content for a flexible block card without changing its title', async () => {
			passGate('rovo_smartlink_enable_inferred_project_hover');
			const result = await setupComponent({ plugins });
			await hoverAndVerify(result, hoverCardTestId, 'smart-element-link', true);
			const link = screen.getByTestId('smart-element-link');
			expect(await screen.findByRole('button', { name: 'Custom project preview' })).toBeVisible();
			expect(link).toHaveTextContent(mockConfluenceResponse.data.name);
		});

		it('retains the standard hover when the custom-hover gate is off', async () => {
			failGate('rovo_smartlink_enable_inferred_project_hover');
			const result = await setupComponent({ plugins });
			await hoverAndVerify(result, hoverCardTestId, 'smart-element-link', true);
			expect(await screen.findByTestId(hoverCardTestId)).toBeVisible();
			expect(
				screen.queryByRole('button', { name: 'Custom project preview' }),
			).not.toBeInTheDocument();
			expect(getRenderer).not.toHaveBeenCalled();
		});

		it('focuses custom content opened with Space and restores link focus on Escape', async () => {
			passGate('rovo_smartlink_enable_inferred_project_hover');
			const { element, event } = await setupComponent({
				plugins,
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});
			await event.unhover(element);
			act(() => jest.advanceTimersByTime(1000));
			const link = screen.getByTestId('smart-element-link');
			act(() => link.focus());
			await event.keyboard(' ');
			act(() => jest.advanceTimersByTime(1000));
			expect(
				await screen.findByRole('group', { name: mockConfluenceResponse.data.name }),
			).toHaveFocus();
			await event.tab();
			expect(screen.getByRole('button', { name: 'Custom project preview' })).toHaveFocus();
			await event.keyboard('{Escape}');
			act(() => jest.advanceTimersByTime(1000));
			expect(link).toHaveFocus();
		});

		it('honors explicit caller hover overrides ahead of the shared plugin', async () => {
			passGate('rovo_smartlink_enable_inferred_project_hover');
			const result = await setupComponent({
				plugins,
				extraCardProps: {
					hoverPreviewOptions: { render: () => <span>Caller preview</span> },
				},
			});
			await hoverAndVerify(result, hoverCardTestId, 'smart-element-link', true);
			expect(await screen.findByText('Caller preview')).toBeVisible();
			expect(getRenderer).not.toHaveBeenCalled();
		});
	});

	describe('hover card view', () => {
		it.each<[string, boolean]>([
			['smart-element-link', true],
			['smart-element-icon', false], // icon (outside element group)
			['smart-element-avatar-group', false], // avatar group (metadata inside element group)
			['smart-action-edit-action', false],
			['action-group-more-button', false],
		])('renders correct view of hover card for %s', async (testId, expectToBeInTheDocument) => {
			const renderResult = await setupComponent({
				extraCardProps: { appearance, children },
				testId: triggerTestId,
			});

			await hoverAndVerify(renderResult, hoverCardTestId, testId, expectToBeInTheDocument);
			await clickMoreActionAndVerifyNotToBeInDocument(renderResult, hoverCardTestId, testId);
		});

		it.each<string>([
			'smart-element-link',
			'smart-element-icon',
			'smart-element-avatar-group', // icon (outside element group)
			'smart-action-edit-action', // avatar group (metadata inside element group)
			'action-group-more-button',
		])('does not render hover card with testId = %s', async (testId) => {
			const renderResult = await setupComponent({
				extraCardProps: {
					appearance,
					children,
					showHoverPreview: false,
				},
				testId: 'smart-links-container',
			});

			await hoverAndVerify(renderResult, hoverCardTestId, testId, false);
			await clickMoreActionAndVerifyNotToBeInDocument(renderResult, hoverCardTestId, testId);
		});

		it('does not render hover card when hover over action and then leave the flexible card', async () => {
			const renderResult = await setupComponent({
				extraCardProps: { appearance, children },
				testId: triggerTestId,
				userEventOptions: userEventOptionsWithAdvanceTimers,
			});
			const { event } = renderResult;

			await hoverAndVerify(renderResult, hoverCardTestId, 'smart-element-link', true);
			await hoverAndVerify(renderResult, hoverCardTestId, 'smart-action-edit-action', false);
			const link = await screen.findByTestId('smart-element-link');
			fireEvent.mouseMove(link);
			const wrapper = await screen.findByTestId('smart-links-container-hover-card-wrapper');
			await event.unhover(wrapper);

			// move time forward to when canOpen is change but hideCard isn't triggered yet
			jest.advanceTimersByTime(101);

			expect(screen.queryByTestId(hoverCardTestId)).not.toBeInTheDocument();
		});
	});

	describe('event propagation', () => {
		const renderComponent = async (params: Parameters<typeof setupEventPropagationTest>[0]) => {
			const testId = 'hover-card-trigger-wrapper';
			const component = (
				<Card appearance="block" showHoverPreview={true} url="https://some.url">
					<TitleBlock />
				</Card>
			);

			return await setupEventPropagationTest({
				component,
				testId,
				...params,
			});
		};

		it('does not propagate event to parent when clicking inside hover card content on a flexui link', async () => {
			const mockOnClick = jest.fn();
			const { event } = await renderComponent({
				mockOnClick,
			});

			const metadataBlock = await screen.findAllByTestId('smart-block-metadata-resolved-view');
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await event.click(metadataBlock[0]);

			const copyLinkButton = await screen.findByTestId('smart-action-copy-link-action');
			await event.click(copyLinkButton);

			expect(mockOnClick).not.toHaveBeenCalled();
		});

		it('propagates event to parent when clicking on trigger element', async () => {
			const mockOnClick = jest.fn();
			const { element, event } = await renderComponent({ mockOnClick });

			await event.click(element);

			expect(mockOnClick).toHaveBeenCalled();
		});
	});

	describe('Common tests', () => {
		runCommonHoverCardTests((setupProps?: SetUpParams) => setupComponent(setupProps), testConfig);
		forbiddenViewTests((setupProps?: SetUpParams) =>
			setupComponent({
				...setupProps,
				extraCardProps: { showHoverPreview: true },
				testId: 'smart-block-title-errored-view',
			}),
		);
		unauthorizedViewTests((setupProps?: SetUpParams) =>
			setupComponent({
				...setupProps,
				extraCardProps: { showHoverPreview: true },
				testId: 'smart-block-title-errored-view',
			}),
		);
		analyticsTests((setupProps?: SetUpParams) => setupComponent(setupProps), {
			display: 'flexible',
			isAnalyticsContextResolvedOnHover: true,
		});
	});

	describe('snippet renderer', () => {
		it('sets enableSnippetRenderer to true by default', async () => {
			const renderResult = await setupComponent({
				extraCardProps: {
					ui: { enableSnippetRenderer: true },
				},
			});
			await renderResult.event.hover(renderResult.element);

			const hoverCard = await screen.findByTestId(hoverCardTestId);
			expect(hoverCard).toBeInTheDocument();
		});

		it('can disable enableSnippetRenderer when explicitly set to false', async () => {
			const renderResult = await setupComponent({
				extraCardProps: {
					ui: { enableSnippetRenderer: false },
				},
			});
			await renderResult.event.hover(renderResult.element);

			const hoverCard = await screen.findByTestId(hoverCardTestId);
			expect(hoverCard).toBeInTheDocument();
		});

		it('should capture and report a11y violations', async () => {
			const { container } = await setupComponent({
				extraCardProps: {
					ui: { enableSnippetRenderer: false },
				},
			});
			await expect(container).toBeAccessible();
		});
	});
});
