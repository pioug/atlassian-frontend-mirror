import { nodeSerializers } from '../../entry-points/node-serializers';
import blockCard from '../../nodes/block-card';
import bodiedExtension from '../../nodes/bodiedExtension';
import bodiedSyncBlock from '../../nodes/bodiedSyncBlock';
import expand from '../../nodes/expand';
import inlineCard from '../../nodes/inline-card';
import panel from '../../nodes/panel';
import paragraph from '../../nodes/paragraph';
import table from '../../nodes/table';
import taskItem from '../../nodes/task-item';
import text from '../../nodes/text';

describe('nodeSerializers', () => {
	it('should map every key to a function', () => {
		const keys = Object.keys(nodeSerializers);

		expect(keys.length).toBeGreaterThan(0);
		keys.forEach((key) => {
			expect(typeof nodeSerializers[key]).toBe('function');
		});
	});

	it.each(['image', 'placeholder'])('should render an empty string for %s', (key) => {
		// @ts-expect-error TS2532, TS2722: current noUncheckedIndexedAccess diagnostic.
		const output = nodeSerializers[key]({
			node: {} as never,
			attrs: {},
			marks: [],
			text: 'ignored',
		});

		expect(output).toBe('');
	});

	it('should share the empty serializer between image and placeholder', () => {
		expect(nodeSerializers.image).toBe(nodeSerializers.placeholder);
	});

	it.each([
		['extension', 'bodiedExtension'],
		['syncBlock', 'bodiedExtension'],
		['embedCard', 'inlineCard'],
		['blockTaskItem', 'taskItem'],
		['nestedExpand', 'expand'],
	])('should point the alias %s at the serializer of %s', (alias, target) => {
		expect(nodeSerializers[alias]).toBe(nodeSerializers[target]);
	});

	it.each([
		['blockCard', blockCard],
		['bodiedExtension', bodiedExtension],
		['bodiedSyncBlock', bodiedSyncBlock],
		['expand', expand],
		['inlineCard', inlineCard],
		['panel', panel],
		['paragraph', paragraph],
		['table', table],
		['taskItem', taskItem],
		['text', text],
	])('should map %s to the default export of its node file', (key, serializer) => {
		expect(nodeSerializers[key]).toBe(serializer);
	});

	it('should not have a serializer for an unregistered node type', () => {
		expect(nodeSerializers.doc).toBeUndefined();
	});
});
