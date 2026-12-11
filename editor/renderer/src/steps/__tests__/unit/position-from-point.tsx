import React from 'react';

import { IntlProvider } from 'react-intl';

import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { render as renderReact } from '@atlassian/testing-library/render';

import { ReactSerializer } from '../../../entry-points/serializer-default';
import { getPositionFromPoint } from '../../position-from-point';

jest.mock('@compiled/react/runtime', () => ({
	...jest.requireActual('@compiled/react/runtime'),
	CS: () => null,
}));

const CODE = 'line one\nline two';
const CLICK_Y = 240;

const adf = {
	type: 'doc',
	version: 1,
	content: [
		{ type: 'paragraph', content: [{ type: 'text', text: 'Hello world' }] },
		{
			type: 'paragraph',
			content: [
				{ type: 'text', text: 'Second ' },
				{ type: 'text', text: 'bold', marks: [{ type: 'strong' }] },
				{ type: 'text', text: ' ' },
				{ type: 'mention', attrs: { id: 'abc', text: '@Jim' } },
				{ type: 'text', text: ' after' },
			],
		},
		{
			type: 'codeBlock',
			attrs: { language: 'javascript' },
			content: [{ type: 'text', text: CODE }],
		},
		{
			type: 'bulletList',
			content: [
				{
					type: 'listItem',
					content: [
						{ type: 'paragraph', content: [{ type: 'text', text: 'Item' }] },
						{ type: 'codeBlock', attrs: {}, content: [{ type: 'text', text: 'nested code' }] },
					],
				},
			],
		},
		{
			type: 'table',
			attrs: { isNumberColumnEnabled: true, layout: 'default' },
			content: [
				{
					type: 'tableRow',
					content: [
						{
							type: 'tableHeader',
							attrs: {},
							content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Header cell' }] }],
						},
						{
							type: 'tableHeader',
							attrs: {},
							content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Second header' }] }],
						},
					],
				},
				{
					type: 'tableRow',
					content: [
						{
							type: 'tableCell',
							attrs: {},
							content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Body cell' }] }],
						},
						{
							type: 'tableCell',
							attrs: {},
							content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Second body' }] }],
						},
					],
				},
			],
		},
		{ type: 'paragraph', content: [{ type: 'text', text: 'Last' }] },
	],
};

