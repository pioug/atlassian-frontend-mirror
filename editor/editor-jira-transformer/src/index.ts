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
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		const dom = fixDoc(parseHtml(html)).querySelector('body')!;
		const nodes = bfsOrder(dom);

		// JIRA encodes empty content as a single nbsp
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		if (nodes.length === 1 && nodes[0].textContent === '\xa0') {
			const schemaNodes = this.schema.nodes;
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			return schemaNodes.doc.createChecked({}, schemaNodes.paragraph.createChecked());
		}

		// Process through nodes in reverse (so deepest child elements are first).
		for (let i = nodes.length - 1; i >= 0; i--) {
			const node = nodes[i];
			// for tables we take tbody content, because tbody is not in schema so the whole bfs thing wouldn't work
			const targetNode =
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				node instanceof Element && node.tagName.toUpperCase() === 'TABLE' ? node.firstChild! : node;
			// @ts-expect-error - TS2345: noUncheckedIndexedAccess may make this indexed value undefined.
			const content = this.getContent(targetNode, convertedNodes);
			// @ts-expect-error - TS2345: noUncheckedIndexedAccess may make this indexed value undefined.
			const candidate = convert(content, node, this.schema);
			if (typeof candidate !== 'undefined') {
				// @ts-expect-error - TS2345: noUncheckedIndexedAccess may make this indexed value undefined.
				convertedNodes.set(node, candidate);
			}
		}

		const content = this.getContent(dom, convertedNodes);

		// Dangling inline nodes can't be directly inserted into a document, so
		// we attempt to wrap in a paragraph.
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		const compatibleContent = this.schema.nodes.doc.validContent(content)
			? content
			: ensureBlocks(content, this.schema);

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		return this.schema.nodes.doc.createChecked({}, compatibleContent);
	}

	/*
	 * Contructs a struct string of replacement blocks and marks for a given node
	 */
	private getContent(
		node: Node,
		convertedNodes: WeakMap<Node, Fragment | PMNode | null | undefined>,
	): Fragment {
		let fragment = Fragment.fromArray([]);
		let childIndex;

		for (childIndex = 0; childIndex < node.childNodes.length; childIndex++) {
			const child = node.childNodes[childIndex];
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			const thing = convertedNodes.get(child);
			if (thing instanceof Fragment || thing instanceof PMNode) {
				fragment = fragment.append(Fragment.from(thing));
			}
		}

		return fragment;
	}

	private encodeNode(node: PMNode): DocumentFragment | Text | HTMLElement {
		const {
			blockquote,
			bulletList,
			codeBlock,
			hardBreak,
			heading,
			listItem,
			mention,
			emoji,
			orderedList,
			paragraph,
			rule,
			mediaInline,
			mediaGroup,
			mediaSingle,
			media,
			table,
		} = this.schema.nodes;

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
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		} else if (node.type.name === heading.name) {
			return this.encodeHeading(node);
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		} else if (node.type.name === rule.name) {
			return this.encodeHorizontalRule();
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		} else if (node.type.name === paragraph.name) {
			return this.encodeParagraph(node);
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		} else if (node.type.name === hardBreak.name) {
			return this.encodeHardBreak();
		}

		if (isSchemaWithLists(this.schema)) {
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			if (node.type.name === bulletList.name) {
				return this.encodeBulletList(node);
				// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			} else if (node.type.name === orderedList.name) {
				return this.encodeOrderedList(node);
				// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			} else if (node.type.name === listItem.name) {
				return this.encodeListItem(node);
			}
		}

		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (isSchemaWithMentions(this.schema) && node.type.name === mention.name) {
			return this.encodeMention(node, this.customEncoders.mention);
		}

		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (isSchemaWithEmojis(this.schema) && node.type.name === emoji.name) {
			return this.encodeEmoji(node);
		}

		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (isSchemaWithCodeBlock(this.schema) && node.type.name === codeBlock.name) {
			return this.encodeCodeBlock(node);
		}

		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (isSchemaWithBlockQuotes(this.schema) && node.type.name === blockquote.name) {
			return this.encodeBlockQuote(node);
		}

		if (isSchemaWithMedia(this.schema)) {
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			if (node.type.name === mediaGroup.name) {
				return this.encodeMediaGroup(node);
				// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			} else if (node.type.name === mediaSingle.name) {
				return this.encodeMediaSingle(node);
				// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			} else if (node.type.name === media.name || node.type.name === mediaInline.name) {
				return this.encodeMedia(node);
			}
		}

		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (isSchemaWithTables(this.schema) && node.type.name === table.name) {
			return this.encodeTable(node);
		}

		throw new Error(`Unexpected node '${node.type.name}' for HTML encoding`);
	}

	private makeDocument() {
		const doc = document.implementation.createHTMLDocument('');
		doc.body = doc.createElement('body');
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		doc.documentElement!.appendChild(doc.body);
		return doc;
	}

	private encodeFragment(fragment: Fragment) {
		const documentFragment = this.doc.createDocumentFragment();
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		fragment.forEach((node) => documentFragment.appendChild(this.encodeNode(node)!));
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
		for (let index = 0; index < elem.childElementCount; index++) {
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			elem.children[index].setAttribute('data-parent', 'ul');
		}

		return elem;
	}

	private encodeOrderedList(node: PMNode) {
		const elem = this.doc.createElement('ol');
		elem.appendChild(this.encodeFragment(node.content));
		for (let index = 0; index < elem.childElementCount; index++) {
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			elem.children[index].setAttribute('data-parent', 'ol');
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
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					const list = this.encodeNode(childNode)!;

					/**
					 * Changing type for nested list:
					 *
					 * Second level -> circle
					 * Third and deeper -> square
					 */
					if (list instanceof HTMLElement && list.tagName === 'UL') {
						list.setAttribute('type', 'circle');

						[].forEach.call(list.querySelectorAll('ul'), (ul: HTMLUListElement) => {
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
