import React from 'react';

import { render, screen } from '@testing-library/react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { calculateTruncation } from '../../calculateTruncation';
import { Truncate } from '../../Truncate';
import { type TruncateProps } from '../../truncateTextTypes';

const setupRTL = (props: TruncateProps) => render(<Truncate {...props} />);

describe('TruncateText', () => {
	describe('Text Calculation', () => {
		it('it should not truncate text when enough size', async () => {
			const output = calculateTruncation('1234567890.ext', 14, 0);
			expect(output.left).toEqual(output.right);

			await expect(document.body).toBeAccessible();
		});

		it('it should truncate text when required', async () => {
			const output = calculateTruncation('1234567890.ext', 5, 4);
			expect(output.left).toEqual('1234567890'); // everything before 4 chars from end
			expect(output.right).toEqual('.ext'); // 4 chars from text end

			await expect(document.body).toBeAccessible();
		});
	});

	describe('Truncate Component', () => {
		beforeEach(() => failGate('wiv_attachments_names_keep_spaces'));

		it('it should create left and right elements when required', async () => {
			setupRTL({
				text: '1234567890.ext',
				startFixedChars: 5,
				endFixedChars: 4,
			});

			expect(await screen.findByTestId('truncate-left')).toHaveTextContent('1234567890');
			expect(await screen.findByTestId('truncate-right')).toHaveTextContent('.ext');

			await expect(document.body).toBeAccessible();
		});
	});

	describe('Truncate Component white space at the split', () => {
		const gate = 'wiv_attachments_names_keep_spaces';

		const renderParts = (props: TruncateProps) => {
			setupRTL(props);
			return {
				left: screen.getByTestId('truncate-left'),
				right: screen.getByTestId('truncate-right'),
			};
		};

		describe('with the gate off', () => {
			beforeEach(() => failGate(gate));

			it('collapses the white space of both parts, as before', () => {
				const { left, right } = renderParts({
					text: 'Jira product page',
					startFixedChars: 4,
					endFixedChars: 5,
				});

				expect(left.textContent).toBe('Jira product');
				expect(right.textContent).toBe(' page');
				expect(left).toHaveCompiledCss('white-space', 'nowrap');
				expect(right).toHaveCompiledCss('white-space', 'nowrap');
			});

			it('passes the text through unchanged', () => {
				const { left, right } = renderParts({
					text: ' Jira  product page.pdf',
					startFixedChars: 4,
					endFixedChars: 8,
				});

				expect(left.textContent).toBe(' Jira  product ');
				expect(right.textContent).toBe('page.pdf');
			});
		});

		describe('with the gate on', () => {
			beforeEach(() => passGate(gate));

			it('keeps a space that starts the right part', async () => {
				const { left, right } = renderParts({
					text: 'Jira product page',
					startFixedChars: 4,
					endFixedChars: 5,
				});

				expect(left.textContent).toBe('Jira product');
				expect(right.textContent).toBe(' page');
				expect(left).toHaveCompiledCss('white-space', 'pre');
				expect(right).toHaveCompiledCss('white-space', 'pre');

				await expect(document.body).toBeAccessible();
			});

			it('keeps a space that ends the left part', () => {
				const { left, right } = renderParts({
					text: 'Jira product page.pdf',
					startFixedChars: 4,
					endFixedChars: 8,
				});

				expect(left.textContent).toBe('Jira product ');
				expect(right.textContent).toBe('page.pdf');
				expect(left).toHaveCompiledCss('white-space', 'pre');
				expect(right).toHaveCompiledCss('white-space', 'pre');
			});

			it('shows runs of white space as one space and drops it at either end, as CSS did', () => {
				const { left, right } = renderParts({
					text: '  Jira \t product\n page.pdf ',
					startFixedChars: 4,
					endFixedChars: 8,
				});

				expect(left.textContent).toBe('Jira product ');
				expect(right.textContent).toBe('page.pdf');
			});

			it('renders a name with no space at the split unchanged', () => {
				const { left, right } = renderParts({
					text: '1234567890.ext',
					startFixedChars: 5,
					endFixedChars: 4,
				});

				expect(left.textContent).toBe('1234567890');
				expect(right.textContent).toBe('.ext');
			});

			it('keeps the placeholder space of an unsplit name collapsed', () => {
				const { left, right } = renderParts({ text: 'a b.pdf' });

				expect(left.textContent).toBe('a b.pdf');
				expect(right.textContent).toBe(' ');
				expect(left).toHaveCompiledCss('white-space', 'nowrap');
				expect(right).toHaveCompiledCss('white-space', 'nowrap');
			});
		});
	});
});
