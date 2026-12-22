import { isSchemaWithAdvancedTextFormattingMarks } from '@atlaskit/adf-schema/is-schema-with-advanced-text-formatting-marks';
import { isSchemaWithBlockQuotes } from '@atlaskit/adf-schema/is-schema-with-block-quotes';
import { isSchemaWithCodeBlock } from '@atlaskit/adf-schema/is-schema-with-code-block';
import { isSchemaWithLinks } from '@atlaskit/adf-schema/is-schema-with-links';
import { isSchemaWithLists } from '@atlaskit/adf-schema/is-schema-with-lists';
import { isSchemaWithMedia } from '@atlaskit/adf-schema/is-schema-with-media';
import { isSchemaWithMentions } from '@atlaskit/adf-schema/is-schema-with-mentions';
import { isSchemaWithSubSupMark } from '@atlaskit/adf-schema/is-schema-with-sub-sup-mark';
import { isSchemaWithTables } from '@atlaskit/adf-schema/is-schema-with-tables';
import { isSchemaWithTextColor } from '@atlaskit/adf-schema/is-schema-with-text-color';
import { normalizeHexColor } from '@atlaskit/adf-schema/normalize-hex-color';
import { Fragment } from '@atlaskit/editor-prosemirror/model';
import type { Mark, Node as PMNode, Schema, NodeType } from '@atlaskit/editor-prosemirror/model';

import { mapImageToEmoji } from './emojiHelper';
import { getMarkType, getNodeType } from './schema-type';

const WHITESPACE_ONLY_REGEX = /^\s*$/u;

/**
 * Ensure that each node in the fragment is a block, wrapping
 * in a block node if necessary.
 */
export function ensureBlocks(fragment: Fragment, schema: Schema, nodeType?: NodeType): Fragment {
	const paragraph = getNodeType(schema, 'paragraph');
	// If all the nodes are inline, we want to wrap in a single paragraph.
	if (paragraph.validContent(fragment)) {
		return Fragment.fromArray([paragraph.createChecked({}, fragment)]);
	}

	// Either all the nodes are blocks, or a mix of inline and blocks.
	// We convert each (if any) inline nodes to blocks.
	const blockNodes: PMNode[] = [];

	// Following if condition has been added as fix for #ED-3431.
	// First child of list-item should be paragraph,
	// if that is not the case paragraph requires to be added.
	if (
		nodeType &&
		nodeType === schema.nodes.listItem &&
		fragment.firstChild &&
		(fragment.firstChild.type === schema.nodes.bulletList ||
			fragment.firstChild.type === schema.nodes.orderedList)
	) {
		const emptyParagraph = paragraph.createAndFill();
		if (emptyParagraph === null) {
			throw new TypeError('Cannot create an empty paragraph');
		}
		blockNodes.push(emptyParagraph);
	}

	fragment.forEach((child) => {
		if (child.isBlock) {
			blockNodes.push(child);
		} else {
			blockNodes.push(paragraph.createChecked({}, child));
		}
	});

	return Fragment.fromArray(blockNodes);
}

/**
 * This function will convert all content to inline nodes
 */
export const ensureInline = (
	schema: Schema,
	content: Fragment,
	supportedMarks: Mark[],
): Fragment => {
	const result: PMNode[] = [];
	content.forEach((node: PMNode) => {
		if (node.isInline) {
			const filteredMarks = node.marks.filter((mark) => mark.isInSet(supportedMarks));
			result.push(node.mark(filteredMarks));
			return;
		}
		// We replace an non-inline node with UnsupportedInline node
		result.push(schema.text(node.textContent));
	});
	return Fragment.fromArray(result);
};

