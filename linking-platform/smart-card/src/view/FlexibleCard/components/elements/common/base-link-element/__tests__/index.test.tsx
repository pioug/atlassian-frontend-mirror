/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import '@testing-library/jest-dom';
import { css, jsx } from '@compiled/react';

import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render } from '@atlassian/testing-library/testing-library/react';

import { SmartLinkSize, SmartLinkTheme } from '../../../../../../../constants';
import BaseLinkElement from '../index';

describe('Element: Link', () => {
	const testId = 'smart-element-link';
	const text = 'Some title';
	const url = 'https://some.url';

	it('should capture and report a11y violations', async () => {
		const { container } = render(<BaseLinkElement text={text} url={url} />);

		await expect(container).toBeAccessible();
	});

	it('renders element', async () => {
		render(<BaseLinkElement text={text} url={url} />);

		const element = await screen.findByTestId(testId);

		expect(element).toBeTruthy();
		expect(element.getAttribute('data-smart-element-link')).toBeTruthy();
		expect(element).toBeInstanceOf(HTMLAnchorElement);
		expect(element.getAttribute('href')).toBe(url);
		expect(element).toHaveTextContent(text);
	});

	describe('size', () => {
		it.each([
			[
				SmartLinkSize.XLarge,
				'var(--ds-font-heading-medium,normal 653 20px/24px "Atlassian Sans",ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Ubuntu,"Helvetica Neue",sans-serif)',
			],
			[
				SmartLinkSize.Large,
				'var(--ds-font-body,normal 400 14px/20px "Atlassian Sans",ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Ubuntu,"Helvetica Neue",sans-serif)',
			],
			[
				SmartLinkSize.Medium,
				'var(--ds-font-body,normal 400 14px/20px "Atlassian Sans",ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Ubuntu,"Helvetica Neue",sans-serif)',
			],
			[
				SmartLinkSize.Small,
				'var(--ds-font-body-small,normal 400 9pt/1pc "Atlassian Sans",ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Ubuntu,"Helvetica Neue",sans-serif)',
			],
		])('renders element in %s size', async (size: SmartLinkSize, expectedFont) => {
			render(<BaseLinkElement text={text} url={url} size={size} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('font', expectedFont);
			expect(element).toHaveCompiledCss('font-weight', 'var(--ds-font-weight-regular,400)');
		});
	});

	describe('maxLines', () => {
		it('renders with default two maxLines', async () => {
			render(<BaseLinkElement text={text} url={url} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('-webkit-line-clamp', '2');
		});

		it('renders element to two lines when maxLines exceeds maximum', async () => {
			render(<BaseLinkElement text={text} url={url} maxLines={10} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('-webkit-line-clamp', '2');
		});

		it('renders element to one lines when maxLines belows minimum', async () => {
			render(<BaseLinkElement text={text} url={url} maxLines={-10} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('-webkit-line-clamp', '1');
		});
	});

	describe('theme', () => {
		it('renders with default theme', async () => {
			render(<BaseLinkElement text={text} url={url} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('color', 'var(--ds-link,#1868db)');
		});

		it(`renders with ${SmartLinkTheme.Link} theme`, async () => {
			render(<BaseLinkElement text={text} url={url} theme={SmartLinkTheme.Link} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('color', 'var(--ds-link,#1868db)');
		});

		it(`renders with ${SmartLinkTheme.Black} theme`, async () => {
			render(<BaseLinkElement text={text} url={url} theme={SmartLinkTheme.Black} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('color', 'var(--ds-text-subtle,#505258)');
			expect(element).toHaveCompiledCss('font-weight', 'var(--ds-font-weight-regular,400)');
		});
	});

	describe('truncate', () => {
		it('truncates with break-word when text contains whitespace', async () => {
			render(<BaseLinkElement text="This is a sentence." url={url} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('word-break', 'break-word');
		});

		it('truncates with break-all when text does not contain whitespace', async () => {
			render(
				<BaseLinkElement text="https://product-fabric.atlassian.net/browse/EDM-3050" url={url} />,
			);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveCompiledCss('word-break', 'break-all');
		});
	});

	describe('renders with tooltip', () => {
		beforeEach(() => {
			jest.useFakeTimers({ legacyFakeTimers: true });
		});

		afterEach(() => {
			jest.useRealTimers();
		});

		it('shows tooltip on hover by default', async () => {
			render(<BaseLinkElement text={text} url={url} />);

			const element = await screen.findByTestId(testId);
			fireEvent.mouseOver(element);
			jest.runAllTimers();
			const tooltip = await screen.findByTestId(`${testId}-tooltip`);

			expect(tooltip).toBeInTheDocument();
			expect(tooltip).toHaveTextContent(text);
		});

		it('shows tooltip on hover when hideTooltip is false', async () => {
			render(<BaseLinkElement hideTooltip={false} text={text} url={url} />);

			const element = await screen.findByTestId(testId);
			fireEvent.mouseOver(element);
			jest.runAllTimers();
			const tooltip = await screen.findByTestId(`${testId}-tooltip`);

			expect(tooltip).toBeInTheDocument();
			expect(tooltip).toHaveTextContent(text);
		});

		it('shows tooltipContent instead of the text on hover', async () => {
			render(<BaseLinkElement text={text} tooltipContent="Custom tooltip" url={url} />);

			const element = await screen.findByTestId(testId);
			fireEvent.mouseOver(element);
			jest.runAllTimers();
			const tooltip = await screen.findByTestId(`${testId}-tooltip`);

			expect(tooltip).toHaveTextContent('Custom tooltip');
		});

		it('does not show tooltip on hover when hideTooltip is true', async () => {
			render(<BaseLinkElement hideTooltip={true} text={text} url={url} />);

			const element = await screen.findByTestId(testId);
			fireEvent.mouseOver(element);
			jest.runAllTimers();
			const tooltip = screen.queryByTestId(`${testId}-tooltip`);

			expect(tooltip).not.toBeInTheDocument();
		});
	});

	it('renders with override css', async () => {
		const overrideCss = css({
			backgroundColor: 'blue',
		});
		render(<BaseLinkElement css={overrideCss} text={text} url={url} />);

		const element = await screen.findByTestId(testId);

		expect(element).toHaveCompiledCss('background-color', 'blue');
	});

	describe('target', () => {
		it('should capture and report a11y violations', async () => {
			const { container } = render(<BaseLinkElement text={text} url={url} target="_self" />);

			await expect(container).toBeAccessible();
		});

		it('does not set target attribute when target is _self', async () => {
			render(<BaseLinkElement text={text} url={url} target="_self" />);

			const element = await screen.findByTestId(testId);

			expect(element).not.toHaveAttribute('target');
		});

		it('defaults the target attribute to be _blank', async () => {
			render(<BaseLinkElement text={text} url={url} />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveAttribute('target', '_blank');
		});

		it('respects the target attribute when it is set', async () => {
			render(<BaseLinkElement text={text} url={url} target="_parent" />);

			const element = await screen.findByTestId(testId);

			expect(element).toHaveAttribute('target', '_parent');
		});
	});
});
