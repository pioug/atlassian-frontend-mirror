import { acNameToEmoji } from '@atlaskit/adf-schema/ac-name-to-emoji';
import { acShortcutToEmoji } from '@atlaskit/adf-schema/ac-shortcut-to-emoji';
import type { NameToEmoji } from '@atlaskit/adf-schema/confluence/emoji';
import type { MediaAttributes } from '@atlaskit/adf-schema/media';
import type {
	RichMediaAttributes as MediaSingleAttributes,
	Layout as MediaSingleLayout,
} from '@atlaskit/adf-schema/rich-media-common';
import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
import { Fragment } from '@atlaskit/editor-prosemirror/model';

import {
	blockquoteContentWrapper,
	listContentWrapper,
	listItemContentWrapper,
	ensureInline,
	docContentWrapper,
} from './content-wrapper';
import { default as encodeCxhtml } from './encode-cxhtml';
import parseCxhtml from './parse-cxhtml';
import {
	convertCodeFromView,
	convertConfluenceMacro,
	convertNoFormatFromView,
	convertWYSIWYGMacro,
} from './parse-macros';
import { convertTable } from './parse-table';
import { convertTaskList } from './parse-task-list';
import {
	findTraversalPath,
	getNodeName,
	addMarks,
	hasClass,
	marksFromStyle,
	getContent,
} from './utils';

const supportedSingleMediaLayouts = ['center', 'wrap-left', 'wrap-right', 'wide', 'full-width'];

const convertedNodes = new WeakMap<Node, Fragment | PMNode>();
// This reverted mapping is used to map Unsupported Node back to it's original cxhtml
const convertedNodesReverted = new WeakMap<Fragment | PMNode, Node>();

export default function (cxhtml: string, schema: Schema): PMNode {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
	const dom = parseCxhtml(cxhtml).querySelector('body')!;
	// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
	return schema.nodes.doc.createChecked({}, parseDomNode(schema, dom));
}

function parseDomNode(schema: Schema, dom: Element): Fragment | PMNode {
	const nodes = findTraversalPath(Array.prototype.slice.call(dom.childNodes, 0));

	// Process through nodes in reverse (so deepest child elements are first).
	for (let i = nodes.length - 1; i >= 0; i--) {
		const node = nodes[i];
		// @ts-expect-error TS2345: noUncheckedIndexedAccess flags this pre-existing access assumption.
		const content = getContent(node, convertedNodes);
		// @ts-expect-error TS2345: noUncheckedIndexedAccess flags this pre-existing access assumption.
		const candidate = converter(schema, content, node);
		if (typeof candidate !== 'undefined' && candidate !== null) {
			// @ts-expect-error TS2345: noUncheckedIndexedAccess flags this pre-existing access assumption.
			convertedNodes.set(node, candidate);
			// @ts-expect-error TS2345: noUncheckedIndexedAccess flags this pre-existing access assumption.
			convertedNodesReverted.set(candidate, node);
		}
	}

	const content = getContent(dom, convertedNodes);
	const compatibleContent =
		content.childCount > 0
			? // Dangling inline nodes can't be directly inserted into a document, so
				// we attempt to wrap in a paragraph.
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				schema.nodes.doc.validContent(content)
				? content
				: docContentWrapper(schema, content, convertedNodesReverted)
			: // The document must have at least one block element.
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				schema.nodes.paragraph.createChecked({});

	return compatibleContent;
}

