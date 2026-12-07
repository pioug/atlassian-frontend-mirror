import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import alignment, { styles as alignmentStyles } from '../../../marks/alignment';
import indentation, { styles as indentationStyles } from '../../../marks/indentation';

describe('alignment mark serializer', () => {
	it.each(['center', 'end', 'right'])('should render a div with the %s class', (align) => {
		const mark = defaultSchema.marks.alignment.create({ align });

		expect(alignment({ mark, text: 'text' })).toBe(
			`<div class="csg-mark-alignment-${align}">text</div>`,
		);
	});

	it('should export styles for the right, end and center classes', () => {
		expect(alignmentStyles).toContain('.csg-mark-alignment-right,');
		expect(alignmentStyles).toContain('.csg-mark-alignment-end {');
		expect(alignmentStyles).toContain('.csg-mark-alignment-center {');
		expect(alignmentStyles).toContain('text-align: center');
	});
});

describe('indentation mark serializer', () => {
	it.each([1, 2, 3, 4, 5, 6])('should wrap the text in a table cell for level %s', (level) => {
		const mark = defaultSchema.marks.indentation.create({ level });
		const output = indentation({ mark, text: 'indented' });

		expect(output).toContain(`<td style="" class="csg-mark-indentation-${level}">indented</td>`);
		expect(output.startsWith('<table')).toBe(true);
		expect(output.endsWith('</table>')).toBe(true);
	});

	it.each([1, 2, 3, 4, 5, 6])('should export styles for level %s', (level) => {
		expect(indentationStyles).toContain(`.csg-mark-indentation-${level} {`);
		expect(indentationStyles).toContain(`padding-left: ${level * 30}px;`);
	});
});
