import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { reduce } from '../../../traverse/reduce';
import emojisDoc from './__fixtures__/multiple-emojis.json';

describe.each([false, true])('Traverse#reduce (immutable traversal: %s)', (immutableTraversal) => {
	beforeEach(() => {
		(immutableTraversal ? passGate : failGate)('platform_editor_adf_immutable_traversal');
	});

	it('should return a string text joined', () => {
		expect(
			reduce(
				emojisDoc,
				(acc, node) =>
					node.type === 'emoji' ? (acc += `| ${node.attrs!.text}: ${node.attrs!.shortName}`) : acc,
				'',
			),
		).toEqual('| 😀: :grinning:| 🤦‍♂️: :man_facepalming:| 🇷🇺: :flag_ru:| :wtf:: :wtf:');
	});

	it('should match all elements and return a string', () => {
		expect(
			reduce(
				emojisDoc,
				(acc, node) =>
					(acc +=
						node.type === 'emoji'
							? `| ${node.attrs!.text}: ${node.attrs!.shortName}`
							: `| ${node.type}`),
				'',
			),
		).toEqual(
			'| doc| paragraph| 😀: :grinning:| text| paragraph| 🤦‍♂️: :man_facepalming:| text| paragraph| 🇷🇺: :flag_ru:| text| paragraph| :wtf:: :wtf:| text',
		);
	});
});

describe('Traverse#reduce with frozen documents', () => {
	it('extracts text and counts nodes without changing frozen input', () => {
		passGate('platform_editor_adf_immutable_traversal');
		const paragraph = {
			type: 'paragraph',
			content: [{ type: 'text', text: 'Earlier steering instruction' }],
		};
		const doc = { type: 'doc', version: 1, content: [paragraph] };
		for (const value of [doc, doc.content, paragraph, paragraph.content, paragraph.content[0]]) {
			Object.freeze(value);
		}

		expect(reduce(doc, (text, node) => (node.type === 'text' ? text + node.text : text), '')).toBe(
			'Earlier steering instruction',
		);
		expect(
			reduce<Record<string, number>>(
				doc,
				(counts, node) => {
					counts[node.type] = (counts[node.type] || 0) + 1;
					return counts;
				},
				{},
			),
		).toEqual({ doc: 1, paragraph: 1, text: 1 });
		expect(doc.content).toEqual([paragraph]);
		expect(paragraph.content).toEqual([{ type: 'text', text: 'Earlier steering instruction' }]);
	});
});
