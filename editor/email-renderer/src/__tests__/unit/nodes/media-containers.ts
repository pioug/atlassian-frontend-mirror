import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import caption, { styles as captionStyles } from '../../../nodes/caption';
import mediaGroup from '../../../nodes/media-group';
import mediaSingle, { styles as mediaSingleStyles } from '../../../nodes/media-single';

describe('media-single node serializer', () => {
	type Attrs = { layout?: string; width?: number; widthType?: string };

	const render = (attrs: Attrs, marks: object[] = [], baseURL?: string): string => {
		const node = defaultSchema.nodeFromJSON({
			type: 'mediaSingle',
			attrs: { layout: 'center', ...attrs },
			marks,
		});
		return mediaSingle({
			node,
			attrs: node.attrs,
			marks: node.marks,
			text: '<img/>',
			context: baseURL ? { baseURL } : undefined,
		});
	};

	it('should render the inner text in a div with the layout class', () => {
		expect(render({ layout: 'center', width: 50 })).toBe(
			'<div style="width: 50%;max-width: 100%;" class="csg-media-single-center"><img/></div>',
		);
	});

	it.each(['center', 'wrap-left', 'wrap-right', 'align-start', 'align-end'])(
		'should use the %s layout class',
		(layout) => {
			expect(render({ layout, width: 50 })).toContain(`class="csg-media-single-${layout}"`);
		},
	);

	describe('percentage sizing', () => {
		it('should use the width as a percentage by default', () => {
			expect(render({ width: 40 })).toContain('width: 40%;');
		});

		it('should cap the percentage at 100', () => {
			expect(render({ width: 150, widthType: 'percent' })).toContain('width: 100%;');
		});

		it('should use auto when there is no width', () => {
			expect(render({})).toContain('width: auto;');
			expect(render({ width: 0 })).toContain('width: auto;');
		});
	});

	describe('pixel sizing', () => {
		it('should use the width in pixels', () => {
			expect(render({ width: 300, widthType: 'pixel' })).toContain('width: 300px;');
		});

		it('should not cap a pixel width at 100', () => {
			expect(render({ width: 800, widthType: 'pixel' })).toContain('width: 800px;');
		});

		it('should use auto when there is no pixel width', () => {
			expect(render({ widthType: 'pixel' })).toContain('width: auto;');
		});
	});

	describe('wide and full width layouts', () => {
		it.each(['wide', 'full-width'])('should ignore the width for the %s layout', (layout) => {
			const html = render({ layout, width: 30 });

			expect(html).toContain('width: 100%;');
			expect(html).not.toContain('width: 30%;');
			expect(html).toContain(`class="csg-media-single-${layout}"`);
		});

		it('should ignore a pixel width for the wide layout', () => {
			expect(render({ layout: 'wide', width: 300, widthType: 'pixel' })).toContain('width: 100%;');
		});
	});

	it('should always set a max width of 100 percent', () => {
		expect(render({ width: 10 })).toContain('max-width: 100%;');
	});

	it('should apply the link mark around the div', () => {
		const html = render(
			{ width: 50 },
			[{ type: 'link', attrs: { href: '/page' } }],
			'https://a.io',
		);

		expect(html.startsWith('<a href="https://a.io/page" class="csg-mark-link"><div')).toBe(true);
		expect(html.endsWith('</div></a>')).toBe(true);
	});

	it('should export styles that contain every layout class', () => {
		['wide', 'full-width', 'center', 'wrap-right', 'wrap-left', 'align-end', 'align-start'].forEach(
			(layout) => {
				expect(mediaSingleStyles).toContain(`.csg-media-single-${layout} {`);
			},
		);
	});
});

describe('caption node serializer', () => {
	const node = defaultSchema.nodeFromJSON({
		type: 'caption',
		content: [{ type: 'text', text: 'hello' }],
	});

	it('should render the text in a div with the caption class', () => {
		expect(caption({ node, attrs: node.attrs, marks: node.marks, text: 'hello' })).toBe(
			'<div class="csg-caption">hello</div>',
		);
	});

	it('should render a non breaking space when there is no text', () => {
		const empty = defaultSchema.nodeFromJSON({ type: 'caption' });

		expect(caption({ node: empty, attrs: empty.attrs, marks: empty.marks, text: '' })).toBe(
			'<div class="csg-caption">&nbsp;</div>',
		);
		expect(caption({ node: empty, attrs: empty.attrs, marks: empty.marks, text: null })).toBe(
			'<div class="csg-caption">&nbsp;</div>',
		);
	});

	it('should apply the marks of the node around the div', () => {
		const linkMark = defaultSchema.marks.link.create({ href: 'https://example.com/x' });
		const html = caption({ node, attrs: node.attrs, marks: [linkMark], text: 'hello' });

		expect(html).toContain('<a href="https://example.com/x" class="csg-mark-link">');
		expect(html).toContain('<div class="csg-caption">hello</div></a>');
	});

	it('should resolve a relative link mark against the base url in the context', () => {
		const linkMark = defaultSchema.marks.link.create({ href: '/wiki/page' });
		const html = caption({
			node,
			attrs: node.attrs,
			marks: [linkMark],
			text: 'hello',
			context: { baseURL: 'https://example.atlassian.net' },
		});

		expect(html).toContain('href="https://example.atlassian.net/wiki/page"');
	});

	it('should export styles that contain the caption class', () => {
		expect(captionStyles).toContain('.csg-caption {');
	});
});

describe('media-group node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'mediaGroup' });

	it('should render the inner text in a full width div', () => {
		expect(mediaGroup({ node, attrs: node.attrs, marks: node.marks, text: '<p>a</p>' })).toBe(
			'<div style="width: 100%;"><p>a</p></div>',
		);
	});

	it('should render a self closing div when there is no text', () => {
		expect(mediaGroup({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe(
			'<div style="width: 100%;"/>',
		);
		expect(mediaGroup({ node, attrs: node.attrs, marks: node.marks })).toBe(
			'<div style="width: 100%;"/>',
		);
	});
});
