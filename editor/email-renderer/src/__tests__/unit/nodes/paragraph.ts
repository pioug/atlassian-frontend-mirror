import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import paragraph, { styles } from '../../../nodes/paragraph';

const render = (json: Record<string, unknown>, text?: string | null): string => {
	const node = defaultSchema.nodeFromJSON({ type: 'paragraph', ...json });
	return paragraph({ node, attrs: node.attrs, marks: node.marks, text });
};

describe('paragraph node serializer', () => {
	it('should render a p tag with the paragraph class and text', () => {
		expect(render({}, 'hi')).toBe('<p class="csg-p">hi</p>');
	});

	it('should render a non-breaking space when text is empty', () => {
		expect(render({}, '')).toBe('<p class="csg-p">&nbsp;</p>');
	});

	it('should render a non-breaking space when text is undefined or null', () => {
		expect(render({})).toBe('<p class="csg-p">&nbsp;</p>');
		expect(render({}, null)).toBe('<p class="csg-p">&nbsp;</p>');
	});

	it('should wrap the paragraph in a div for an alignment mark', () => {
		const html = render({ marks: [{ type: 'alignment', attrs: { align: 'center' } }] }, 'hi');
		expect(html).toBe('<div class="csg-mark-alignment-center"><p class="csg-p">hi</p></div>');
	});

	it('should wrap the paragraph in an indentation table for an indentation mark', () => {
		const html = render({ marks: [{ type: 'indentation', attrs: { level: 2 } }] }, 'hi');
		expect(html).toMatch(/^<table /u);
		expect(html).toContain('class="csg-mark-indentation-2"');
		expect(html).toContain('<p class="csg-p">hi</p>');
	});

	it('should export styles containing the paragraph class', () => {
		expect(styles).toContain('.csg-p');
	});
});
