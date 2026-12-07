import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import { TableBuilder } from '../../parser/builder/table-builder';

describe('wiki table parsing', () => {
	it('preserves header and body cells and formats the headers in wiki markup', () => {
		const transformer = new WikiMarkupTransformer();
		const wiki = '||Key||Value||\n|K| |';
		const doc = transformer.parse(wiki);
		const table = doc.firstChild;

		expect(table?.type.name).toBe('table');
		expect(table?.firstChild?.firstChild?.type.name).toBe('tableHeader');
		expect(table?.lastChild?.lastChild?.type.name).toBe('tableCell');
		expect(transformer.encode(doc)).toBe('||*Key*||*Value*||\n|K| |');
	});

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
