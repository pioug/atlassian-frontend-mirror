import { doc, li, ul, p, taskItem, taskList } from '@atlaskit/editor-test-helpers/doc-builder';
import { defaultSchema } from '@atlaskit/editor-test-helpers/schema';

import { MarkdownSerializer } from '../../../serializer';
import { marks, nodes } from '../../../serializer-nodes';

// @ts-expect-error - Our node definitions are not compatible with prosemirror-markdown types
const markdownSerializer = new MarkdownSerializer(nodes, marks);

describe('taskList nested in a list', () => {
	// taskList/taskItem are now supported by the Markdown serializer, so a taskList nested inside a
	// bullet list item serializes its items as GFM task lines instead of throwing.
	it('serializes a taskList nested inside a bullet list item', () => {
		const result = markdownSerializer.serialize(
			doc(
				ul(
					li(p('A '), taskList({})(taskItem({ state: 'TODO' })('action item'))),
					li(p('B')),
					li(p('C')),
				),
			)(defaultSchema),
		);

		// Assert the full serialized output: the task item is nested (indented) under list item
		// "A", and the sibling items "B" and "C" are preserved.
		expect(result).toBe(
			'* A \n' + '\n' + '    * [ ] action item\n' + '    \n' + '* B\n' + '* C\n' + '\n',
		);
	});
});