export function convert(
	content: Fragment,
	node: Node,
	schema: Schema,
): Fragment | PMNode | null | undefined {
	// text
	if (node.nodeType === Node.TEXT_NODE) {
		const text = node.textContent;
		return text ? schema.text(text) : null;
	}

	// marks and nodes
	if (node instanceof HTMLElement) {
		const tag = node.tagName.toUpperCase();
		switch (tag) {
			// Marks
			case 'DEL':
				if (!isSchemaWithAdvancedTextFormattingMarks(schema)) {
					return null;
				}
				return addMarks(content, [getMarkType(schema, 'strike').create()]);
			case 'B':
				return addMarks(content, [getMarkType(schema, 'strong').create()]);
			case 'EM':
				return addMarks(content, [getMarkType(schema, 'em').create()]);
			case 'TT':
				if (!isSchemaWithAdvancedTextFormattingMarks(schema)) {
					return null;
				}
				return addMarks(content, [getMarkType(schema, 'code').create()]);
			case 'SUB':
			case 'SUP':
				if (!isSchemaWithSubSupMark(schema)) {
					return null;
				}
				const type = tag === 'SUB' ? 'sub' : 'sup';
				return addMarks(content, [getMarkType(schema, 'subsup').create({ type })]);
			case 'INS':
				return addMarks(content, [getMarkType(schema, 'underline').create()]);
			case 'FONT':
				if (!isSchemaWithTextColor(schema)) {
					return null;
				}
				const color = normalizeHexColor(node.getAttribute('color'), '#333333');
				return color
					? addMarks(content, [getMarkType(schema, 'textColor').create({ color })])
					: content;
			// Nodes
			case 'A':
				if (node.className === 'user-hover' && isSchemaWithMentions(schema)) {
					return getNodeType(schema, 'mention').createChecked({
						id: node.getAttribute('rel'),
						text: node.textContent,
					});
				}

				if (
					node.className.match('jira-issue-macro-key') ||
					!content ||
					!isSchemaWithLinks(schema)
				) {
					return null;
				}
				const href = node.getAttribute('href');
				const title = node.getAttribute('title');
				return href
					? addMarks(content, [getMarkType(schema, 'link').create({ href, title })])
					: content;

			case 'SPAN':
				/**
				 * JIRA ISSUE MACROS
				 * `````````````````
				 * <span class="jira-issue-macro" data-jira-key="ED-1">
				 *     <a href="https://product-fabric.atlassian.net/browse/ED-1" class="jira-issue-macro-key issue-link">
				 *         <img class="icon" src="./epic.svg" />
				 *         ED-1
				 *     </a>
				 *     <span class="aui-lozenge aui-lozenge-subtle aui-lozenge-current jira-macro-single-issue-export-pdf">
				 *         In Progress
				 *     </span>
				 * </span>
				 */
				if (node.className.split(' ').indexOf('jira-issue-macro') > -1) {
					const jiraKey = node.getAttribute('data-jira-key');
					const link = node.getElementsByTagName('a')[0];
					if (jiraKey && link) {
						return addMarks(Fragment.from(schema.text(jiraKey)), [
							getMarkType(schema, 'link').create({
								href: link.getAttribute('href'),
								title: link.getAttribute('title'),
							}),
						]);
					}
					return null;
				} else if (node.className.match('jira-macro-single-issue-export-pdf')) {
					return null;
				} else if (node.className.match('code-')) {
					// Removing spans with syntax highlighting from JIRA
					return null;
				} else if (isMedia(node) && isSchemaWithMedia(schema)) {
					const dataNode = node.querySelector('[data-media-services-id]');
					if (dataNode && dataNode instanceof HTMLElement) {
						const id = dataNode.getAttribute('data-media-services-id');
						const type = dataNode.getAttribute('data-media-services-type');
						const collection = dataNode.getAttribute('data-media-services-collection') || '';
						const attachmentName = dataNode.getAttribute('data-attachment-name');
						const attachmentType = dataNode.getAttribute('data-attachment-type');
						const fileName = dataNode.getAttribute('data-file-name');
						const displayType = dataNode.getAttribute('data-display-type');
						const width = parseInt(dataNode.getAttribute('data-width') || '', 10);
						const height = parseInt(dataNode.getAttribute('data-height') || '', 10);

						return getNodeType(schema, 'media').createChecked({
							id,
							type,
							collection,
							width: width || null,
							height: height || null,
							__fileName: attachmentName || fileName,
							__displayType: attachmentType || displayType || 'thumbnail',
						});
					}
				}
				break;

			case 'IMG':
				if (node.parentElement && node.parentElement.className.match('jira-issue-macro-key')) {
					return null;
				} else if (node instanceof HTMLImageElement && node.className === 'emoticon') {
					const emojiResult = mapImageToEmoji(node);
					if (emojiResult) {
						return schema.text(emojiResult);
					}
				}
				break;
			case 'H1':
			case 'H2':
			case 'H3':
			case 'H4':
			case 'H5':
			case 'H6':
				const level = Number(tag.charAt(1));
				const supportedMarks = [schema.marks.link].filter((mark) => !!mark);
				const heading = getNodeType(schema, 'heading');
				return heading.createChecked(
					// @see ED-4708
					{ level: level === 6 ? 5 : level },
					heading.validContent(content)
						? content
						: // Ignored via go/ees005
							// eslint-disable-next-line @typescript-eslint/no-explicit-any
							ensureInline(schema, content, supportedMarks as any),
				);
			case 'BR':
				return getNodeType(schema, 'hardBreak').createChecked();
			case 'HR':
				return getNodeType(schema, 'rule').createChecked();
			case 'P':
				if (node.firstElementChild && isMedia(node.firstElementChild)) {
					// Filter out whitespace text nodes

					const mediaArray: Array<PMNode> = [];
					const contentArray: Array<PMNode> = [];
					const fragmentArray: Array<PMNode> = [];
					let hasNonMediaChildren = false;
					content.forEach((child) => {
						if (child.type === schema.nodes.media) {
							mediaArray.push(child);
							return;
						} else if (!(child.isText && WHITESPACE_ONLY_REGEX.test(child.text || ''))) {
							hasNonMediaChildren = true;
						}
						contentArray.push(child);
					});

					if (hasNonMediaChildren && contentArray.length) {
						fragmentArray.push(getNodeType(schema, 'paragraph').createChecked({}, contentArray));
					}

					if (isSchemaWithMedia(schema) && mediaArray.length) {
						const mediaNodeName = isMediaSingle(node.firstElementChild)
							? 'mediaSingle'
							: 'mediaGroup';
						fragmentArray.push(getNodeType(schema, mediaNodeName).createChecked({}, mediaArray));
					}

					if (fragmentArray.length) {
						return Fragment.fromArray(fragmentArray);
					}

					return null;
				}

				return getNodeType(schema, 'paragraph').createChecked({}, content);
		}

		// lists
		if (isSchemaWithLists(schema)) {
			switch (tag) {
				case 'UL':
					return getNodeType(schema, 'bulletList').createChecked({}, content);
				case 'OL':
					return getNodeType(schema, 'orderedList').createChecked({}, content);
				case 'LI':
					const listItem = getNodeType(schema, 'listItem');
					const compatibleContent = listItem.validContent(content)
						? content
						: ensureBlocks(content, schema, listItem);
					return listItem.createChecked({}, compatibleContent);
			}
		}

		// code block
		if (isSchemaWithCodeBlock(schema)) {
			switch (tag) {
				case 'DIV':
					if (
						node.className === 'codeContent panelContent' ||
						node.className.match('preformattedContent')
					) {
						return null;
					} else if (node.className === 'code panel' || node.className === 'preformatted panel') {
						const pre = node.querySelector('pre');

						if (!pre) {
							return null;
						}

						const language =
							node.className === 'preformatted panel' ? 'plain' : pre.className.split('-')[1];

						const textContent = (pre.textContent || '').replace(/\r\n/gu, '\n');
						return getNodeType(schema, 'codeBlock').createChecked(
							{ language },
							textContent ? schema.text(textContent) : undefined,
						);
					}
					break;
				case 'PRE':
					return null;
			}
		}

		if (isSchemaWithBlockQuotes(schema) && tag === 'BLOCKQUOTE') {
			const blockquoteContent =
				content.childCount > 0 ? content : getNodeType(schema, 'paragraph').createChecked();
			return getNodeType(schema, 'blockquote').createChecked({}, blockquoteContent);
		}

		// table
		if (isSchemaWithTables(schema)) {
			switch (tag) {
				case 'TABLE':
					return getNodeType(schema, 'table').createChecked({}, content);
				case 'TR':
					return getNodeType(schema, 'tableRow').createChecked({}, content);
				case 'TD':
					const tableCell = getNodeType(schema, 'tableCell');
					const tdContent = tableCell.validContent(content)
						? content
						: ensureBlocks(content, schema);
					return tableCell.createChecked({}, tdContent);
				case 'TH':
					const tableHeader = getNodeType(schema, 'tableHeader');
					const thContent = tableHeader.validContent(content)
						? content
						: ensureBlocks(content, schema);
					return tableHeader.createChecked({}, thContent);
			}
		}
	}
	return;
}

