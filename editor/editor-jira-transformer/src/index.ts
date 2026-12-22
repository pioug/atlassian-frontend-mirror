import { isSchemaWithBlockQuotes } from '@atlaskit/adf-schema/is-schema-with-block-quotes';
import { isSchemaWithCodeBlock } from '@atlaskit/adf-schema/is-schema-with-code-block';
import { isSchemaWithEmojis } from '@atlaskit/adf-schema/is-schema-with-emojis';
import { isSchemaWithLists } from '@atlaskit/adf-schema/is-schema-with-lists';
import { isSchemaWithMedia } from '@atlaskit/adf-schema/is-schema-with-media';
import { isSchemaWithMentions } from '@atlaskit/adf-schema/is-schema-with-mentions';
import { isSchemaWithTables } from '@atlaskit/adf-schema/is-schema-with-tables';
import type { Transformer } from '@atlaskit/editor-common/types/next-editor-plugin';
import { Fragment, Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { Schema } from '@atlaskit/editor-prosemirror/model';

import fixDoc from './fix-doc';
import parseHtml from './parse-html';
import { getNodeType } from './schema-type';
import { bfsOrder, convert, ensureBlocks } from './utils';

const FRAGMENT_HREF_REGEX = /^#/u;

export type CustomEncoder = (userId: string) => string;

export interface JIRACustomEncoders {
	mention?: CustomEncoder;
}

export interface ContextInfo {
	baseUrl: string;
	clientId: string;
	collection: string;
	token: string;
}

export interface MediaContextInfo {
	uploadContext?: ContextInfo;
	viewContext?: ContextInfo;
}

export class JIRATransformer implements Transformer<string> {
	private schema: Schema;
	private customEncoders: JIRACustomEncoders;
	private mediaContextInfo?: MediaContextInfo;
	private doc!: Document;

	constructor(
		schema: Schema,
		customEncoders?: JIRACustomEncoders,
		mediaContextInfo?: MediaContextInfo,
	) {
		this.schema = schema;
		this.customEncoders = customEncoders || {};
		this.mediaContextInfo = mediaContextInfo;
	}

	encode(node: PMNode): string {
		this.doc = this.makeDocument();
		this.doc.body.appendChild(this.encodeFragment(node.content));
		const html = this.doc.body.innerHTML;

		// JIRA encodes empty documents as an empty string
		if (html === '<p></p>') {
			return '';
		}

		// Normalise to XHTML style self closing tags.
		return html
			.replace(/<br><\/br>/gu, '<br />')
			.replace(/<br>/gu, '<br />')
			.replace(/<hr><\/hr>/gu, '<hr />')
			.replace(/<hr>/gu, '<hr />')
			.replace(/&amp;/gu, '&');
	}

	parse(html: string): PMNode {
		const convertedNodes = new WeakMap<Node, Fragment | PMNode | null | undefined>();
		const dom = fixDoc(parseHtml(html)).body;
		const nodes = bfsOrder(dom);

		// JIRA encodes empty content as a single nbsp
		if (nodes.length === 1 && nodes[0]?.textContent === '\xa0') {
			const paragraph = getNodeType(this.schema, 'paragraph');
			return getNodeType(this.schema, 'doc').createChecked({}, paragraph.createChecked());
		}

		// Process through nodes in reverse (so deepest child elements are first).
		for (const node of nodes.slice().reverse()) {
			// for tables we take tbody content, because tbody is not in schema so the whole bfs thing wouldn't work
			const targetNode =
				node instanceof Element && node.tagName.toUpperCase() === 'TABLE' ? node.firstChild : node;
			if (targetNode === null) {
				throw new TypeError('Cannot parse a table that has no child nodes');
			}
			const content = this.getContent(targetNode, convertedNodes);
			const candidate = convert(content, node, this.schema);
			if (typeof candidate !== 'undefined') {
				convertedNodes.set(node, candidate);
			}
		}

		const content = this.getContent(dom, convertedNodes);

		// Dangling inline nodes can't be directly inserted into a document, so
		// we attempt to wrap in a paragraph.
		const docType = getNodeType(this.schema, 'doc');
		const compatibleContent = docType.validContent(content)
			? content
			: ensureBlocks(content, this.schema);

		return docType.createChecked({}, compatibleContent);
	}

	/*
	 * Contructs a struct string of replacement blocks and marks for a given node
	 */
	private getContent(
		node: Node,
		convertedNodes: WeakMap<Node, Fragment | PMNode | null | undefined>,
	): Fragment {
		let fragment = Fragment.fromArray([]);
		for (const child of Array.from(node.childNodes)) {
			const thing = convertedNodes.get(child);
			if (thing instanceof Fragment || thing instanceof PMNode) {
				fragment = fragment.append(Fragment.from(thing));
			}
		}

		return fragment;
	}

	private encodeNode(node: PMNode): DocumentFragment | Text | HTMLElement {
		// We compare node type names in this method rather than
		// node types directly as the node comparision fails.

		// This suggests the schema which is coming from
		// the doc has been recreated after being passed
		// to this transformer on setup which is somewhat
		// unexpected.

		// This package is internally (within editor) considered
		// "obsolete", and we are aiming to either hand over
		// or deprecate.

		// This "fix" is being done to unblock an existing
		// consumer so they can apply an unrelated security
		// upgrade.
		if (node.isText) {
			return this.encodeText(node);
		} else if (this.isNodeNamed(node, 'heading')) {
			return this.encodeHeading(node);
		} else if (this.isNodeNamed(node, 'rule')) {
			return this.encodeHorizontalRule();
		} else if (this.isNodeNamed(node, 'paragraph')) {
			return this.encodeParagraph(node);
		} else if (this.isNodeNamed(node, 'hardBreak')) {
			return this.encodeHardBreak();
		}

		if (isSchemaWithLists(this.schema)) {
			if (this.isNodeNamed(node, 'bulletList')) {
				return this.encodeBulletList(node);
			} else if (this.isNodeNamed(node, 'orderedList')) {
				return this.encodeOrderedList(node);
			} else if (this.isNodeNamed(node, 'listItem')) {
				return this.encodeListItem(node);
			}
		}

		if (isSchemaWithMentions(this.schema) && this.isNodeNamed(node, 'mention')) {
			return this.encodeMention(node, this.customEncoders.mention);
		}

		if (isSchemaWithEmojis(this.schema) && this.isNodeNamed(node, 'emoji')) {
			return this.encodeEmoji(node);
		}

		if (isSchemaWithCodeBlock(this.schema) && this.isNodeNamed(node, 'codeBlock')) {
			return this.encodeCodeBlock(node);
		}

		if (isSchemaWithBlockQuotes(this.schema) && this.isNodeNamed(node, 'blockquote')) {
			return this.encodeBlockQuote(node);
		}

		if (isSchemaWithMedia(this.schema)) {
			if (this.isNodeNamed(node, 'mediaGroup')) {
				return this.encodeMediaGroup(node);
			} else if (this.isNodeNamed(node, 'mediaSingle')) {
				return this.encodeMediaSingle(node);
			} else if (this.isNodeNamed(node, 'media') || this.isNodeNamed(node, 'mediaInline')) {
				return this.encodeMedia(node);
			}
		}

		if (isSchemaWithTables(this.schema) && this.isNodeNamed(node, 'table')) {
			return this.encodeTable(node);
		}

		throw new Error(`Unexpected node '${node.type.name}' for HTML encoding`);
	}

	/**
	 * Compares by name (see encodeNode). The lookup throws when the schema has no node with this name.
	 */
	private isNodeNamed(node: PMNode, name: string): boolean {
		return node.type.name === getNodeType(this.schema, name).name;
	}

	private makeDocument() {
		const doc = document.implementation.createHTMLDocument('');
		doc.body = doc.createElement('body');
		doc.documentElement.appendChild(doc.body);
		return doc;
	}

	private encodeFragment(fragment: Fragment) {
		const documentFragment = this.doc.createDocumentFragment();
		fragment.forEach((node) => documentFragment.appendChild(this.encodeNode(node)));
		return documentFragment;
	}

	private encodeHeading(node: PMNode) {
		function anchorNameEncode(name: string) {
			const noSpaces = name.replace(/ /gu, '');
			const uriEncoded = encodeURIComponent(noSpaces);
			const specialsEncoded = uriEncoded.replace(
				/[!'()*]/gu,
				(c) => '%' + c.charCodeAt(0).toString(16),
			);
			return specialsEncoded;
		}

		const { level } = node.attrs;
		// @see ED-4708
		const elem = this.doc.createElement(`h${level === 6 ? 5 : level}`);
		const anchor = this.doc.createElement('a');
		anchor.setAttribute('name', anchorNameEncode(node.textContent));
		elem.appendChild(anchor);
		elem.appendChild(this.encodeFragment(node.content));
		return elem;
	}

	private encodeParagraph(node: PMNode) {
		const elem = this.doc.createElement('p');
		elem.appendChild(this.encodeFragment(node.content));
		return elem;
	}

	private encodeText(node: PMNode) {
		if (node.text) {
			const root = this.doc.createDocumentFragment();
			let elem: Node = root;
			const { code, em, link, typeAheadQuery, strike, strong, subsup, underline, textColor } =
				this.schema.marks;

			for (const mark of node.marks) {
				switch (mark.type) {
					case strong:
						elem = elem.appendChild(this.doc.createElement('b'));
						break;
					case em:
						elem = elem.appendChild(this.doc.createElement('em'));
						break;
					case code:
						elem = elem.appendChild(this.doc.createElement('tt'));
						break;
					case strike:
						elem = elem.appendChild(this.doc.createElement('del'));
						break;
					case underline:
						elem = elem.appendChild(this.doc.createElement('ins'));
						break;
					case subsup:
						elem = elem.appendChild(this.doc.createElement(mark.attrs['type']));
						break;
					case link:
						const linkElem = this.doc.createElement('a');
						const href = mark.attrs['href'];

						/** JIRA always expects external-link attribute set on links created via editor unless its #fragment */
						if (!href.match(FRAGMENT_HREF_REGEX)) {
							linkElem.setAttribute('class', 'external-link');
							linkElem.setAttribute('rel', 'nofollow');
						}

						linkElem.setAttribute('href', href);

						if (mark.attrs['title']) {
							linkElem.setAttribute('title', mark.attrs['title']);
						}

						elem = elem.appendChild(linkElem);
						break;
					case textColor:
						const fontElem = this.doc.createElement('font');
						fontElem.setAttribute('color', mark.attrs['color']);
						elem = elem.appendChild(fontElem);
						break;
					case typeAheadQuery:
						break;
					default:
						throw new Error(`Unable to encode mark '${mark.type.name}'`);
				}
			}

			elem.textContent = node.text;
			return root;
		} else {
			return this.doc.createTextNode('');
		}
	}

	private encodeHardBreak() {
		return this.doc.createElement('br');
	}

	private encodeHorizontalRule() {
		return this.doc.createElement('hr');
	}

	private encodeBulletList(node: PMNode) {
		const elem = this.doc.createElement('ul');
		elem.setAttribute('class', 'alternate');
		elem.setAttribute('type', 'disc');
		elem.appendChild(this.encodeFragment(node.content));
		for (const item of Array.from(elem.children)) {
			item.setAttribute('data-parent', 'ul');
		}

		return elem;
	}

	private encodeOrderedList(node: PMNode) {
		const elem = this.doc.createElement('ol');
		elem.appendChild(this.encodeFragment(node.content));
		for (const item of Array.from(elem.children)) {
			item.setAttribute('data-parent', 'ol');
		}
		return elem;
	}

	private encodeListItem(node: PMNode) {
		const elem = this.doc.createElement('li');
		if (node.content.childCount) {
			let hasBlocks = false;
			node.content.forEach((childNode) => {
				if (
					childNode.type === this.schema.nodes.bulletList ||
					childNode.type === this.schema.nodes.orderedList
				) {
					const list = this.encodeNode(childNode);

					/**
					 * Changing type for nested list:
					 *
					 * Second level -> circle
					 * Third and deeper -> square
					 */
					if (list instanceof HTMLElement && list.tagName === 'UL') {
						list.setAttribute('type', 'circle');

						list.querySelectorAll('ul').forEach((ul) => {
							ul.setAttribute('type', 'square');
						});
					}

					elem.appendChild(list);
				} else if (childNode.type.name === 'paragraph' && !hasBlocks) {
					// Strip the paragraph node from the list item.
					elem.appendChild(this.encodeFragment(childNode.content));
				} else {
					if (childNode.isBlock) {
						hasBlocks = true;
					}
					elem.appendChild(this.encodeNode(childNode));
				}
			});
		}
		return elem;
	}

	private encodeMention(node: PMNode, encoder?: CustomEncoder) {
		const elem = this.doc.createElement('a');
		elem.setAttribute('class', 'user-hover');
		elem.setAttribute('href', encoder ? encoder(node.attrs.id) : node.attrs.id);
		elem.setAttribute('rel', node.attrs.id);
		elem.appendChild(this.doc.createTextNode(node.attrs.text));

		return elem;
	}

	private encodeEmoji(node: PMNode) {
		return this.doc.createTextNode(node.attrs && node.attrs.text);
	}

	private encodeCodeBlock(node: PMNode) {
		const elem = this.doc.createElement('div');
		elem.setAttribute('class', 'code panel');

		const content = this.doc.createElement('div');
		content.setAttribute('class', 'codeContent panelContent');

		const pre = this.doc.createElement('pre');
		// java is default language for JIRA
		pre.setAttribute('class', `code-${(node.attrs.language || 'plain').toLocaleLowerCase()}`);
		pre.appendChild(this.encodeFragment(node.content));

		content.appendChild(pre);
		elem.appendChild(content);

		return elem;
	}

	private encodeBlockQuote(node: PMNode) {
		const elem = this.doc.createElement('blockquote');
		elem.appendChild(this.encodeFragment(node.content));
		return elem;
	}

	private encodeMediaGroup(node: PMNode) {
		const elem = this.doc.createElement('p');
		elem.setAttribute('class', 'mediaGroup');
		elem.appendChild(this.encodeFragment(node.content));
		return elem;
	}

	private encodeMediaSingle(node: PMNode) {
		const elem = this.doc.createElement('p');
		elem.setAttribute('class', 'mediaSingle');
		elem.appendChild(this.encodeFragment(node.content));
		return elem;
	}

	private addDataToNode(domNode: HTMLElement, mediaNode: PMNode, defaultDisplayType = 'thumbnail') {
		const { id, type, collection, __fileName, __displayType, width, height } = mediaNode.attrs;
		// Order of dataset matters in IE Edge, please keep the current order
		domNode.setAttribute('data-attachment-type', __displayType || defaultDisplayType);

		if (__fileName) {
			domNode.setAttribute('data-attachment-name', __fileName);
		}

		if (width) {
			domNode.setAttribute('data-width', width);
		}

		if (height) {
			domNode.setAttribute('data-height', height);
		}

		domNode.setAttribute('data-media-services-type', type);
		domNode.setAttribute('data-media-services-id', id);

		if (collection) {
			domNode.setAttribute('data-media-services-collection', collection);
		}
	}

	private buildURLWithContextInfo(fileId: string, contextInfo: ContextInfo) {
		const { clientId, baseUrl, token, collection } = contextInfo;
		return `${baseUrl}/file/${fileId}/image?token=${token}&client=${clientId}&collection=${collection}&width=200&height=200&mode=fit`;
	}

	private isImageMimeType(mimeType?: string) {
		return mimeType && mimeType.indexOf('image/') > -1;
	}

	private encodeMedia(node: PMNode) {
		// span.image-wrap > a > jira-attachment-thumbnail > img[data-media-*] > content
		// span.no-br > a[data-media] > content
		const elem = this.doc.createElement('span');
		const a = this.doc.createElement('a');

		if (
			node.attrs.__displayType === 'file' ||
			!(node.attrs.__displayType || this.isImageMimeType(node.attrs.__fileMimeType))
		) {
			elem.setAttribute('class', 'nobr');
			this.addDataToNode(a, node, 'file');
			a.textContent = node.attrs.__fileName || '';
		} else {
			elem.setAttribute('class', 'image-wrap');

			const img = this.doc.createElement('img');
			img.setAttribute('alt', node.attrs.__fileName);
			// Newly uploaded items have collection
			if (node.attrs.collection && this.mediaContextInfo && this.mediaContextInfo.uploadContext) {
				img.setAttribute(
					'src',
					this.buildURLWithContextInfo(node.attrs.id, this.mediaContextInfo.uploadContext),
				);
			} else if (this.mediaContextInfo && this.mediaContextInfo.viewContext) {
				img.setAttribute(
					'src',
					this.buildURLWithContextInfo(node.attrs.id, this.mediaContextInfo.viewContext),
				);
			}
			this.addDataToNode(img, node);

			const jiraThumb = this.doc.createElement('jira-attachment-thumbnail');
			jiraThumb.appendChild(img);

			a.appendChild(jiraThumb);
		}

		elem.appendChild(a);
		return elem;
	}

	private encodeTable(node: PMNode) {
		const elem = this.doc.createElement('table');
		const tbody = this.doc.createElement('tbody');

		node.descendants((rowNode) => {
			const rowElement = this.doc.createElement('tr');

			rowNode.descendants((colNode) => {
				const cellType = colNode.type === this.schema.nodes.tableCell ? 'd' : 'h';
				const cellElement = this.doc.createElement(`t${cellType}`);
				cellElement.setAttribute('class', `confluenceT${cellType}`);
				cellElement.appendChild(this.encodeFragment(colNode.content));
				rowElement.appendChild(cellElement);

				return false;
			});

			tbody.appendChild(rowElement);
			return false;
		});

		elem.appendChild(tbody);
		elem.setAttribute('class', 'confluenceTable');

		return elem;
	}
}
