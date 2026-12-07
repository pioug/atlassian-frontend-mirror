import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { Mark } from '@atlaskit/editor-prosemirror/model';

import link, { styles } from '../../../marks/link';

describe('link mark serializer', () => {
	const create = (attrs: { href: string; title?: string }) =>
		defaultSchema.marks.link.create(attrs);

	it('should render an anchor with href, title and class', () => {
		// the default schema link mark has no title attribute, so build the mark by hand
		const mark = {
			attrs: { href: 'https://example.com/a', title: 'My title' },
		} as unknown as Mark;

		expect(link({ mark, text: 'go' })).toBe(
			'<a href="https://example.com/a" title="My title" class="csg-mark-link">go</a>',
		);
	});

	it('should omit the title attribute when there is no title', () => {
		const mark = create({ href: 'https://example.com/a' });

		expect(link({ mark, text: 'go' })).toBe(
			'<a href="https://example.com/a" class="csg-mark-link">go</a>',
		);
	});

	it('should keep an absolute url when a baseURL is given', () => {
		const mark = create({ href: 'https://other.com/x' });

		expect(link({ mark, text: 'go', context: { baseURL: 'https://example.com' } })).toBe(
			'<a href="https://other.com/x" class="csg-mark-link">go</a>',
		);
	});

	it('should resolve a relative url against the baseURL', () => {
		const mark = create({ href: '/wiki/page' });

		expect(link({ mark, text: 'go', context: { baseURL: 'https://example.com/base/' } })).toBe(
			'<a href="https://example.com/wiki/page" class="csg-mark-link">go</a>',
		);
	});

	it('should keep a relative url unchanged when there is no baseURL', () => {
		const mark = create({ href: '/wiki/page' });

		expect(link({ mark, text: 'go' })).toBe('<a href="/wiki/page" class="csg-mark-link">go</a>');
	});

	it('should keep a relative url unchanged when the context has no baseURL', () => {
		const mark = create({ href: '/wiki/page' });

		expect(link({ mark, text: 'go', context: {} })).toBe(
			'<a href="/wiki/page" class="csg-mark-link">go</a>',
		);
	});

	it('should keep the href unchanged when the baseURL is invalid', () => {
		const mark = create({ href: '/wiki/page' });

		expect(link({ mark, text: 'go', context: { baseURL: 'not a url' } })).toBe(
			'<a href="/wiki/page" class="csg-mark-link">go</a>',
		);
	});

	it('should export styles containing the csg-mark-link class', () => {
		expect(styles).toContain('.csg-mark-link {');
	});
});