/*
 * Flattens DOM tree into single array
 */
export function bfsOrder(root: Node): Node[] {
	const inqueue = [root];
	const outqueue: Node[] = [];

	let elem;
	// Ignored via go/ees005
	while ((elem = inqueue.shift())) {
		outqueue.push(elem);
		for (const child of Array.from(elem.childNodes)) {
			switch (child.nodeType) {
				case Node.ELEMENT_NODE:
				case Node.TEXT_NODE:
					inqueue.push(child);
					break;
				default:
					// eslint-disable-next-line no-console
					console.error(`Not pushing: ${child.nodeType} ${child.nodeName}`);
			}
		}
	}
	outqueue.shift();
	return outqueue;
}

/**
 * Create a fragment by adding a set of marks to each node.
 */
function addMarks(fragment: Fragment, marks: Mark[]): Fragment {
	let result = fragment;
	for (let i = 0; i < fragment.childCount; i++) {
		const child = result.child(i);
		let newChild = child;
		for (const mark of marks) {
			newChild = newChild.mark(mark.addToSet(newChild.marks));
		}
		result = result.replaceChild(i, newChild);
	}
	return result;
}

function getNodeName(node: Node): string {
	return node.nodeName.toUpperCase();
}

function isMedia(node: Node): boolean {
	if (node && node instanceof HTMLElement) {
		if (node.parentNode && getNodeName(node.parentNode) === 'P') {
			if (getNodeName(node) === 'SPAN') {
				return !!node.querySelector(
					'a > jira-attachment-thumbnail > img[data-attachment-type="thumbnail"], ' +
						'a[data-attachment-type="file"]',
				);
			}
		}
	}
	return false;
}

function isMediaSingle(node: Node): boolean {
	if (node instanceof HTMLElement && isMedia(node)) {
		const dataNode = node.querySelector('[data-media-services-id]');
		if (dataNode instanceof HTMLElement) {
			const width = parseInt(dataNode.getAttribute('data-width') || '', 10);
			const height = parseInt(dataNode.getAttribute('data-height') || '', 10);
			if (node.parentElement?.classList.contains('mediaSingle') && width && height) {
				return true;
			}
		}
	}

	return false;
}
