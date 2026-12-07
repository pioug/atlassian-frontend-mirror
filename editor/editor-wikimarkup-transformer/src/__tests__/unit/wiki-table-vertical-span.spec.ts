import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';

it('keeps the rowspan and subsequent rows in the ADF fallback', () => {
	const p = (text: string) => defaultSchema.node('paragraph', null, defaultSchema.text(text));
	const cell = (text: string, rowspan: number = 1) =>
		defaultSchema.node('tableCell', { rowspan }, p(text));
	const table = defaultSchema.node('table', null, [
		defaultSchema.node('tableRow', null, [cell('Across rows', 2), cell('First')]),
		defaultSchema.node('tableRow', null, cell('Second')),
	]);
	const transformer = new WikiMarkupTransformer();

	const encoded = transformer.encode(defaultSchema.node('doc', null, table));

	expect(encoded.startsWith('{adf:display=block}')).toBe(true);
	const decoded = transformer.parse(encoded).firstChild;
	expect(decoded?.firstChild?.firstChild?.attrs.rowspan).toBe(2);
	expect(decoded?.lastChild?.textContent).toBe('Second');
});
