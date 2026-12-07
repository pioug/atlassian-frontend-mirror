import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import { Fragment } from '@atlaskit/editor-prosemirror/model';

import { ensureBlocks, ensureInline } from '../../utils';

describe('Jira content normalization', () => {
	it('adds a leading paragraph only when a list item starts with a nested list', () => {
		const { paragraph, listItem, bulletList } = schema.nodes;
		const nested = bulletList.createChecked(null, listItem.createChecked(null, paragraph.create()));
		const fragment = Fragment.from(nested);

		expect(
			ensureBlocks(fragment, schema, listItem).eq(Fragment.fromArray([paragraph.create(), nested])),
		).toBe(true);
		expect(ensureBlocks(fragment, schema).eq(fragment)).toBe(true);
	});

	it('keeps allowed inline marks and converts a block to its plain text', () => {
		const strong = schema.marks.strong.create();
		const em = schema.marks.em.create();
		const fragment = Fragment.fromArray([
			schema.text('marked', [strong, em]),
			schema.nodes.paragraph.create(null, schema.text('plain', [em])),
		]);

		const inline = ensureInline(schema, fragment, [strong]);
		expect(
			inline.eq(Fragment.fromArray([schema.text('marked', [strong]), schema.text('plain')])),
		).toBe(true);
	});
});