describe('getPositionFromPoint', () => {
	let container: HTMLElement;
	let unmount: () => void;
	let doc: PMNode;

	const render = () => {
		container = document.createElement('div');
		document.body.appendChild(container);
		doc = schema.nodeFromJSON(adf);
		const serializer = new ReactSerializer({ surroundTextNodesWithTextWrapper: true });
		const content = serializer.serializeFragment(doc.content);
		({ unmount } = renderReact(<IntlProvider locale="en">{content}</IntlProvider>, { container }));
	};

	/** ProseMirror position of `offset` characters into the first text node containing `text`. */
	const posOf = (text: string, offset: number): number => {
		let found: number | null = null;
		doc.descendants((node, pos) => {
			if (found === null && node.isText && node.text?.includes(text)) {
				found = pos + (node.text?.indexOf(text) ?? 0) + offset;
			}
			return found === null;
		});
		if (found === null) {
			throw new Error(`"${text}" is not in the document`);
		}
		return found;
	};

	const domTextNode = (text: string, within: Element = container): Text => {
		const walker = document.createTreeWalker(within, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			if (node.textContent?.includes(text)) {
				return node as Text;
			}
		}
		throw new Error(`No rendered text node contains "${text}"`);
	};

	// jsdom has no layout, so neither caret-from-point API exists; stand one in for the click.
	const caretAt = (node: Node, offset: number) => {
		Object.defineProperty(document, 'caretRangeFromPoint', {
			configurable: true,
			value: () => {
				const range = document.createRange();
				range.setStart(node, offset);
				range.collapse(true);
				return range;
			},
		});
	};

	afterEach(() => {
		unmount();
		container.remove();
		Reflect.deleteProperty(document, 'caretRangeFromPoint');
	});

	it('maps a point in plain text to the character position', () => {
		render();
		caretAt(domTextNode('Hello world'), 6);

		expect(getPositionFromPoint(container, 10, CLICK_Y)).toEqual({
			pos: posOf('Hello world', 6),
			viewportTop: CLICK_Y,
			textAfter: 'world',
		});
	});

	it('has no text after a point between elements, where the caret offset counts children', () => {
		render();
		const paragraph = domTextNode('Hello world').parentElement?.closest('p');
		if (!paragraph) {
			throw new Error('"Hello world" rendered outside a paragraph');
		}
		caretAt(paragraph, 0);

		expect(getPositionFromPoint(container, 10, CLICK_Y)?.textAfter).toBe('');
	});

	it('counts marks by character and inline nodes as one position', () => {
		render();
		caretAt(domTextNode('bold'), 2);
		expect(getPositionFromPoint(container, 10, CLICK_Y)?.pos).toBe(posOf('bold', 2));

		caretAt(domTextNode(' after'), 3);
		expect(getPositionFromPoint(container, 10, CLICK_Y)?.pos).toBe(posOf(' after', 3));
	});

	it('puts a point inside an inline node before the node', () => {
		render();
		caretAt(domTextNode('@Jim'), 2);

		// "Second bold " ends right before the mention.
		expect(getPositionFromPoint(container, 10, CLICK_Y)).toMatchObject({
			pos: posOf('Second ', 0) + 'Second bold '.length,
			// The mention's rendered text is not document text, so there is no text to check against at `pos`.
			textAfter: '',
		});
	});

	it('has the rest of the text node after a point in marked text', () => {
		render();
		caretAt(domTextNode('bold'), 1);

		expect(getPositionFromPoint(container, 10, CLICK_Y)?.textAfter).toBe('old');
	});

	it('returns null for a point outside the root', () => {
		render();
		const outside = document.createElement('p');
		outside.textContent = 'Elsewhere';
		document.body.appendChild(outside);
		caretAt(outside.firstChild as Text, 2);

		expect(getPositionFromPoint(container, 10, CLICK_Y)).toBeNull();
		outside.remove();
	});

	describe('table number column', () => {
		const numberCell = (rowIndex: number) => {
			const cell = container
				.querySelectorAll('tr')
				[rowIndex]?.querySelector('.ak-renderer-table-number-column');
			if (!cell) {
				throw new Error(`row ${rowIndex} rendered without a number column cell`);
			}
			return cell;
		};

		it("maps a point on a row number to the start of the row's first cell", () => {
			render();
			const cell = numberCell(1);
			caretAt(cell.firstChild ?? cell, 0);

			expect(getPositionFromPoint(container, 10, CLICK_Y)).toMatchObject({
				pos: posOf('Body cell', 0),
				textAfter: 'Body cell',
			});
		});

		it("maps a point on the header row's number cell to the first header cell", () => {
			render();
			const cell = numberCell(0);
			caretAt(cell, 0);

			expect(getPositionFromPoint(container, 10, CLICK_Y)?.pos).toBe(posOf('Header cell', 0));
		});
	});

	describe('code blocks', () => {
		const codeElement = () => {
			const code = container.querySelector('[data-renderer-code-block-start-pos] code');
			if (!code) {
				throw new Error('code block rendered without a position');
			}
			return code;
		};

		it('maps a point in a code block when the code block experiment is on', () => {
			mockExpEnabled('platform_renderer_code_block_start_pos');
			render();
			const code = codeElement();
			const codeStart = posOf(CODE, 0);
			const secondLine = domTextNode('two', code);
			const offsetInLine = secondLine.textContent?.indexOf('two') ?? 0;
			caretAt(secondLine, offsetInLine);

			expect(getPositionFromPoint(container, 10, CLICK_Y)).toMatchObject({
				pos: codeStart + CODE.indexOf('two'),
				textAfter: expect.stringMatching(/^two/u),
			});
		});

		it('maps a point after the last child of an element to the end of its text', () => {
			mockExpEnabled('platform_renderer_code_block_start_pos');
			render();
			const firstLine = domTextNode('one', codeElement());
			const lineElement = firstLine.parentElement;
			if (!lineElement) {
				throw new Error('code text rendered without an element');
			}
			const lineText = lineElement.textContent ?? '';
			caretAt(lineElement, lineElement.childNodes.length);

			expect(getPositionFromPoint(container, 10, CLICK_Y)?.pos).toBe(
				posOf(CODE, 0) + CODE.indexOf(lineText) + lineText.length,
			);
		});

		it('accounts for nesting depth for a code block inside a list', () => {
			mockExpEnabled('platform_renderer_code_block_start_pos');
			render();
			caretAt(domTextNode('nested code'), 'nested '.length);

			expect(getPositionFromPoint(container, 10, CLICK_Y)?.pos).toBe(
				posOf('nested code', 'nested '.length),
			);
		});

		it('stays accessible with the code block position rendered', async () => {
			mockExpEnabled('platform_renderer_code_block_start_pos');
			render();

			await expect(container).toBeAccessible();
		});

		it('keeps code blocks unmapped when the experiment is off', () => {
			mockExpDisabled('platform_renderer_code_block_start_pos');
			render();
			expect(container.querySelector('[data-renderer-code-block-start-pos]')).toBeNull();
			caretAt(domTextNode('two'), 0);

			expect(getPositionFromPoint(container, 10, CLICK_Y)).toBeNull();
		});
	});
});
