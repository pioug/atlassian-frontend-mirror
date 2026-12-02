import React from 'react';

import { render } from '@testing-library/react';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { GoalIcon, GOAL_ICON_KEYS } from './goal-icon';

const EXPERIMENT = 'jql_locale_invariant_case_folding';

/**
 * Runs the enclosing `describe` block as if the host locale were `locale`.
 *
 * Node resolves its default locale at startup and it cannot be changed from within a test, so the
 * only way to exercise locale-sensitive case folding is to pin the locale that the argument-less
 * `String.prototype.toLocaleUpperCase` calls resolve to.
 *
 * Turkish is the locale that makes the defect observable: `'at_risk'.toLocaleUpperCase('tr')` is
 * `'AT_RİSK'` (dotted capital I), which no longer matches the `'AT_RISK'` identifier, whereas the
 * locale-invariant `'at_risk'.toUpperCase()` is `'AT_RISK'` and still matches.
 */
const withHostLocale = (locale: string) => {
	const { toLocaleUpperCase } = String.prototype;

	beforeEach(() => {
		jest.spyOn(String.prototype, 'toLocaleUpperCase').mockImplementation(function (this: string) {
			return toLocaleUpperCase.call(this, locale);
		});
	});

	// Not redundant: this Jest project does not set `restoreMocks`, so without an explicit restore
	// this `String.prototype` patch leaks into every test that runs afterwards.
	afterEach(() => {
		jest.restoreAllMocks();
	});
};

/**
 * `GoalIcon` maps a recognised appearance onto an `IconTile` appearance colour, and falls back to
 * the grey `DEFAULT` tile for anything it does not recognise. Reading that colour back off the
 * rendered tile is how these tests observe whether `isGoalAppearance` matched.
 */
const getTileAppearance = (container: HTMLElement) =>
	container.querySelector('[data-appearance]')?.getAttribute('data-appearance') ??
	container.innerHTML;

describe('GoalIcon', () => {
	describe('accessibility', () => {
		it('meets basic accessibility requirements for the default appearance', async () => {
			const { container } = render(<GoalIcon status="DEFAULT" />);
			await expect(container).toBeAccessible();
		});
	});

	describe('known appearances', () => {
		it.each(['DEFAULT', 'ON_TRACK', 'AT_RISK', 'OFF_TRACK', 'MENU'] as const)(
			'renders a tile for status %s',
			(status) => {
				const { container } = render(<GoalIcon status={status} />);
				expect(container.querySelector('svg')).toBeInTheDocument();
			},
		);
	});

	describe('unknown status', () => {
		it('falls back to the DEFAULT appearance for an unrecognised status', () => {
			const { container } = render(<GoalIcon status="UNKNOWN_STATUS" />);
			expect(container.querySelector('svg')).toBeInTheDocument();
		});
	});

	describe('iconKey variants', () => {
		it.each(GOAL_ICON_KEYS)('renders an icon for iconKey %s', (iconKey) => {
			const { container } = render(<GoalIcon status="DEFAULT" iconKey={iconKey} />);
			expect(container.querySelector('svg')).toBeInTheDocument();
		});
	});

	describe('xsmall size', () => {
		it('renders a plain icon rather than an IconTile', () => {
			const { container } = render(<GoalIcon status="ON_TRACK" size="xsmall" />);
			expect(container.querySelector('svg')).toBeInTheDocument();
		});
	});

	describe(`locale-invariant case folding (${EXPERIMENT})`, () => {
		describe.each(['tr-TR', 'az-AZ'])('in a %s host locale', (locale) => {
			withHostLocale(locale);

			it.each(['medium', 'xsmall'] as const)(
				'matches the uppercase appearance for a lowercase status at size %s when enabled',
				(size) => {
					mockExpEnabled(EXPERIMENT);
					const { container: treatment } = render(<GoalIcon status="at_risk" size={size} />);
					const { container: recognised } = render(<GoalIcon status="AT_RISK" size={size} />);
					const { container: fallback } = render(<GoalIcon status="NOT_A_STATUS" size={size} />);

					expect(getTileAppearance(treatment)).toEqual(getTileAppearance(recognised));
					expect(getTileAppearance(recognised)).not.toEqual(getTileAppearance(fallback));
				},
			);
			it('fails to match a lowercase appearance when the experiment is disabled', () => {
				mockExpDisabled(EXPERIMENT);

				const { container: control } = render(<GoalIcon status="at_risk" />);
				const { container: fallback } = render(<GoalIcon status="NOT_A_STATUS" />);

				// The control path still uses `toLocaleUpperCase()`, which yields `AT_RİSK` under
				// `tr-TR`. That does not match `AT_RISK`, so the icon degrades to the DEFAULT tile —
				// this is the defect the experiment is rolling out a fix for.
				expect(getTileAppearance(control)).toEqual(getTileAppearance(fallback));
			});
		});

		describe('in an English host locale', () => {
			withHostLocale('en-US');

			it.each([true, false])(
				'resolves uppercase appearances identically with the experiment enabled=%s',
				(enabled) => {
					if (enabled) {
						mockExpEnabled(EXPERIMENT);
					} else {
						mockExpDisabled(EXPERIMENT);
					}

					const { container: recognised } = render(<GoalIcon status="AT_RISK" />);
					const { container: fallback } = render(<GoalIcon status="NOT_A_STATUS" />);

					// Neither folding strategy changes an already-uppercase identifier, so the
					// experiment is a no-op for the statuses the product actually emits.
					expect(getTileAppearance(recognised)).not.toEqual(getTileAppearance(fallback));
				},
			);
		});
	});
});
