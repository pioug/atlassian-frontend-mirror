import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import bulletList, { styles as bulletListStyles } from '../../../nodes/bullet-list';
import listItem, { styles as listItemStyles } from '../../../nodes/list-item';
import orderedList, { styles as orderedListStyles } from '../../../nodes/ordered-list';

describe('bulletList node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'bulletList' });

	it('should render a ul tag with the class and inner items', () => {
		expect(bulletList({ node, attrs: node.attrs, marks: node.marks, text: '<li>a</li>' })).toBe(
			'<ul class="csg-ul"><li>a</li></ul>',
		);
	});

	it('should render a self-closing ul when text is empty', () => {
		expect(bulletList({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe(
			'<ul class="csg-ul"/>',
		);
	});

	it('should export styles containing the list classes', () => {
		expect(bulletListStyles).toContain('.csg-ul');
		expect(bulletListStyles).toContain('.csg-li');
	});
});

describe('orderedList node serializer', () => {
	const render = (attrs?: Record<string, number>, text = '<li>a</li>'): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'orderedList', attrs });
		return orderedList({ node, attrs: node.attrs, marks: node.marks, text });
	};

	it('should render an ol tag with the class and a default start of 1', () => {
		expect(render()).toBe('<ol class="csg-ol" start="1"><li>a</li></ol>');
	});

	it('should render the start attribute from order', () => {
		expect(render({ order: 5 })).toBe('<ol class="csg-ol" start="5"><li>a</li></ol>');
	});

	it('should render start 0 for order 0', () => {
		expect(render({ order: 0 })).toContain('start="0"');
	});

	it('should not render start for a negative order', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'orderedList' });
		expect(orderedList({ node, attrs: { order: -1 }, marks: [], text: 'x' })).toBe(
			'<ol class="csg-ol">x</ol>',
		);
	});

	it('should not render start for a non-integer order', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'orderedList' });
		expect(orderedList({ node, attrs: { order: 1.5 }, marks: [], text: 'x' })).toBe(
			'<ol class="csg-ol">x</ol>',
		);
	});

	it('should not render start when order is missing', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'orderedList' });
		expect(orderedList({ node, attrs: {}, marks: [], text: 'x' })).toBe(
			'<ol class="csg-ol">x</ol>',
		);
	});

	it('should export styles containing the list classes', () => {
		expect(orderedListStyles).toContain('.csg-ol');
	});
});

describe('listItem node serializer', () => {
	const para = { type: 'paragraph', content: [{ type: 'text', text: 'a' }] };
	const nested = (type: string) => ({ type, content: [] });

	const render = (content: unknown[]): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'listItem', content });
		return listItem({ node, attrs: node.attrs, marks: node.marks, text: 'TEXT' });
	};

	it('should render a plain li for a paragraph child', () => {
		expect(render([para])).toBe('<li class="csg-li">TEXT</li>');
	});

	it('should render a plain li when there are no children', () => {
		expect(render([])).toBe('<li class="csg-li">TEXT</li>');
	});

	it.each(['bulletList', 'orderedList', 'taskList'])(
		'should render a wrapper li when the only child is a %s',
		(type) => {
			expect(render([nested(type)])).toBe(
				'<li class="csg-li csg-li-wrapper" style="list-style-type: none;">TEXT</li>',
			);
		},
	);

	it('should render a wrapper li when all children are lists', () => {
		const html = render([nested('bulletList'), nested('orderedList')]);
		expect(html).toContain('csg-li-wrapper');
	});

	it('should render a plain li when a paragraph is mixed with a list', () => {
		expect(render([para, nested('bulletList')])).toBe('<li class="csg-li">TEXT</li>');
	});

	it('should export styles containing the li and wrapper classes', () => {
		expect(listItemStyles).toContain('.csg-li {');
		expect(listItemStyles).toContain('.csg-li-wrapper');
	});
});
