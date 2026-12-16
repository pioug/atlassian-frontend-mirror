import React from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { parseISO } from 'date-fns';
import cases from 'jest-in-case';

import HeadingContextProvider from '@atlaskit/heading/heading-context/default';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import Calendar from '../../calendar';
import dateToString from '../../internal/utils/date-to-string';
import type { CalendarProps, TabIndex, WeekDay } from '../../types';

const makeHandlerObject = ({
	day,
	month,
	year,
	...rest
}: {
	day: number;
	month: number;
	year: number;
	[property: string]: any;
}) => {
	return {
		day,
		month,
		year,
		iso: dateToString({ day, month, year }),
		...rest,
	};
};

const getDayElement = (textContent: number) =>
	screen.getAllByRole('button', {
		name: (content) => content.startsWith(textContent.toString()),
	})[0];

const getSelectedDay = (name?: string) =>
	screen.getAllByRole('button', {
		pressed: true,
		name: name,
	})[0];

const weekendFilter = (date: string) => {
	const dayOfWeek = parseISO(date).getDay();
	return dayOfWeek === 0 || dayOfWeek === 6;
};

describe('Calendar', () => {
	const testId = 'calendar';
	const testIdMonth = `${testId}--month`;
	const defaultDay = 1;
	const defaultDisabledDay = 4;
	const defaultPreviouslySelectedDay = 6;
	const defaultSelectedDay = 8;
	const defaultMonth = 12;
	const defaultMonthName = 'December';
	const defaultYear = 2019;
	const defaultTabIndex = 0;

	const setup = (calendarProps: Partial<CalendarProps> = {}) => {
		const props = {
			disabled: [
				dateToString({
					day: defaultDisabledDay,
					month: defaultMonth,
					year: defaultYear,
				}),
			],
			defaultPreviouslySelected: [
				dateToString({
					day: defaultPreviouslySelectedDay,
					month: defaultMonth,
					year: defaultYear,
				}),
			],
			defaultSelected: [
				dateToString({
					day: defaultSelectedDay,
					month: defaultMonth,
					year: defaultYear,
				}),
			],
			defaultDay,
			defaultMonth,
			defaultYear,
			onBlur: jest.fn(),
			onChange: jest.fn(),
			onFocus: jest.fn(),
			onSelect: jest.fn(),
			testId,
		};
		const ref = React.createRef<HTMLDivElement>();

		const { unmount, rerender } = render(<Calendar {...props} {...calendarProps} ref={ref} />);

		return {
			unmount,
			rerender,
			props,
			ref,
		};
	};

	describe('Heading and Month/Year Navigation', () => {
		it('should render the title as a level 2 heading by default', () => {
			setup();

			const heading = screen.getByRole('heading', { level: 2 });
			expect(heading).toBeInTheDocument();
			expect(heading).toHaveTextContent(`${defaultMonthName} ${defaultYear}`);
		});

		it.each([1, 2, 3, 4, 5, 6] as const)(
			'should render a level %s heading that labels the calendar grid',
			(headingLevel) => {
				setup({ headingLevel });

				const heading = screen.getByRole('heading', { level: headingLevel });
				expect(heading).toHaveTextContent(`${defaultMonthName} ${defaultYear}`);
				expect(screen.getByRole('grid')).toHaveAttribute('aria-labelledby', heading.id);
			},
		);

		it.each([1, 3, 6, 7] as const)(
			'should use heading context level %s when no headingLevel prop is provided',
			(headingLevel) => {
				render(
					<HeadingContextProvider value={headingLevel}>
						<Calendar defaultMonth={defaultMonth} defaultYear={defaultYear} />
					</HeadingContextProvider>,
				);

				const heading = screen.getByRole('heading', { level: headingLevel });
				expect(heading.tagName).toBe(headingLevel > 6 ? 'DIV' : `H${headingLevel}`);
				expect(heading).toHaveTextContent(`${defaultMonthName} ${defaultYear}`);
				expect(screen.getByRole('grid')).toHaveAttribute('aria-labelledby', heading.id);
			},
		);

		it.each([2, 5] as const)(
			'should use explicit heading level %s instead of the surrounding heading context',
			(headingLevel) => {
				render(
					<HeadingContextProvider value={4}>
						<Calendar
							defaultMonth={defaultMonth}
							defaultYear={defaultYear}
							headingLevel={headingLevel}
						/>
					</HeadingContextProvider>,
				);

				expect(screen.getByRole('heading', { level: headingLevel }).tagName).toBe(
					`H${headingLevel}`,
				);
			},
		);

		it('should use the nearest heading context', () => {
			render(
				<HeadingContextProvider value={3}>
					<HeadingContextProvider>
						<Calendar defaultMonth={defaultMonth} defaultYear={defaultYear} />
					</HeadingContextProvider>
				</HeadingContextProvider>,
			);

			expect(screen.getByRole('heading', { level: 4 }).tagName).toBe('H4');
		});

		it('should update the heading when its context changes', () => {
			const { rerender } = render(
				<HeadingContextProvider value={3}>
					<Calendar defaultMonth={defaultMonth} defaultYear={defaultYear} />
				</HeadingContextProvider>,
			);
			const headingId = screen.getByRole('heading', { level: 3 }).id;

			rerender(
				<HeadingContextProvider value={4}>
					<Calendar defaultMonth={defaultMonth} defaultYear={defaultYear} />
				</HeadingContextProvider>,
			);

			expect(screen.getByRole('heading', { level: 4 })).toHaveAttribute('id', headingId);
			expect(screen.getByRole('grid')).toHaveAttribute('aria-labelledby', headingId);
		});

		it('should preserve month navigation and live announcements with a custom heading level', async () => {
			const user = userEvent.setup();
			setup({ headingLevel: 3 });

			const headingContainer = screen.getByTestId(`${testId}--current-month-year--container`);
			expect(headingContainer).not.toHaveAttribute('aria-live');

			await user.click(screen.getByTestId(`${testId}--next-month`));

			expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('January 2020');
			expect(headingContainer).toHaveAttribute('aria-live', 'polite');
		});

		it('should render month/year section as a live region only after user has interacted with either previous/next month/year buttons', async () => {
			const user = userEvent.setup();
			setup();

			const headingContainer = screen.getByTestId(`${testId}--current-month-year--container`);

			expect(headingContainer).not.toHaveAttribute('aria-live');

			const previousMonthButton = screen.getByTestId(`${testId}--previous-month`);
			await user.click(previousMonthButton);

			expect(headingContainer).toHaveAttribute('aria-live');
		});

		it('should include accessible text for previous and next arrow buttons', () => {
			const firstMonth = 1;
			const lastMonth = 12;

			const { unmount } = setup({
				month: firstMonth,
			});

			const firstMonthPreviousYearDescriptiveText = screen.getByText(/, January 2018$/);
			expect(firstMonthPreviousYearDescriptiveText).toBeInTheDocument();

			const firstMonthPreviousMonthDescriptiveText = screen.getByText(/, December 2018$/);
			expect(firstMonthPreviousMonthDescriptiveText).toBeInTheDocument();

			const firstMonthNextMonthDescriptiveText = screen.getByText(/, February 2019$/);
			expect(firstMonthNextMonthDescriptiveText).toBeInTheDocument();

			const firstMonthNextYearDescriptiveText = screen.getByText(/, January 2020$/);
			expect(firstMonthNextYearDescriptiveText).toBeInTheDocument();

			unmount();

			setup({
				month: lastMonth,
			});

			const lastMonthPreviousYearDescriptiveText = screen.getByText(/, December 2018$/);
			expect(lastMonthPreviousYearDescriptiveText).toBeInTheDocument();

			const lastMonthPreviousMonthDescriptiveText = screen.getByText(/, November 2019$/);
			expect(lastMonthPreviousMonthDescriptiveText).toBeInTheDocument();

			const lastMonthNextMonthDescriptiveText = screen.getByText(/, January 2020$/);
			expect(lastMonthNextMonthDescriptiveText).toBeInTheDocument();

			const lastMonthNextYearDescriptiveText = screen.getByText(/, December 2020$/);
			expect(lastMonthNextYearDescriptiveText).toBeInTheDocument();
		});

		it('should switch to previous year when clicked on previous year button', async () => {
			const user = userEvent.setup();
			const { props } = setup();

			await user.click(screen.getByTestId(`${testId}--previous-year`));

			expect(screen.getByTestId(`${testId}--current-month-year`)).toHaveTextContent(
				`December ${defaultYear - 1}`,
			);

			expect(props.onChange).toHaveBeenCalledWith(
				makeHandlerObject({
					day: defaultDay,
					month: defaultMonth,
					year: defaultYear - 1,
					type: 'prevYear',
				}),
				expect.anything(),
			);
		});

		it('should switch to previous month when clicked on previous month button', async () => {
			const user = userEvent.setup();
			const { props } = setup();

			await user.click(screen.getByTestId(`${testId}--previous-month`));

			expect(screen.getByTestId(`${testId}--current-month-year`)).toHaveTextContent(
				`November ${defaultYear}`,
			);

			expect(props.onChange).toHaveBeenCalledWith(
				makeHandlerObject({
					day: defaultDay,
					month: defaultMonth - 1,
					year: defaultYear,
					type: 'prevMonth',
				}),
				expect.anything(),
			);
		});

		it('should switch to next month when clicked on next month button', async () => {
			const user = userEvent.setup();
			const { props } = setup();

			await user.click(screen.getByTestId(`${testId}--next-month`));

			expect(screen.getByTestId(`${testId}--current-month-year`)).toHaveTextContent(
				`January ${defaultYear + 1}`,
			);

			expect(props.onChange).toHaveBeenCalledWith(
				makeHandlerObject({
					day: defaultDay,
					month: (defaultMonth + 1) % 12,
					type: 'nextMonth',
					year: defaultYear + 1,
				}),
				expect.anything(),
			);
		});

		it('should switch to next year when clicked on next year button', async () => {
			const user = userEvent.setup();
			const { props } = setup();

			await user.click(screen.getByTestId(`${testId}--next-year`));

			expect(screen.getByTestId(`${testId}--current-month-year`)).toHaveTextContent(
				`December ${defaultYear + 1}`,
			);

			expect(props.onChange).toHaveBeenCalledWith(
				makeHandlerObject({
					day: defaultDay,
					month: defaultMonth,
					type: 'nextYear',
					year: defaultYear + 1,
				}),
				expect.anything(),
			);
		});

		it('should have month and year buttons accessible by keyboard', () => {
			setup();

			expect(screen.getByTestId(`${testId}--previous-year`)).toHaveAttribute(
				'tabindex',
				String(defaultTabIndex),
			);
			expect(screen.getByTestId(`${testId}--previous-month`)).toHaveAttribute(
				'tabindex',
				String(defaultTabIndex),
			);
			expect(screen.getByTestId(`${testId}--next-month`)).toHaveAttribute(
				'tabindex',
				String(defaultTabIndex),
			);
			expect(screen.getByTestId(`${testId}--next-year`)).toHaveAttribute(
				'tabindex',
				String(defaultTabIndex),
			);
		});

		it('should have hidden span elements on month/year arrow buttons for representing labels', () => {
			setup();

			expect(screen.getByTestId(`${testId}--previous-year`)).toHaveTextContent(/^Previous year/);
			expect(screen.getByTestId(`${testId}--previous-month`)).toHaveTextContent(/^Previous month/);
			expect(screen.getByTestId(`${testId}--next-month`)).toHaveTextContent(/^Next month/);
			expect(screen.getByTestId(`${testId}--next-year`)).toHaveTextContent(/^Next year/);
		});
	});

	describe('Date', () => {
		it('uses the default group label and supports a custom label', () => {
			setup();
			expect(screen.getByRole('group', { name: 'calendar' })).toBeInTheDocument();
			expect(screen.getByTestId(`${testId}--calendar`)).not.toHaveAttribute('aria-label');

			setup({ label: 'appointment calendar' });
			expect(screen.getByRole('group', { name: 'appointment calendar' })).toBeInTheDocument();
		});

		it('should be labelled by month/year header', () => {
			setup();
			const heading = screen.getByRole('heading');
			const headingId = heading.getAttribute('id');
			const calendarGrid = screen.getByRole('grid');
			expect(calendarGrid).toHaveAttribute('aria-labelledby', headingId);
		});

		it('should use the correct weekday in date labels when the locale week starts on Monday', () => {
			setup({
				defaultMonth: 10,
				defaultYear: 2026,
				locale: 'en-GB',
			});

			expect(screen.getByLabelText('4, Sunday October 2026')).toBeInTheDocument();
		});

		cases(
			'should use correct weekday labels for every #weekStartDay',
			({ weekStartDay }: { weekStartDay: WeekDay }) => {
				setup({
					defaultMonth: 10,
					defaultYear: 2026,
					weekStartDay,
				});

				[
					[4, 'Sunday'],
					[5, 'Monday'],
					[6, 'Tuesday'],
					[7, 'Wednesday'],
					[8, 'Thursday'],
					[9, 'Friday'],
					[10, 'Saturday'],
				].forEach(([day, weekday]) => {
					expect(screen.getByLabelText(`${day}, ${weekday} October 2026`)).toBeInTheDocument();
				});
			},
			{
				sunday: { weekStartDay: 0 },
				monday: { weekStartDay: 1 },
				tuesday: { weekStartDay: 2 },
				wednesday: { weekStartDay: 3 },
				thursday: { weekStartDay: 4 },
				friday: { weekStartDay: 5 },
				saturday: { weekStartDay: 6 },
			},
		);

		it('should render default selected day', () => {
			setup();

			const selectedDayElement = getSelectedDay();

			expect(selectedDayElement).toHaveAttribute('aria-pressed', 'true');
		});

		it('should preserve the original selected date colors when the Finesse gate is disabled', () => {
			failGate('platform-dst-tokens-finesse');
			setup();

			const selectedDayElement = getSelectedDay();

			expect(selectedDayElement).toHaveCompiledCss(
				'backgroundColor',
				'var(--ds-background-selected,#e9f2fe)',
			);
			expect(selectedDayElement).toHaveCompiledCss('color', 'var(--ds-text-selected,#1868db)');
			expect(selectedDayElement).not.toHaveCompiledCss(
				'backgroundColor',
				'var(--ds-background-selected-bold,#1868db)',
			);
		});

		it('should use bold selected date colors when the Finesse gate is enabled', () => {
			passGate('platform-dst-tokens-finesse');
			setup();

			const selectedDayElement = getSelectedDay();

			expect(selectedDayElement).toHaveCompiledCss(
				'backgroundColor',
				'var(--ds-background-selected-bold,#1868db)',
			);
			expect(selectedDayElement).toHaveCompiledCss('color', 'var(--ds-text-inverse,#fff)');
			expect(selectedDayElement).toHaveCompiledCss(
				'backgroundColor',
				'var(--ds-background-selected-bold-hovered,#1558bc)',
				{ target: ':hover' },
			);
			expect(selectedDayElement).toHaveCompiledCss(
				'backgroundColor',
				'var(--ds-background-selected-bold-pressed,#123263)',
				{ target: ':active' },
			);
		});

		it('should render each day with a label containing the full date', () => {
			setup();

			const selectedDayElement = getSelectedDay('8, Sunday December 2019');

			expect(selectedDayElement).toBeInTheDocument();
		});

		it('should have tabindex="-1" for all days but focused day, which will use tabIndex prop', () => {
			[-1 as TabIndex, 0 as TabIndex].forEach((tabIndex) => {
				const { unmount } = setup({ tabIndex });
				screen.getAllByRole('gridcell').forEach((cell) => {
					const dayButtons = within(cell).getAllByRole('button');
					dayButtons.forEach((dayButton) => {
						if (dayButton.getAttribute('data-focused') === 'true') {
							expect(dayButton).toHaveAttribute('tabindex', String(tabIndex));
						} else {
							expect(dayButton).toHaveAttribute('tabindex', '-1');
						}
					});
				});
				unmount();
			});
		});

		it('should handle day selection behavior', async () => {
			const user = userEvent.setup();
			const dayAfterSelectedDay = defaultSelectedDay + 1;
			const { props } = setup();

			const selectedDay = getSelectedDay();

			expect(selectedDay).toHaveAttribute('aria-pressed', 'true');

			const unselectedDay = getDayElement(dayAfterSelectedDay);

			expect(unselectedDay).toHaveAttribute('aria-pressed', 'false');

			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			await user.click(unselectedDay);

			expect(unselectedDay).toHaveAttribute('aria-pressed', 'true');
			expect(props.onSelect).toHaveBeenCalledWith(
				makeHandlerObject({
					day: dayAfterSelectedDay,
					month: defaultMonth,
					year: defaultYear,
				}),
				expect.anything(),
			);
		});

		it('should be correctly disabled via disabled array props', () => {
			setup();

			const disabledDayElement = getDayElement(defaultDisabledDay);
			const notDisabledDayElement = getDayElement(defaultDisabledDay + 1);

			expect(disabledDayElement).toHaveAttribute('aria-disabled', 'true');
			expect(disabledDayElement).toHaveAttribute('data-disabled', 'true');
			expect(notDisabledDayElement).not.toHaveAttribute('aria-disabled');
			expect(notDisabledDayElement).not.toHaveAttribute('data-disabled');
		});

		it('should be correctly disabled via minDate and maxDate props', () => {
			const disabledDayStart = 2;
			const disabledDayEnd = 20;

			setup({
				minDate: dateToString({
					day: disabledDayStart,
					month: defaultMonth,
					year: defaultYear,
				}),
				maxDate: dateToString({
					day: disabledDayEnd,
					month: defaultMonth,
					year: defaultYear,
				}),
			});

			const outOfRangeDates = [disabledDayStart - 1, disabledDayEnd + 1];

			outOfRangeDates.forEach((date) => {
				const disabledDayElement = getDayElement(date);
				expect(disabledDayElement).toHaveAttribute('data-disabled', 'true');
			});

			const inRangeDates = [disabledDayStart, disabledDayEnd];

			inRangeDates.forEach((date) => {
				const disabledDayElement = getDayElement(date);
				expect(disabledDayElement).not.toHaveAttribute('data-disabled', 'true');
			});
		});

		it('should be correctly disabled via disabledDateFilter props', () => {
			setup({
				disabledDateFilter: weekendFilter,
			});

			const disabledDayElement = getDayElement(defaultDay);
			expect(disabledDayElement).toHaveAttribute('data-disabled', 'true');
		});

		it('should not select day if disabled', async () => {
			const user = userEvent.setup();
			const { props } = setup();
			const disabledDayElement = getDayElement(defaultDisabledDay);
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			await user.click(disabledDayElement);
			expect(props.onSelect).not.toHaveBeenCalled();
		});
	});

	describe('Date cell cursor', () => {
		it('show cursor pointer', () => {
			setup();
			const cell = getDayElement(defaultDay + 1);
			expect(cell).toHaveStyle('cursor: pointer');
		});

		it('cursor not-allowed when disabled', () => {
			setup();
			const disabledCell = getDayElement(defaultDisabledDay);
			expect(disabledCell).toHaveStyle('cursor: not-allowed');
		});
	});

	it('should propagate tabindex to all interactive elements', () => {
		[-1 as TabIndex, 0 as TabIndex].forEach((tabIndexValue) => {
			const { unmount } = setup({ tabIndex: tabIndexValue });

			// Header
			const previousYearButton = screen.getByTestId(`${testId}--previous-year`);
			const previousMonthButton = screen.getByTestId(`${testId}--previous-month`);
			const nextMonthButton = screen.getByTestId(`${testId}--next-month`);
			const nextYearButton = screen.getByTestId(`${testId}--next-year`);

			expect(previousYearButton).toHaveAttribute('tabindex', String(tabIndexValue));
			expect(previousMonthButton).toHaveAttribute('tabindex', String(tabIndexValue));
			expect(nextMonthButton).toHaveAttribute('tabindex', String(tabIndexValue));
			expect(nextYearButton).toHaveAttribute('tabindex', String(tabIndexValue));
			unmount();
		});
	});

	it('dates container should not have unnecessary tab stop for keyboard users', () => {
		setup({
			day: defaultDay,
			month: defaultMonth,
			year: defaultYear,
			selected: [
				dateToString({
					day: defaultDay,
					month: defaultMonth,
					year: defaultYear,
				}),
			],
		});
		expect(screen.getByRole('grid')).not.toHaveAttribute('tabindex');
	});

	it('should set appropriate attributes on focus', () => {
		setup();

		const focusedDayElement = getDayElement(defaultDay);
		const unfocusedDayElement = getDayElement(defaultDay + 1);

		expect(focusedDayElement).toHaveAttribute('data-focused', 'true');
		expect(unfocusedDayElement).not.toHaveAttribute('data-focused');
	});

	it('should set appropriate attributes when current day', () => {
		const today = new Date();

		setup({
			day: today.getDate(),
			month: today.getMonth() + 1,
			year: today.getFullYear(),
		});
		const todayElement = getDayElement(today.getDate());
		const notTodayElement = getDayElement(today.getDate() + 1);

		expect(todayElement).toHaveAttribute('aria-current', 'date');
		expect(notTodayElement).not.toHaveAttribute('aria-current');
	});

	it('should handle onBlur and focus event', () => {
		const { props } = setup();
		const calendarContainerElement = screen.getByTestId('calendar--calendar') as HTMLDivElement;

		fireEvent.focus(calendarContainerElement);

		expect(props.onFocus).toHaveBeenCalledTimes(1);

		fireEvent.blur(calendarContainerElement);

		expect(props.onBlur).toHaveBeenCalledTimes(1);

		fireEvent.focus(calendarContainerElement);

		expect(props.onFocus).toHaveBeenCalledTimes(2);
	});

	cases(
		'should select day when following keys are pressed',
		({ key, code }: { key: string; code: string }) => {
			const focusedDay = 10;
			const { props } = setup({
				defaultDay: focusedDay,
			});

			const currentSelectedDay = getSelectedDay();

			expect(currentSelectedDay).toHaveTextContent(String(defaultSelectedDay));

			const calendarGrid = screen.getByTestId(testIdMonth);
			const isPrevented = fireEvent.keyDown(calendarGrid as HTMLDivElement, {
				key,
				code,
			});

			const newSelectedDay = getSelectedDay();

			expect(newSelectedDay).toHaveTextContent(String(focusedDay));

			expect(isPrevented).toBe(false);
			expect(props.onSelect).toHaveBeenCalledWith(
				makeHandlerObject({
					day: 10,
					month: defaultMonth,
					year: defaultYear,
				}),
				expect.anything(),
			);
		},
		[
			{ name: 'Enter', key: 'Enter', code: 'Enter' },
			{ name: 'Space', key: ' ', code: 'Space' },
		],
	);

	describe('Key interactions', () => {
		const defaultDayForKeyInteractions = 15;
		cases(
			'should highlight day when following keys are pressed',
			({
				key,
				code,
				handlerObject,
			}: {
				key: string;
				code: string;
				handlerObject: {
					day: number;
					iso: string;
					month: number;
					year: number;
					type: string;
				};
			}) => {
				const { props } = setup({
					defaultDay: defaultDayForKeyInteractions,
				});

				const calendarGrid = screen.getByTestId(testIdMonth);
				const isPrevented = fireEvent.keyDown(calendarGrid as HTMLDivElement, {
					key,
					code,
				});

				expect(isPrevented).toBe(false);
				expect(props.onChange).toHaveBeenCalledWith(handlerObject, expect.anything());
			},
			[
				{
					name: 'ArrowDown',
					key: 'ArrowDown',
					code: 'ArrowDown',
					handlerObject: makeHandlerObject({
						day: defaultDayForKeyInteractions + 7,
						month: defaultMonth,
						year: defaultYear,
						type: 'down',
					}),
				},
				{
					name: 'ArrowLeft',
					key: 'ArrowLeft',
					code: 'ArrowLeft',
					handlerObject: makeHandlerObject({
						day: defaultDayForKeyInteractions - 1,
						month: defaultMonth,
						year: defaultYear,
						type: 'left',
					}),
				},
				{
					name: 'ArrowRight',
					key: 'ArrowRight',
					code: 'ArrowRight',
					handlerObject: makeHandlerObject({
						day: defaultDayForKeyInteractions + 1,
						month: defaultMonth,
						year: defaultYear,
						type: 'right',
					}),
				},
				{
					name: 'ArrowUp',
					key: 'ArrowUp',
					code: 'ArrowUp',
					handlerObject: makeHandlerObject({
						day: defaultDayForKeyInteractions - 7,
						month: defaultMonth,
						year: defaultYear,
						type: 'up',
					}),
				},
			],
		);
	});

	it('should switch to previous month and highlight the day when navigated through arrow keys at the edge', () => {
		const { props } = setup({
			defaultDay: 1,
		});

		const calendarGrid = screen.getByTestId(testIdMonth);
		const isPrevented = fireEvent.keyDown(calendarGrid as HTMLDivElement, {
			key: 'ArrowUp',
			code: 'ArrowUp',
		});

		expect(isPrevented).toBe(false);
		expect(props.onChange).toHaveBeenCalledWith(
			makeHandlerObject({
				day: 24,
				month: defaultMonth - 1,
				year: defaultYear,
				type: 'up',
			}),
			expect.anything(),
		);
	});

	it('should assign passed ref to top level element', () => {
		const { ref } = setup();
		expect(ref.current).toBe(screen.getByTestId('calendar--container'));
	});

	it('should rerender calendar with new date when passed from outside', () => {
		// Can't test with different years/months because then the view changes and
		// the selected date is no longer accessible via visible calendar grid
		const newDay = defaultDay + 1;

		const { rerender } = setup({
			day: defaultDay,
			month: defaultMonth,
			year: defaultYear,
			selected: [
				dateToString({
					day: defaultDay,
					month: defaultMonth,
					year: defaultYear,
				}),
			],
		});
		const monthYear = screen.getByTestId(`${testId}--current-month-year`);

		expect(monthYear).toHaveTextContent(`${defaultMonthName} ${defaultYear}`);
		expect(getSelectedDay()).toHaveTextContent(String(defaultDay));

		rerender(
			<Calendar
				day={newDay}
				month={defaultMonth}
				year={defaultYear}
				selected={[
					dateToString({
						day: newDay,
						month: defaultMonth,
						year: defaultYear,
					}),
				]}
			/>,
		);

		expect(monthYear).toHaveTextContent(`${defaultMonthName} ${defaultYear}`);
		expect(getSelectedDay()).toHaveTextContent(String(newDay));
	});

	cases(
		'should render weekdays depending on #weekStartDay',
		({ weekStartDay, expected }: { weekStartDay: WeekDay; expected: string }) => {
			setup({
				weekStartDay,
			});
			const headerElements = screen.getAllByTestId(`${testId}--column-headers`)?.[0];
			expect(headerElements).toHaveTextContent(expected);
		},
		{
			weekStartDay0: {
				weekStartDay: 0,
				expected: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].join(''),
			},
			weekStartDay1: {
				weekStartDay: 1,
				expected: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].join(''),
			},
		},
	);

	cases(
		"should use locale's starting weekday if not provided",
		({ locale, expected }: { locale: string; expected: string }) => {
			setup({
				locale,
			});
			const headerElements = screen.getAllByTestId(`${testId}--column-headers`)?.[0];
			expect(headerElements).toHaveTextContent(expected);
		},
		{
			enUS: {
				locale: 'en-US',
				expected: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].join(''),
			},
			esES: {
				locale: 'es-ES',
				expected: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].join(''),
			},
		},
	);

	it("should keep an explicit weekStartDay even when it differs from the locale's default", () => {
		setup({
			locale: 'es-ES',
			weekStartDay: 0,
		});
		const headerElements = screen.getAllByTestId(`${testId}--column-headers`)?.[0];
		expect(headerElements).toHaveTextContent(
			['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'].join(''),
		);
	});
});

