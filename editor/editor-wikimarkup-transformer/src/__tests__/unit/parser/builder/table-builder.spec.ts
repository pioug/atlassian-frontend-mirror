import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { TableBuilder } from '../../../../parser/builder/table-builder';

describe('wiki table parsing', () => {
	it('creates a valid empty row for an unused table builder', () => {
		const builder = new TableBuilder(schema);
		builder.add([]);
		const table = builder.buildPMNode();

		expect(builder.type).toBe('table');
		expect(table.firstChild?.firstChild?.firstChild?.type.name).toBe('paragraph');
	});

	it('fills an empty header with an empty paragraph', () => {
		const builder = new TableBuilder(schema);
		builder.add([{ style: '||', content: [] }]);
		const header = builder.buildPMNode().firstChild?.firstChild;

		expect(header?.type.name).toBe('tableHeader');
		expect(header?.firstChild?.childCount).toBe(0);
	});
});
