import React from 'react';

import { render, screen } from '@testing-library/react';

import { skipA11yAudit } from '@af/accessibility-testing/skip-a11y-audit';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import ProgressBar from '../../components/progress-bar';

const GATE = 'platform-dst-progress-bar-stop-dot';
const testId = 'progress-bar';

const query = (part: string) => screen.queryByTestId(`${testId}--${part}`);

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('Progress bar stop dot', () => {
	beforeEach(() => {
		skipA11yAudit();
	});

	describe('gate off', () => {
		beforeEach(() => {
			failGate(GATE);
		});

		it('renders no dots or separate track', () => {
			render(<ProgressBar value={0.5} />);
			expect(query('end-dot')).not.toBeInTheDocument();
			expect(query('start-dot')).not.toBeInTheDocument();
			expect(query('track')).not.toBeInTheDocument();
		});
	});

	describe('gate on', () => {
		beforeEach(() => {
			passGate(GATE);
		});

		it('shows both dots and no bar at 0', () => {
			render(<ProgressBar value={0} />);
			expect(query('start-dot')).toBeInTheDocument();
			expect(query('end-dot')).toBeInTheDocument();
			expect(query('bar')).not.toBeInTheDocument();
			expect(query('track')).toBeInTheDocument();
		});

		it('shows the bar, track and end dot part way', () => {
			render(<ProgressBar value={0.5} />);
			expect(query('start-dot')).not.toBeInTheDocument();
			expect(query('end-dot')).toBeInTheDocument();
			expect(query('track')).toBeInTheDocument();
			expect(query('bar')?.style.getPropertyValue('--ds-progress-bar-value')).toBe('50%');
		});

		it('keeps the end dot just before 100%', () => {
			render(<ProgressBar value={0.99} />);
			expect(query('end-dot')).toBeInTheDocument();
			expect(query('bar')?.style.getPropertyValue('--ds-progress-bar-value')).toBe('99%');
		});

		it('fills the whole bar with no dot or track at 1', () => {
			render(<ProgressBar value={1} />);
			expect(query('bar')).toHaveStyle({ width: '100%' });
			expect(query('end-dot')).not.toBeInTheDocument();
			expect(query('start-dot')).not.toBeInTheDocument();
			expect(query('track')).not.toBeInTheDocument();
		});

		it('clamps values above 1 and below 0', () => {
			const { rerender } = render(<ProgressBar value={1.5} />);
			expect(query('bar')).toHaveStyle({ width: '100%' });
			rerender(<ProgressBar value={-1} />);
			expect(query('bar')).not.toBeInTheDocument();
			expect(query('start-dot')).toBeInTheDocument();
		});

		it('treats NaN as empty', () => {
			render(<ProgressBar value={Number.NaN} />);
			expect(query('bar')).not.toBeInTheDocument();
			expect(query('start-dot')).toBeInTheDocument();
		});

		it('hides the dots from assistive technology', () => {
			render(<ProgressBar value={0} />);
			expect(query('start-dot')).toHaveAttribute('aria-hidden', 'true');
			expect(query('end-dot')).toHaveAttribute('aria-hidden', 'true');
		});

		it('keeps the progressbar role and value', () => {
			render(<ProgressBar value={0.4} ariaLabel="Uploading" />);
			const bar = screen.getByRole('progressbar', { name: 'Uploading' });
			expect(bar).toHaveAttribute('aria-valuenow', '0.4');
		});

		it('renders no dots on the indeterminate bar', () => {
			render(<ProgressBar isIndeterminate />);
			expect(query('end-dot')).not.toBeInTheDocument();
			expect(query('start-dot')).not.toBeInTheDocument();
		});
	});
});
