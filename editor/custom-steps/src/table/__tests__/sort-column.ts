import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, p, table, td, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { SortOrder } from '../constants';
import { TableSortStep } from '../sort-column';

describe('TableSortStep', () => {
	it('inverts the column ordering without moving the table position', () => {
		const previous = { columnIndex: 0, order: SortOrder.ASC };
		const next = { columnIndex: 2, order: SortOrder.DESC };

		const inverted = new TableSortStep(7, previous, next).invert();

		expect(inverted).toMatchObject({ pos: 7, prev: next, next: previous });
	});

	it('leaves document contents and positions intact when applied', () => {
		const document = doc(table()(tr(td()(p('row')))))(defaultSchema);
		const step = new TableSortStep(0, undefined, { columnIndex: 0, order: SortOrder.ASC });

		expect(step.apply(document).doc?.eq(document)).toBe(true);
		expect(step.getMap().map(document.content.size)).toBe(document.content.size);
	});
});
