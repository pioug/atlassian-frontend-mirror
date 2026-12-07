import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import heading, { styles } from '../../../nodes/heading';

const render = (level: number, text: string, marks: unknown[] = []): string => {
	const node = defaultSchema.nodeFromJSON({ type: 'heading', attrs: { level }, marks });
	return heading({ node, attrs: node.attrs, marks: node.marks, text });
};

describe('heading node serializer', () => {
	it.each([1, 2, 3, 4, 5, 6])('should render level %i as an h%i tag with its class', (level) => {
		expect(render(level, 'Title')).toBe(`<h${level} class="csg-h${level}">Title</h${level}>`);
	});

	it('should wrap the heading in a div for an alignment mark', () => {
		const html = render(2, 'Title', [{ type: 'alignment', attrs: { align: 'end' } }]);
		expect(html).toBe('<div class="csg-mark-alignment-end"><h2 class="csg-h2">Title</h2></div>');
	});

	it('should wrap the heading in an indentation table for an indentation mark', () => {
		const html = render(1, 'Title', [{ type: 'indentation', attrs: { level: 1 } }]);
		expect(html).toMatch(/^<table /u);
		expect(html).toContain('class="csg-mark-indentation-1"');
		expect(html).toContain('<h1 class="csg-h1">Title</h1>');
	});

	it('should render a self-closing tag when text is empty', () => {
		expect(render(3, '')).toBe('<h3 class="csg-h3"/>');
	});

	it('should export styles containing every heading class', () => {
		[1, 2, 3, 4, 5, 6].forEach((level) => expect(styles).toContain(`.csg-h${level} {`));
	});
});
