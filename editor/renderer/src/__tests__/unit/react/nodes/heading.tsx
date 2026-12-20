const mockCopyTextToClipboard = jest.fn();
jest.mock('../../../../react/utils/clipboard', () => {
	const module = jest.requireActual('../../../../react/utils/clipboard');
	return {
		...module,
		copyTextToClipboard: (text: string) => mockCopyTextToClipboard(text),
	};
});
jest.mock('@atlaskit/react-ufo/interaction-metrics', () => ({
	abortAll: jest.fn(),
}));

import React from 'react';

import { fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
import { abortAll } from '@atlaskit/react-ufo/interaction-metrics';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import AnalyticsContext from '../../../../analytics/analyticsContext';
import { ReactSerializer } from '../../../../entry-points/serializer-default';
import type { HeadingLevels } from '../../../../react/nodes/heading';
import Heading from '../../../../react/nodes/heading';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('<Heading />', () => {
	const serialiser = new ReactSerializer({});
	const fireAnalyticsEvent = jest.fn();

	afterEach(() => {
		jest.clearAllMocks();
	});

	test.each([1, 2, 3, 4, 5, 6])('should wrap content with <h%s>-tag', (headingLevel) => {
		const { container } = renderWithIntl(
			<Heading
				level={headingLevel as HeadingLevels}
				headingId={`This-is-a-Heading-${headingLevel}`}
				showAnchorLink={true}
				dataAttributes={{
					'data-renderer-start-pos': 0,
				}}
				nodeType="heading"
				marks={[]}
				serializer={serialiser}
			>
				This is a Heading {headingLevel}
			</Heading>,
		);

		const headingElement = container.querySelector(`h${headingLevel}`);

		expect(headingElement).toBeInTheDocument();
		expect(headingElement).toHaveAttribute('id', `This-is-a-Heading-${headingLevel}`);
	});

	describe('When showAnchorLink is set to false', () => {
		const renderHeadingWithoutAnchor = () =>
			renderWithIntl(
				<Heading
					level={1}
					headingId={'This-is-a-Heading-1'}
					showAnchorLink={false}
					dataAttributes={{
						'data-renderer-start-pos': 0,
					}}
					nodeType="heading"
					marks={[]}
					serializer={serialiser}
				>
					This is a Heading 1
				</Heading>,
			);

		it('does not render heading anchor', () => {
			const screen = renderHeadingWithoutAnchor();

			expect(screen.queryByTestId('anchor-button')).not.toBeInTheDocument();
		});
	});

	const HeadingWithAnchorNext = () => {
		return (
			<AnalyticsContext.Provider
				value={{
					fireAnalyticsEvent: fireAnalyticsEvent,
				}}
			>
				<Heading
					level={1}
					headingId="This-is-a-Heading-1"
					showAnchorLink={true}
					dataAttributes={{
						'data-renderer-start-pos': 0,
					}}
					nodeType="heading"
					marks={[]}
					serializer={serialiser}
				>
					This is a Heading 1
				</Heading>
			</AnalyticsContext.Provider>
		);
	};

	describe('When click on copy anchor link button', () => {
		afterEach(() => {
			mockCopyTextToClipboard.mockClear();
		});

		it('should call "fireAnalyticsEvent" with correct event data', async () => {
			const screen = renderWithIntl(<HeadingWithAnchorNext />);
			const headingAnchors = screen.getAllByTestId('anchor-button');
			// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
			await userEvent.click(headingAnchors[0]);
			expect(fireAnalyticsEvent).toHaveBeenCalledWith({
				action: 'clicked',
				actionSubject: 'button',
				actionSubjectId: 'headingAnchorLink',
				eventType: 'ui',
			});
		});

		it('Should call "copyTextToClipboard" with correct param', async () => {
			const screen = renderWithIntl(<HeadingWithAnchorNext />);
			const headingAnchors = screen.getAllByTestId('anchor-button');
			// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
			await userEvent.click(headingAnchors[0]);
			expect(mockCopyTextToClipboard).toHaveBeenCalledWith('http://localhost/#This-is-a-Heading-1');
		});

		it('Should call "copyTextToClipboard" with correct hash replaced and query params cleared', async () => {
			jsdom.reconfigure({
				url: 'http://localhost/some-path?focusedCommentId=123#some-other-link',
			});
			const screen = renderWithIntl(<HeadingWithAnchorNext />);
			const headingAnchors = screen.getAllByTestId('anchor-button');
			// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
			await userEvent.click(headingAnchors[0]);
			expect(mockCopyTextToClipboard).toHaveBeenCalledWith(
				'http://localhost/some-path#This-is-a-Heading-1',
			);
		});

		describe('when allowHeadingAnchorLinks.getHeadingLink is provided', () => {
			const HeadingWithCustomLinkBuilder = ({
				getHeadingLink,
			}: {
				getHeadingLink: (headingId: string) => string;
			}) => {
				return (
					<AnalyticsContext.Provider
						value={{
							fireAnalyticsEvent,
						}}
					>
						<Heading
							level={1}
							headingId="This-is-a-Heading-1"
							showAnchorLink={true}
							allowHeadingAnchorLinks={{
								getHeadingLink,
							}}
							dataAttributes={{
								'data-renderer-start-pos': 0,
							}}
							nodeType="heading"
							marks={[]}
							serializer={serialiser}
						>
							This is a Heading 1
						</Heading>
					</AnalyticsContext.Provider>
				);
			};

			it('should copy the URL returned by getHeadingLink instead of the current page URL', async () => {
				const getHeadingLink = jest.fn((headingId) => `https://example.com/wiki/page#${headingId}`);
				const screen = renderWithIntl(
					<HeadingWithCustomLinkBuilder getHeadingLink={getHeadingLink} />,
				);
				const headingAnchors = screen.getAllByTestId('anchor-button');
				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
				await userEvent.click(headingAnchors[0]);
				expect(getHeadingLink).toHaveBeenCalledWith('This-is-a-Heading-1');
				expect(mockCopyTextToClipboard).toHaveBeenCalledWith(
					'https://example.com/wiki/page#This-is-a-Heading-1',
				);
			});

			it('should fall back to the current page URL when getHeadingLink returns null', async () => {
				jsdom.reconfigure({ url: 'http://localhost/some-path' });
				const getHeadingLink = jest.fn(() => null as unknown as string);
				const screen = renderWithIntl(
					<HeadingWithCustomLinkBuilder getHeadingLink={getHeadingLink} />,
				);
				const headingAnchors = screen.getAllByTestId('anchor-button');
				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
				await userEvent.click(headingAnchors[0]);
				expect(getHeadingLink).toHaveBeenCalledWith('This-is-a-Heading-1');
				expect(mockCopyTextToClipboard).toHaveBeenCalledWith(
					'http://localhost/some-path#This-is-a-Heading-1',
				);
			});

			it('should fall back to the current page URL when getHeadingLink returns undefined', async () => {
				jsdom.reconfigure({ url: 'http://localhost/some-path' });
				const getHeadingLink = jest.fn(() => undefined as unknown as string);
				const screen = renderWithIntl(
					<HeadingWithCustomLinkBuilder getHeadingLink={getHeadingLink} />,
				);
				const headingAnchors = screen.getAllByTestId('anchor-button');
				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
				await userEvent.click(headingAnchors[0]);
				expect(mockCopyTextToClipboard).toHaveBeenCalledWith(
					'http://localhost/some-path#This-is-a-Heading-1',
				);
			});

			it('should still fire the analytics event when using the custom link builder', async () => {
				const getHeadingLink = jest.fn(() => 'https://example.com/page#h');
				const screen = renderWithIntl(
					<HeadingWithCustomLinkBuilder getHeadingLink={getHeadingLink} />,
				);
				const headingAnchors = screen.getAllByTestId('anchor-button');
				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
				await userEvent.click(headingAnchors[0]);
				expect(fireAnalyticsEvent).toHaveBeenCalledWith({
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'headingAnchorLink',
					eventType: 'ui',
				});
			});
		});
	});

	it('renders a single accessible heading anchor outside the heading when showAnchorLink is true and headingId is provided', () => {
		const reactSerializer = new ReactSerializer({});
		const screen = renderWithIntl(
			<Heading
				level={1}
				headingId="heading-id"
				showAnchorLink
				dataAttributes={{ 'data-renderer-start-pos': 1 }}
				marks={[]}
				nodeType=""
				serializer={reactSerializer}
			/>,
		);

		const headingAnchors = screen.getAllByTestId('anchor-button');
		expect(headingAnchors.length).toBe(1);
		expect(headingAnchors[0]).toHaveAttribute('aria-hidden', 'false');
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		expect(screen.getByRole('heading')).not.toContainElement(headingAnchors[0]);
		expect(screen.queryByTestId('visually-hidden-heading-anchor')).not.toBeInTheDocument();
	});

	it('should fire AbortAll function, if user hover over the heading', async () => {
		const reactSerializer = new ReactSerializer({});
		const screen = renderWithIntl(
			<Heading
				level={1}
				headingId="heading-id"
				showAnchorLink
				dataAttributes={{ 'data-renderer-start-pos': 1 }}
				marks={[]}
				nodeType=""
				serializer={reactSerializer}
			/>,
		);
		const heading = await screen.findByRole('heading');
		fireEvent.mouseEnter(heading);
		expect(abortAll).toHaveBeenCalledWith('new_interaction');
		fireEvent.mouseEnter(heading);
		expect(abortAll).toHaveBeenCalledTimes(1);
	});

	it('should render data-as-inline attribute when asInline is on', async () => {
		const reactSerializer = new ReactSerializer({});
		const screen = renderWithIntl(
			<Heading
				level={1}
				headingId="heading-id"
				dataAttributes={{ 'data-renderer-start-pos': 1 }}
				marks={[]}
				nodeType=""
				serializer={reactSerializer}
				asInline="on"
			>
				Inline Heading
			</Heading>,
		);

		const heading = await screen.findByRole('heading');
		expect(heading).toHaveAttribute('data-as-inline', 'on');
	});

	it('should not render data-as-inline attribute when asInline is not provided', async () => {
		const reactSerializer = new ReactSerializer({});
		const screen = renderWithIntl(
			<Heading
				level={1}
				headingId="heading-id"
				dataAttributes={{ 'data-renderer-start-pos': 1 }}
				marks={[]}
				nodeType=""
				serializer={reactSerializer}
			>
				Regular Heading
			</Heading>,
		);

		const heading = await screen.findByRole('heading');
		expect(heading).not.toHaveAttribute('data-as-inline');
	});
});
