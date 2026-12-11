import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { traverse } from '../../../traverse/traverse';
import type { ADFEntity } from '../../../types';
import deepDoc from './__fixtures__/deep-adf.json';
import emojiDoc from './__fixtures__/emoji.json';
import mentionsDoc from './__fixtures__/mentions.json';

describe.each([false, true])('Traverse (immutable traversal: %s)', (immutableTraversal) => {
	beforeEach(() => {
		(immutableTraversal ? passGate : failGate)('platform_editor_adf_immutable_traversal');
	});

	it('should call a callback for all nodes of a given type', () => {
		const visitor = jest.fn();
		traverse(mentionsDoc, {
			mention: visitor,
		});

		expect(visitor).toHaveBeenCalledTimes(5);
		expect(visitor).toHaveBeenLastCalledWith(
			{
				type: 'mention',
				attrs: {
					id: 'all',
					text: '@all',
					accessLevel: 'CONTAINER',
				},
			},
			expect.objectContaining({}),
			expect.any(Number),
			2,
		);
	});

	it('should remove node when visitor returns false', () => {
		expect(
			traverse(emojiDoc, {
				emoji: () => false,
			}),
		).toEqual({
			type: 'doc',
			version: 1,
			content: [
				{
					type: 'paragraph',
					content: [
						{ type: 'text', text: 'My favourite emoji is ' },
						{ type: 'text', text: ' . What is yours?' },
					],
				},
			],
		});
	});

	it('should replace a node when visitor returns a new adf node', () => {
		const result = traverse(mentionsDoc, {
			mention: (node) => ({
				...node,
				attrs: { ...node.attrs, text: `${node.attrs!.text} – updated` },
			}),
		});
		expect(result).not.toEqual(mentionsDoc);
		expect(JSON.stringify(result)).toContain('updated');
	});

	it('should not process children nodes if parent node has been removed', () => {
		const visitor = jest.fn();
		traverse(emojiDoc, {
			paragraph: () => false,
			emoji: visitor,
		});
		expect(visitor).not.toHaveBeenCalled();
	});

	it('should support "any" as a type', () => {
		const visitor = jest.fn();
		traverse(emojiDoc, {
			any: visitor,
		});
		expect(visitor).toHaveBeenCalledTimes(5);
	});

	it('should provide depth in visitor', () => {
		let maxDepth = 0;
		let listItemDepth = 0;
		traverse(deepDoc, {
			any: (_node, _parent, _index, depth) => {
				maxDepth = Math.max(depth, maxDepth);
			},
			listItem: (_node, _parent, _index, depth) => {
				listItemDepth = Math.max(depth, listItemDepth);
			},
		});
		expect(maxDepth).toEqual(21);
		expect(listItemDepth).toEqual(19);
	});

	it('should correctly pass reference to parent in visitor', () => {
		const doc = {
			type: 'doc',
			version: 1,
			content: [
				{
					type: 'paragraph',
					content: [
						{
							type: 'text',
							text: 'fizz buzz',
						},
					],
				},
			],
		};
		expect.assertions(2);
		traverse(doc, {
			paragraph: (node, parent) => {
				expect(parent).toEqual({ node: doc, parent: { node: undefined } });
			},

			text: (node, parent) => {
				expect(parent).toEqual({
					node: doc.content[0],
					parent: { node: doc, parent: { node: undefined } },
				});
			},
		});
	});

	it('should allow node mutation outside of traversal using references', () => {
		const mentions: any = [];
		const doc: typeof mentionsDoc = JSON.parse(JSON.stringify(mentionsDoc));

		// collect all mentions
		traverse(doc, {
			mention: (node) => {
				mentions.push(node);
				return node;
			},
		});

		// mutate mentions
		mentions.forEach((node: any) => {
			node.attrs.text = 'modified';
		});

		// 'Expect' should be called for each mention node
		expect.assertions(mentions.length);
		// assert mutation
		traverse(doc, {
			mention: (node: any) => {
				expect(node.attrs.text).toEqual('modified');
				return node;
			},
		});
	});

	it('preserves mutable visitor results retained by later sibling visitors', () => {
		const paragraph: ADFEntity = { type: 'paragraph', content: [] };
		const inlineCard: ADFEntity = {
			type: 'inlineCard',
			attrs: { url: 'https://example.com/retained-link' },
		};
		const result = traverse(
			{ type: 'doc', content: [{ type: 'paragraph' }, { type: 'embedCard' }] },
			{
				paragraph: () => paragraph,
				embedCard: () => {
					paragraph.content?.push(inlineCard);
					return false;
				},
			},
		);

		expect(result).toEqual({
			type: 'doc',
			content: [{ type: 'paragraph', content: [inlineCard] }],
		});
		expect(result && result.content?.[0]).toBe(paragraph);
	});
});

describe('Traverse with frozen documents', () => {
	beforeEach(() => {
		passGate('platform_editor_adf_immutable_traversal');
	});

	it.each([false, true])(
		'preserves frozen input when the visitor returns the original node: %s',
		(returnsOriginal) => {
			const paragraph = {
				type: 'paragraph',
				content: [{ type: 'text', text: 'Earlier steering instruction' }],
			};
			const doc = { type: 'doc', version: 1, content: [paragraph] };
			for (const value of [doc, doc.content, paragraph, paragraph.content, paragraph.content[0]]) {
				Object.freeze(value);
			}

			expect(
				traverse(doc, {
					doc: () => (returnsOriginal ? doc : undefined),
					paragraph: () => (returnsOriginal ? paragraph : undefined),
				}),
			).toEqual(doc);
			expect(doc.content).toEqual([paragraph]);
			expect(paragraph.content).toEqual([{ type: 'text', text: 'Earlier steering instruction' }]);
		},
	);

	it('copies a frozen replacement before transforming its children', () => {
		const replacement = Object.freeze({
			type: 'paragraph',
			content: [{ type: 'text', text: 'Replacement instruction' }],
		});
		const doc = { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [] }] };

		expect(
			traverse(doc, {
				paragraph: () => replacement,
				text: (node) => ({ ...node, text: 'Updated instruction' }),
			}),
		).toEqual({
			type: 'doc',
			version: 1,
			content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Updated instruction' }] }],
		});
		expect(replacement.content).toEqual([{ type: 'text', text: 'Replacement instruction' }]);
	});
});
