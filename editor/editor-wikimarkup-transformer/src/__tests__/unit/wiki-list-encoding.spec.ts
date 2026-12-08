import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../encoder';
import { WikiMarkupTransformer } from '../../index';

describe('wiki list encoding', () => {
	const paragraph = (value: string) => schema.node('paragraph', null, [schema.text(value)]);

	it('prefixes nested ordered items with both list markers', () => {
		const nested = schema.node('orderedList', null, [
			schema.node('listItem', null, [paragraph('Child')]),
		]);
		const list = schema.node('bulletList', null, [
			schema.node('listItem', null, [paragraph('Parent'), nested]),
			schema.node('listItem', null, [paragraph('Sibling')]),
		]);

		expect(encode(list)).toBe('* Parent\n*# Child\n* Sibling');
	});

	it('uses distinct task and decision representations', () => {
		const taskList = schema.node('taskList', { localId: 't' }, [
			schema.node('taskItem', { localId: 'a', state: 'DONE' }, [schema.text('Reviewed')]),
			schema.node('taskItem', { localId: 'b', state: 'TODO' }, [schema.text('Publish')]),
		]);
		const decisionList = schema.node('decisionList', { localId: 'd' }, [
			schema.node('decisionItem', { localId: 'c', state: 'DECIDED' }, [schema.text('Ship')]),
		]);

		expect(encode(taskList)).toBe('* -Reviewed-\n* Publish');
		expect(encode(decisionList)).toBe('* <> Ship');
	});
});

it('keeps a code macro in its list item before emitting the next item', () => {
	const paragraph = (text: string) =>
		defaultSchema.node('paragraph', null, defaultSchema.text(text));
	const code = defaultSchema.node(
		'codeBlock',
		{ language: 'python' },
		defaultSchema.text('print(1)'),
	);
	const list = defaultSchema.node('bulletList', null, [
		defaultSchema.node('listItem', null, [paragraph('Example'), code]),
		defaultSchema.node('listItem', null, paragraph('Next')),
	]);
	const doc = defaultSchema.node('doc', null, list);

	expect(new WikiMarkupTransformer().encode(doc)).toBe(
		'* Example\n{code:python}print(1){code}\n* Next',
	);
});
