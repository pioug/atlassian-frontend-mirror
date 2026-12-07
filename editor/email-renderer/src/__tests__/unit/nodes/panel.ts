import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import panel, { className, styles } from '../../../nodes/panel';

const render = (panelType: string, text: string = 'Panel text'): string => {
	const node = defaultSchema.nodeFromJSON({
		type: 'panel',
		attrs: { panelType },
		content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
	});
	return panel({ node, attrs: node.attrs, marks: node.marks, text });
};

describe('panel node serializer', () => {
	it.each(['info', 'note', 'tip', 'success', 'warning', 'error'])(
		'should render a %s panel with its type class and icon',
		(type) => {
			const html = render(type);

			expect(html).toContain(`class="${className}-innerTable ${className}-type-${type}`);
			expect(html).toContain(`src="cid:csg-icon-${type}"`);
		},
	);

	it('should render a custom panel with the custom type class', () => {
		const html = render('custom');

		expect(html).toContain(`${className}-type-custom`);
		expect(html).toContain('src="cid:csg-icon-custom"');
	});

	it('should put the inner text in the inner cell', () => {
		const html = render('info', '<p>Hello</p>');

		expect(html).toContain(`<td style="" class="${className}-inner"><p>Hello</p></td>`);
	});

	it('should render the icon at 16 by 16 pixels in the icon cell', () => {
		const html = render('info');

		expect(html).toContain(`<td style="" class="${className}-iconTd">`);
		expect(html).toContain(`<img class="${className}-icon" src="cid:csg-icon-info"`);
		expect(html).toContain('width="16" height="16"');
	});

	it('should wrap the inner table in an outer table cell with the panel class', () => {
		const html = render('note');

		expect(html.startsWith('<table')).toBe(true);
		expect(html).toContain(`<td style="" class="${className}"><table`);
		expect(html.endsWith('</table></td></tr></table>')).toBe(true);
	});

	it('should render an empty inner cell when there is no text', () => {
		const node = defaultSchema.nodeFromJSON({
			type: 'panel',
			attrs: { panelType: 'info' },
			content: [{ type: 'paragraph' }],
		});
		const html = panel({ node, attrs: node.attrs, marks: node.marks, text: null });

		expect(html).toContain(`<td style="" class="${className}-inner"/>`);
	});

	it('should export styles that contain the panel class and every type class', () => {
		expect(styles).toContain(`.${className} {`);
		['info', 'note', 'tip', 'success', 'warning', 'error', 'custom'].forEach((type) => {
			expect(styles).toContain(`.${className}-type-${type} {`);
		});
	});
});
