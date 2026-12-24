import React, { useEffect } from 'react';

import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';

import { CardErrorBoundary } from '../../../../react/nodes/fallback';

describe('Renderer - React/Nodes/Fallback', () => {
	const FakeExplodingComponent = () => {
		useEffect(() => {
			throw new Error('KABOOOM!');
		}, []);

		return <></>;
	};
	const MockedUnsupportedInline = () => <div>Unsupported Inline</div>;
	const MockedChildren = () => <div>Rendered Children</div>;
	const url = 'https://extranet.atlassian.com/pages/viewpage.action?pageId=3088533424';

	beforeEach(() => {
		global.console.error = jest.fn();
	});

	it.each([true, false])('renders healthy children for isDatasource=%s', (isDatasource) => {
		render(
			<CardErrorBoundary
				isDatasource={isDatasource}
				url={url}
				unsupportedComponent={MockedUnsupportedInline}
			>
				<MockedChildren />
			</CardErrorBoundary>,
		);

		expect(screen.getByText('Rendered Children')).toBeVisible();
		expect(screen.queryByRole('link')).not.toBeInTheDocument();
	});

	it('should render url if error occurs when datasource is not present and url is present', () => {
		render(
			<CardErrorBoundary
				url={url}
				unsupportedComponent={MockedUnsupportedInline}
				isDatasource={false}
			>
				<MockedChildren />
				<FakeExplodingComponent />
			</CardErrorBoundary>,
		);

		expect(
			screen.getByRole('link', {
				name: url,
			}),
		).toBeVisible();
		expect(screen.queryByText('Rendered Children')).not.toBeInTheDocument();
	});

	it('should render unsupportedComponent if error occurs, when url is not present', () => {
		render(
			<CardErrorBoundary unsupportedComponent={MockedUnsupportedInline}>
				<MockedChildren />
				<FakeExplodingComponent />
			</CardErrorBoundary>,
		);

		expect(screen.getByText('Unsupported Inline')).toBeVisible();
		expect(screen.queryByRole('link')).not.toBeInTheDocument();
	});

	it('should render url if error occurs and click on anchor should trigger onClick callback, when url is present', async () => {
		const mockedOnClick = jest.fn();
		render(
			<CardErrorBoundary
				onClick={mockedOnClick}
				url={url}
				unsupportedComponent={MockedUnsupportedInline}
			>
				<MockedChildren />
				<FakeExplodingComponent />
			</CardErrorBoundary>,
		);

		await userEvent.click(
			screen.getByRole('link', {
				name: url,
			}),
		);

		expect(mockedOnClick).toHaveBeenCalledTimes(1);
	});

	it('should render Link component', () => {
		render(
			<CardErrorBoundary url={url} unsupportedComponent={MockedUnsupportedInline}>
				<MockedChildren />
				<FakeExplodingComponent />
			</CardErrorBoundary>,
		);

		const link = screen.getByRole('link', { name: url });
		expect(link).toBeVisible();
		expect(link).toHaveAttribute('href', url);
		expect(link.tagName).toBe('A');
	});

	describe('Link External Icon rendering for fallback link', () => {
		it('should set target and rel attributes when onSetLinkTarget returns _blank', () => {
			const mockOnSetLinkTarget = jest.fn().mockReturnValue('_blank');

			render(
				<CardErrorBoundary
					url={url}
					onSetLinkTarget={mockOnSetLinkTarget}
					unsupportedComponent={MockedUnsupportedInline}
				>
					<MockedChildren />
					<FakeExplodingComponent />
				</CardErrorBoundary>,
			);

			const link = screen.getByRole('link');
			expect(link).toHaveAttribute('target', '_blank');
			expect(link).toHaveAttribute('rel', 'noreferrer noopener');
			expect(mockOnSetLinkTarget).toHaveBeenCalledWith(url);
		});

		it('should not set target and rel attributes when onSetLinkTarget returns undefined', () => {
			const mockOnSetLinkTarget = jest.fn().mockReturnValue(undefined);

			render(
				<CardErrorBoundary
					url={url}
					onSetLinkTarget={mockOnSetLinkTarget}
					unsupportedComponent={MockedUnsupportedInline}
				>
					<MockedChildren />
					<FakeExplodingComponent />
				</CardErrorBoundary>,
			);

			const link = screen.getByRole('link', { name: url });
			expect(link).not.toHaveAttribute('target');
			expect(link).not.toHaveAttribute('rel');
		});

		it('should handle onSetLinkTarget throwing error gracefully', () => {
			const mockOnSetLinkTarget = jest.fn().mockImplementation(() => {
				throw new Error('URL parsing failed');
			});

			render(
				<CardErrorBoundary
					url={url}
					onSetLinkTarget={mockOnSetLinkTarget}
					unsupportedComponent={MockedUnsupportedInline}
				>
					<MockedChildren />
					<FakeExplodingComponent />
				</CardErrorBoundary>,
			);

			const link = screen.getByRole('link', { name: url });
			expect(link).toBeVisible();
			expect(link).not.toHaveAttribute('target');
			expect(link).not.toHaveAttribute('rel');
		});
	});
});
