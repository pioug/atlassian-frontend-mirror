import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import { Fragment } from '@atlaskit/editor-prosemirror/model';

import {
	blockquoteContentWrapper,
	docContentWrapper,
	listContentWrapper,
} from '../content-wrapper';

describe('Confluence content wrappers', () => {
	it('retains original markup for blocks that cannot appear inside blockquotes', () => {
		const heading = schema.nodes.heading.create({ level: 2 }, schema.text('original'));
		const root = new DOMParser().parseFromString('<h2>original</h2>', 'application/xhtml+xml');
		const fragment = Fragment.from(heading);
		const wrapped = blockquoteContentWrapper(
			schema,
			fragment,
			new WeakMap([[heading, root.documentElement]]),
		);

		expect(wrapped.child(0).type).toBe(schema.nodes.paragraph);
		const inline = wrapped.child(0).child(0);
		expect(inline.type).toBe(schema.nodes.confluenceUnsupportedInline);
		expect(inline.attrs.cxhtml).toContain('original</h2>');
	});

	it('promotes top-level unsupported content without losing its stored representation', () => {
		const opaque = '<custom>kept</custom>';
		const inline = schema.nodes.confluenceUnsupportedInline.create({ cxhtml: opaque });
		const wrapped = docContentWrapper(schema, Fragment.from(inline), new WeakMap());

		expect(wrapped.childCount).toBe(1);
		expect(wrapped.child(0).type).toBe(schema.nodes.confluenceUnsupportedBlock);
		expect(wrapped.child(0).attrs.cxhtml).toBe(opaque);
	});

	it('wraps each run of top-level inline content without merging across a block', () => {
		const { paragraph, rule, hardBreak } = schema.nodes;
		const boundary = rule.create();
		const content = Fragment.fromArray([
			schema.text('first'),
			hardBreak.create(),
			schema.text('second'),
			boundary,
			schema.text('last'),
		]);

		const wrapped = docContentWrapper(schema, content, new WeakMap());

		expect(
			wrapped.eq(
				Fragment.fromArray([
					paragraph.create(null, [schema.text('first'), hardBreak.create(), schema.text('second')]),
					boundary,
					paragraph.create(null, schema.text('last')),
				]),
			),
		).toBe(true);
	});

	it('wraps loose list content while preserving existing list items', () => {
		const { paragraph, listItem } = schema.nodes;
		const loose = paragraph.create(null, schema.text('one'));
		const item = listItem.create(null, paragraph.create(null, schema.text('two')));
		const wrapped = listContentWrapper(schema, Fragment.fromArray([loose, item]), new WeakMap());

		expect(wrapped.childCount).toBe(2);
		expect(wrapped.child(0).eq(listItem.create(null, loose))).toBe(true);
		expect(wrapped.child(1)).toBe(item);
	});
});
