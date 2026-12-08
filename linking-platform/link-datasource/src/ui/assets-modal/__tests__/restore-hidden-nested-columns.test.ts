import { restoreHiddenNestedColumns } from '../restore-hidden-nested-columns';

describe('restoreHiddenNestedColumns', () => {
	const city = 'owner:1::city:0:0';

	it('keeps the nested column between reordered direct columns', () => {
		expect(restoreHiddenNestedColumns(['key', city, 'label'], ['label', 'key'])).toEqual([
			'label',
			city,
			'key',
		]);
	});

	it('keeps the nested column when every direct column is removed', () => {
		expect(restoreHiddenNestedColumns(['key', city], [])).toEqual([city]);
	});

	it('appends a new direct column to a nested-only selection', () => {
		expect(restoreHiddenNestedColumns([city], ['key'])).toEqual([city, 'key']);
	});
});