describe('localized Calendar dates and weekday headers', () => {
	it.each([
		['vi_VN', 'vi-VN'],
		['zz-ZZ', new Intl.DateTimeFormat().resolvedOptions().locale],
	])(
		'sets the date button language for %s to the formatter’s resolved locale',
		(locale, language) => {
			passGate('platform_dst_locale_weekday_labels');
			render(<Calendar locale={locale} weekStartDay={1} defaultYear={2020} defaultMonth={12} />);
			expect(getDayElement(7)).toHaveAttribute('lang', language);
			if (locale === 'vi_VN') {
				expect(getDayElement(7)).toHaveAccessibleName(/Thứ Hai/);
			}
		},
	);

	it('keeps the inherited date language when the gate is off', () => {
		failGate('platform_dst_locale_weekday_labels');
		render(<Calendar locale="vi-VN" />);
		expect(getDayElement(7)).not.toHaveAttribute('lang');
	});

	it('keeps seven hidden headers in weekday order when repeated Swahili names rotate', () => {
		passGate('platform_dst_locale_weekday_labels');
		const { rerender } = render(<Calendar locale="sw-TZ" weekStartDay={0} />);
		const headers = () =>
			screen.getAllByRole('columnheader', { hidden: true }).map((header) => header.textContent);
		expect(headers()).toEqual(['Jum', 'Jum', 'Jum', 'Jum', 'Alh', 'Iju', 'Jum']);
		rerender(<Calendar locale="sw-TZ" weekStartDay={3} />);
		expect(headers()).toEqual(['Jum', 'Alh', 'Iju', 'Jum', 'Jum', 'Jum', 'Jum']);
		expect(screen.queryByRole('columnheader')).not.toBeInTheDocument();
	});
});
