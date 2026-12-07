import MockDate from 'mockdate';

import {
	isPastDate,
	timestampToIsoFormat,
	timestampToString,
	timestampToTaskContext,
	timestampToUTCDate,
	todayTimestampInUTC,
} from '../../date-helper';

// 2018-01-23T12:00:00Z
const JAN_23_2018 = Date.UTC(2018, 0, 23, 12);

describe('date-helper formatting', () => {
	afterEach(() => {
		MockDate.reset();
	});

	describe('timestampToUTCDate', () => {
		it('should return day, month and year from a numeric timestamp', () => {
			expect(timestampToUTCDate(JAN_23_2018)).toEqual({ day: 23, month: 1, year: 2018 });
		});

		it('should accept a string timestamp', () => {
			expect(timestampToUTCDate(String(JAN_23_2018))).toEqual({ day: 23, month: 1, year: 2018 });
		});

		it('should use UTC for the date parts', () => {
			expect(timestampToUTCDate(Date.UTC(2020, 11, 31, 23, 59))).toEqual({
				day: 31,
				month: 12,
				year: 2020,
			});
		});
	});

	describe('todayTimestampInUTC', () => {
		it('should return midnight UTC of the current date as a string', () => {
			MockDate.set(new Date(2018, 0, 23, 12));

			expect(todayTimestampInUTC()).toBe(String(Date.UTC(2018, 0, 23)));
		});

		it('should return a string', () => {
			MockDate.set(new Date(2018, 0, 23, 12));

			expect(typeof todayTimestampInUTC()).toBe('string');
		});
	});

	describe('timestampToString', () => {
		it('should use the default format when no pattern is given', () => {
			expect(timestampToString(JAN_23_2018)).toBe('23 Jan 2018');
		});

		it('should add a leading zero to the day in the default format', () => {
			expect(timestampToString(Date.UTC(2018, 2, 5, 12))).toBe('05 Mar 2018');
		});

		it('should use the default format for an unknown pattern', () => {
			expect(timestampToString(JAN_23_2018, 'unknown')).toBe('23 Jan 2018');
		});

		it('should accept a string timestamp', () => {
			expect(timestampToString(String(JAN_23_2018))).toBe('23 Jan 2018');
		});

		it('should format the ddd, DD MMM pattern', () => {
			expect(timestampToString(JAN_23_2018, 'ddd, DD MMM')).toBe('Tue, 23 Jan');
		});

		it('should add a leading zero to the day in the ddd, DD MMM pattern', () => {
			expect(timestampToString(Date.UTC(2018, 2, 5, 12), 'ddd, DD MMM')).toBe('Mon, 05 Mar');
		});

		it('should format the ISO pattern', () => {
			expect(timestampToString(JAN_23_2018, 'YYYY-MM-DD')).toBe('2018-01-23');
		});

		it('should add a leading zero to the month but not the day in the ISO pattern', () => {
			// Looks like a bug: the ISO pattern does not zero-pad the day
			expect(timestampToString(Date.UTC(2018, 2, 5, 12), 'YYYY-MM-DD')).toBe('2018-03-5');
		});
	});

	describe('timestampToIsoFormat', () => {
		it('should format a timestamp as YYYY-MM-DD', () => {
			expect(timestampToIsoFormat(JAN_23_2018)).toBe('2018-01-23');
		});

		it('should not zero-pad a single digit day', () => {
			expect(timestampToIsoFormat(Date.UTC(2018, 11, 9, 12))).toBe('2018-12-9');
		});

		it('should accept a string timestamp', () => {
			expect(timestampToIsoFormat(String(JAN_23_2018))).toBe('2018-01-23');
		});
	});
});

describe('date-helper relative dates', () => {
	afterEach(() => {
		MockDate.reset();
	});

	describe('isPastDate', () => {
		it('should return true for a timestamp before now', () => {
			MockDate.set(new Date(Date.UTC(2018, 0, 23, 12)));

			expect(isPastDate(Date.UTC(2018, 0, 23, 11))).toBe(true);
		});

		it('should return false for a timestamp after now', () => {
			MockDate.set(new Date(Date.UTC(2018, 0, 23, 12)));

			expect(isPastDate(Date.UTC(2018, 0, 23, 13))).toBe(false);
		});

		it('should return false for a timestamp equal to now', () => {
			MockDate.set(new Date(Date.UTC(2018, 0, 23, 12)));

			expect(isPastDate(Date.UTC(2018, 0, 23, 12))).toBe(false);
		});

		it('should accept a string timestamp', () => {
			MockDate.set(new Date(Date.UTC(2018, 0, 23, 12)));

			expect(isPastDate(String(Date.UTC(2018, 0, 1, 12)))).toBe(true);
		});
	});

	describe('timestampToTaskContext', () => {
		beforeEach(() => {
			// Local midday, so local calendar days are stable in every time zone
			MockDate.set(new Date(2018, 5, 15, 12));
		});

		it('should return Today for the current day', () => {
			expect(timestampToTaskContext(new Date(2018, 5, 15, 12).getTime())).toBe('Today');
		});

		it('should return Tomorrow for the next day', () => {
			expect(timestampToTaskContext(new Date(2018, 5, 16, 12).getTime())).toBe('Tomorrow');
		});

		it('should return the full date for the previous day instead of Yesterday', () => {
			// Looks like a bug: 'Yesterday' is passed to timestampToString as a pattern, which
			// falls back to the default format
			expect(timestampToTaskContext(new Date(2018, 5, 14, 12).getTime())).toBe('14 Jun 2018');
		});

		it('should return the short weekday format for another day in the same year', () => {
			expect(timestampToTaskContext(Date.UTC(2018, 7, 20, 12))).toBe('Mon, 20 Aug');
		});

		it('should return the short weekday format for an earlier day in the same year', () => {
			expect(timestampToTaskContext(Date.UTC(2018, 0, 23, 12))).toBe('Tue, 23 Jan');
		});

		it('should return the full format for a different year', () => {
			expect(timestampToTaskContext(Date.UTC(2019, 0, 23, 12))).toBe('23 Jan 2019');
		});

		it('should accept a string timestamp', () => {
			expect(timestampToTaskContext(String(new Date(2018, 5, 16, 12).getTime()))).toBe('Tomorrow');
		});
	});
});