function converter(
	schema: Schema,
	content: Fragment,
	node: Node,
): Fragment | PMNode | null | undefined {
	// text
	if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE) {
		const text = node.textContent;
		return text ? schema.text(text) : null;
	}

	// All unsupported content is wrapped in an `unsupportedInline` node. Wrapping
	// `unsupportedInline` inside `paragraph` where appropriate is handled when
	// the content is inserted into a parent.
	// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
	const unsupportedInline = schema.nodes.confluenceUnsupportedInline.createChecked({
		cxhtml: encodeCxhtml(node),
	});

	// marks and nodes
	if (node instanceof Element) {
		const tag = getNodeName(node);

		switch (tag) {
			// Marks
			case 'DEL':
			case 'S':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return content ? addMarks(content, [schema.marks.strike.create()]) : null;
			case 'B':
			case 'STRONG':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return content ? addMarks(content, [schema.marks.strong.create()]) : null;
			case 'I':
			case 'EM':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return content ? addMarks(content, [schema.marks.em.create()]) : null;
			case 'CODE':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return content ? addMarks(content, [schema.marks.code.create()]) : null;
			case 'SUB':
			case 'SUP':
				const type = tag === 'SUB' ? 'sub' : 'sup';
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return content ? addMarks(content, [schema.marks.subsup.create({ type })]) : null;
			case 'U':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return content ? addMarks(content, [schema.marks.underline.create()]) : null;
			case 'A':
				const href = node.getAttribute('href');
				if (content) {
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return href ? addMarks(content, [schema.marks.link.create({ href })]) : content;
				}
				return null;
			// Nodes
			case 'BLOCKQUOTE':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.blockquote.createChecked(
					{},
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					schema.nodes.blockquote.validContent(content)
						? content
						: blockquoteContentWrapper(schema, content, convertedNodesReverted),
				);
			case 'SPAN':
				return addMarks(content, marksFromStyle(schema, (node as HTMLSpanElement).style));
			case 'H1':
			case 'H2':
			case 'H3':
			case 'H4':
			case 'H5':
			case 'H6':
				const level = Number(tag.charAt(1));
				const supportedMarks = [schema.marks.link].filter((mark) => !!mark);
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.heading.createChecked(
					{ level },
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					schema.nodes.heading.validContent(content)
						? content
						: ensureInline(
								schema,
								content,
								convertedNodesReverted,
								// TODO: ED-5048 - Fix any, potential issue.
								// Ignored via go/ees005
								// eslint-disable-next-line @typescript-eslint/no-explicit-any
								supportedMarks as any,
							),
				);
			case 'BR':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.hardBreak.createChecked();
			case 'HR':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.rule.createChecked();
			case 'UL':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.bulletList.createChecked(
					{},
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					schema.nodes.bulletList.validContent(content)
						? content
						: listContentWrapper(schema, content, convertedNodesReverted),
				);
			case 'OL':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.orderedList.createChecked(
					{},
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					schema.nodes.orderedList.validContent(content)
						? content
						: listContentWrapper(schema, content, convertedNodesReverted),
				);
			case 'LI':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.listItem.createChecked(
					{},
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					schema.nodes.listItem.validContent(content)
						? content
						: listItemContentWrapper(schema, content, convertedNodesReverted),
				);
			case 'P':
				const textNodes: PMNode[] = [];

				if (!node.childNodes.length) {
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return schema.nodes.paragraph.createChecked({}, content);
				}

				content.forEach((childNode) => {
					textNodes.push(childNode);
				});

				// combine remaining text nodes
				if (textNodes.length) {
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return schema.nodes.paragraph.createChecked(
						{},
						ensureInline(schema, Fragment.fromArray(textNodes), convertedNodesReverted),
					);
				}

				return null;
			case 'AC:HIPCHAT-EMOTICON':
			case 'AC:EMOTICON':
				let emoji = {
					id: node.getAttribute('ac:emoji-id') || '',
					shortName: node.getAttribute('ac:emoji-shortname') || '',
					text: node.getAttribute('ac:emoji-fallback') || '',
				};

				if (!emoji.id) {
					const acName = node.getAttribute('ac:name');
					const acShortcut = node.getAttribute('ac:shortcut');
					if (acName) {
						emoji = acNameToEmoji(acName as NameToEmoji);
					}
					if (acShortcut) {
						emoji = acShortcutToEmoji(acShortcut);
					}
				}

				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.emoji.createChecked(emoji);

			case 'AC:STRUCTURED-MACRO':
				return convertConfluenceMacro(schema, node, parseDomNode) || unsupportedInline;
			case 'FAB:LINK':
				if (
					node.firstChild &&
					node.firstChild instanceof Element &&
					getNodeName(node.firstChild) === 'FAB:MENTION'
				) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					const cdata = node.firstChild.firstChild!;

					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return schema.nodes.mention.createChecked({
						id: node.firstChild.getAttribute('atlassian-id'),
						// Ignored via go/ees005
						// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
						text: cdata!.nodeValue,
					});
				}
				break;
			case 'FAB:MENTION':
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				const cdata = node.firstChild!;

				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.mention.createChecked({
					id: node.getAttribute('atlassian-id'),
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					text: cdata!.nodeValue,
				});
			case 'FAB:MEDIA-GROUP':
				const mediaNodes: PMNode[] = [];

				if (!node.childNodes.length) {
					throw new Error('<fab:media-group> must have at least one <fab:media> as child');
				}

				content.forEach((childNode) => {
					if (childNode.type === schema.nodes.media) {
						mediaNodes.push(childNode);
					} else {
						throw new Error('<fab:media-group> can only have <fab:media> as child');
					}
				});

				if (mediaNodes.length) {
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return schema.nodes.mediaGroup.createChecked({}, mediaNodes);
				}

				return null;
			case 'FAB:MEDIA-SINGLE':
				if (node.childNodes.length !== 1) {
					throw new Error('<fab:media-single> must have only one <fab:media> as child');
				}

				const mediaNode = content.firstChild;
				if (!mediaNode || mediaNode.type !== schema.nodes.media) {
					throw new Error('<fab:media-single> can only have <fab:media> as child');
				}

				const layout = node.getAttribute('layout') || '';
				const mediaSingleAttrs: MediaSingleAttributes = {
					layout: (supportedSingleMediaLayouts.indexOf(layout) > -1
						? layout
						: 'center') as MediaSingleLayout,
				};

				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.mediaSingle.createChecked(mediaSingleAttrs, mediaNode);
			case 'FAB:MEDIA':
				const mediaAttrs: MediaAttributes = {
					id: node.getAttribute('media-id') || '',
					type: (node.getAttribute('media-type') || 'file') as 'file' | 'link',
					collection: node.getAttribute('media-collection') || '',
				};

				if (node.hasAttribute('width')) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					mediaAttrs.width = parseInt(node.getAttribute('width')!, 10);
				}

				if (node.hasAttribute('height')) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					mediaAttrs.height = parseInt(node.getAttribute('height')!, 10);
				}

				if (node.hasAttribute('file-name')) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					mediaAttrs.__fileName = node.getAttribute('file-name')!;
				}

				if (node.hasAttribute('file-size')) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					mediaAttrs.__fileSize = parseInt(node.getAttribute('file-size')!, 10);
				}

				if (node.hasAttribute('file-mime-type')) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					mediaAttrs.__fileMimeType = node.getAttribute('file-mime-type')!;
				}

				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.media.createChecked(mediaAttrs);

			case 'AC:INLINE-COMMENT-MARKER':
				if (!content) {
					return null;
				}
				const attrs = { reference: node.getAttribute('ac:ref') };
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return addMarks(content, [schema.marks.confluenceInlineComment.create(attrs)]);

			case 'AC:TASK-LIST':
				return convertTaskList(schema, node, parseDomNode) || unsupportedInline;

			case 'AC:PLACEHOLDER':
				const text = node.textContent;
				if (text) {
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return schema.nodes.placeholder.createChecked({ text });
				}
				return null;

			case 'FAB:ADF':
				return convertADF(schema, node) || unsupportedInline;

			case 'PRE':
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.codeBlock.createChecked(
					{ language: null },
					schema.text(node.textContent || ''),
				);

			case 'TABLE':
				if (hasClass(node, 'wysiwyg-macro')) {
					return convertWYSIWYGMacro(schema, node) || unsupportedInline;
				} else {
					return convertTable(schema, node as HTMLTableElement, parseDomNode);
				}
			case 'TIME':
				const dateStr = node.getAttribute('datetime');
				if (dateStr) {
					const timestamp = Date.parse(dateStr);
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return schema.nodes.date.createChecked({ timestamp });
				}
				return unsupportedInline;
			case 'DIV':
				if (hasClass(node, 'codeHeader')) {
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					const codeHeader = schema.text(node.textContent || '', [schema.marks.strong.create()]);
					const supportedMarks = [schema.marks.link].filter((mark) => !!mark);
					// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					return schema.nodes.heading.createChecked(
						{ level: 5 },
						ensureInline(
							schema,
							Fragment.from(codeHeader),
							convertedNodesReverted,
							// TODO: ED-5048 - Fix any, potential issue.
							// Ignored via go/ees005
							// eslint-disable-next-line @typescript-eslint/no-explicit-any
							supportedMarks as any,
						),
					);
				} else if (node.querySelector('.syntaxhighlighter')) {
					const codeblockNode = node.querySelector('.syntaxhighlighter');
					return convertCodeFromView(schema, codeblockNode as Element) || unsupportedInline;
				} else if (hasClass(node, 'preformatted')) {
					return convertNoFormatFromView(schema, node) || unsupportedInline;
				} else if (hasClass(node, 'content-wrapper')) {
					const { content } = parseDomNode(schema, node);
					return Fragment.from(content);
				}
				return unsupportedInline;
		}
	}

	return unsupportedInline;
}

function convertADF(schema: Schema, node: Element) {
	const str = node.textContent || '';
	const json = JSON.parse(str);
	return schema.nodeFromJSON(json);
}
