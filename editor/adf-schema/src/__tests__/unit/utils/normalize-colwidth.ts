import { hasInvalidColwidth } from '../../../utils/has-invalid-colwidth';
import { normalizeColwidth } from '../../../utils/normalize-colwidth';

const OVERFLOW = '9'.repeat(400);

describe('colwidth normalization', () => {
	it.each([
		// [colwidth, colspan, isInvalid, normalized]
		[null, 1, false, null],
		[undefined, 1, false, null],
		[[], 1, false, []],
		[[200, 150.5], 2, false, [200, 150.5]],
		[[200, ' 150.5 '], 2, true, [200, 150.5]],
		[['200', '150'], 1, true, [200, 150]],
		[['-200'], 1, true, null],
		[[200, null], 2, true, null],
		[[Number.NaN], 1, true, null],
		[[Number.POSITIVE_INFINITY], 1, true, null],
		[200, 1, true, [200]],
		[200, 2, true, null],
		[2, 1, true, null],
		[-200, 1, true, null],
		[Number.NaN, 1, true, null],
		['200', 1, true, [200]],
		['48', 1, true, [48]],
		['47', 1, true, null],
		['2', 1, true, null],
		[' 200 , 150 ', 2, true, [200, 150]],
		['200', 2, true, null],
		['200,150', 1, true, null],
		['', 1, true, null],
		['200,', 2, true, null],
		['200px', 1, true, null],
		[OVERFLOW, 1, true, null],
		[{}, 1, true, null],
	])('classifies and normalizes %p (colspan %p)', (colwidth, colspan, isInvalid, expected) => {
		expect(hasInvalidColwidth(colwidth)).toBe(isInvalid);
		expect(normalizeColwidth(colwidth, colspan)).toEqual(expected);
	});

	it('returns an array of finite numbers by reference', () => {
		const colwidth = [200, 150, 100];
		expect(normalizeColwidth(colwidth, 2)).toBe(colwidth);
	});
});
