import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import expand, { styles } from '../../../nodes/expand';

const render = (attrs: { title?: string }, text: string | null): string => {
	const node = defaultSchema.nodeFromJSON({
		type: 'expand',
		attrs,
		content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
	});
	return expand({ node, attrs: node.attrs, marks: node.marks, text });
};

describe('expand node serializer', () => {
	it('should render the given title', () => {
		const html = render({ title: 'My title' }, '<p>Body</p>');

		expect(html).toContain('<td style="" class="csg-expand-title">My title</td>');
	});

	it('should fall back to the default title when there is no title', () => {
		const html = render({}, '<p>Body</p>');

		expect(html).toContain('<td style="" class="csg-expand-title">Click here to expand...</td>');
	});

	it('should fall back to the default title when the title is empty', () => {
		const html = render({ title: '' }, '<p>Body</p>');

		expect(html).toContain('Click here to expand...');
	});

	it('should render the expand icon', () => {
		const html = render({ title: 'T' }, '<p>Body</p>');

		expect(html).toContain('<img class="csg-expand-icon" src="cid:csg-icon-expand"/>');
		expect(html).toContain('<td style="" class="csg-expand-iconWrapper">');
	});

	it('should render the inner text in the content cell of the second row', () => {
		const html = render({ title: 'T' }, '<p>Body</p>');

		expect(html).toContain('<td style="" class="csg-expand-content"><p>Body</p></td>');
		expect(html.indexOf('csg-expand-title')).toBeLessThan(html.indexOf('csg-expand-content'));
	});

	it('should render an empty first cell in the content row', () => {
		const html = render({ title: 'T' }, '<p>Body</p>');

		expect(html).toContain('<tr><td style=""/><td style="" class="csg-expand-content">');
	});

	it('should use the expand class on the table', () => {
		const html = render({ title: 'T' }, '<p>Body</p>');

		expect(html.startsWith('<table')).toBe(true);
		expect(html).toMatch(/class="csg-expand csg-commonTable"/u);
	});

	it('should return an empty string when there is no text', () => {
		expect(render({ title: 'T' }, '')).toBe('');
		expect(render({ title: 'T' }, null)).toBe('');
	});

	it('should export styles that contain the expand class', () => {
		expect(styles).toContain('.csg-expand {');
	});
});
