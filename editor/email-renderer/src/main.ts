import juice from 'juice';
import flow from 'lodash/flow';
import property from 'lodash/property';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { Fragment, Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import { nodeSerializers } from './entry-points/node-serializers';
import { escapeHtmlString } from './escape-html-string';
import type { MetaDataContext, EmailSerializerOpts } from './interfaces';
import type { SerializeFragmentWithAttachmentsResult, SerializerWithImages } from './serializer';
import { processImages } from './static';
import styles from './styles';
import { createClassName } from './styles/util';
import { transformNestedTableExtension } from './table-util';

const serializeNode = (
	node: PMNode,
	index: number,
	parent?: PMNode,
	ancestors?: PMNode[],
	serializedHTML?: string,
	context?: MetaDataContext,
): string => {
	// ignore nodes with unknown type
	if (!nodeSerializers[node.type.name]) {
		return `[UNKNOWN_NODE_TYPE: ${node.type.name}]`;
	}

	const parentAttrs = getAttrsFromParent(index, parent);

	// @ts-expect-error TS2722: current noUncheckedIndexedAccess diagnostic.
	return nodeSerializers[node.type.name]({
		node,
		attrs: {
			...node.attrs,
			...parentAttrs,
		},
		marks: node.marks,
		parent: parent,
		ancestors: ancestors,
		text: serializedHTML || node.attrs.text || node.attrs.shortName || node.text,
		context: context,
	});
};

/**
 * Used to pass attributes that affect nested nodes.
 *
 * Example: A 'table' node contains 'isNumberColumnEnabled' flag. In order to render
 * numbered columns, 'tableRow' node needs to know this information, thus this function.
 *
 * @param parent {PMNode} parent node
 * @param index {number} index of current child in parent's content array
 */
// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getAttrsFromParent = (index: number, parent?: PMNode): { [key: string]: any } => {
	if (parent && parent.attrs && parent.attrs.isNumberColumnEnabled) {
		return {
			index: index,
			isNumberColumnEnabled: true,
		};
	}
	return {};
};

const traverseTree = (
	fragment: Fragment,
	parent?: PMNode,
	ancestors?: PMNode[],
	context?: MetaDataContext,
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
): any => {
	let output = '';
	fragment.forEach((childNode, _offset, idx) => {
		// Build the ancestry chain by adding the current parent to the existing ancestors
		const childAncestors = parent ? [...(ancestors || []), parent] : ancestors || [];

		if (childNode.isLeaf) {
			output += serializeNode(childNode, idx, parent, childAncestors, undefined, context);
		} else {
			const innerHTML = traverseTree(childNode.content, childNode, childAncestors, context);
			output += serializeNode(childNode, idx, parent, childAncestors, innerHTML, context);
		}
	});

	return output;
};

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const wrapAdf = (content: any[]) => ({ version: 1, type: 'doc', content });

const juicify = (html: string, inlineCSS: boolean): string => {
	const opts: juice.Options = {};
	if (inlineCSS) {
		opts.extraCss = styles;
	}
	return juice(`<div class="${createClassName('wrapper')}">${html}</div>`, opts);
};

// replace all CID image references with a fake image
const stubImages = (content: SerializeFragmentWithAttachmentsResult, isMockEnabled: boolean) =>
	isMockEnabled
		? {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				result: content.result!.replace(
					// Ignored via go/ees005
					// eslint-disable-next-line require-unicode-regexp -- with the u flag, /i would also match U+017F and U+212A for "s" and \w
					/src="cid:[\w-]*"/gi,
					'src="data:image/gif;base64,R0lGODlhAQABAIAAAP///////yH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="',
				),
				embeddedImages: content.embeddedImages,
			}
		: content;

/**
 * EmailSerializer allows to disable/mock images via isImageStubEnabled flag.
 * The reason behind this is that in emails, images are embedded separately as inline attachemnts
 * and referenced via CID. However, when rendered in browser, this does not work and breaks the experience
 * when rendered in demo page, so we instead inline the image data.
 */

export class EmailSerializer implements SerializerWithImages<string> {
	readonly opts: EmailSerializerOpts;
	private static readonly defaultOpts: EmailSerializerOpts = {
		isImageStubEnabled: false,
		isInlineCSSEnabled: false,
	};

	constructor(
		private schema: Schema = defaultSchema,
		opts: Partial<EmailSerializerOpts> = {},
	) {
		this.opts = {
			...EmailSerializer.defaultOpts,
			...opts,
		};
	}

	serializeFragmentWithImages = (
		fragment: Fragment,
		context?: MetaDataContext,
	): SerializeFragmentWithAttachmentsResult => {
		return flow(
			(fragment: Fragment) => fragment.toJSON(),
			JSON.stringify,
			escapeHtmlString,
			JSON.parse,
			wrapAdf,
			transformNestedTableExtension,
			this.schema.nodeFromJSON,
			property('content'),
			(fragment) => traverseTree(fragment, undefined, undefined, context),
			(html) => juicify(html, this.opts.isInlineCSSEnabled),
			(html) => processImages(html, this.opts.isImageStubEnabled), // inline static assets for demo purposes
			(result) => stubImages(result, this.opts.isImageStubEnabled), // stub user uploaded images to prevent console.errors
		)(fragment);
	};

	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	serializeFragment: (...args: any) => string = flow(
		this.serializeFragmentWithImages,
		property('result'),
	);

	static fromSchema(
		schema: Schema = defaultSchema,
		opts: Partial<EmailSerializerOpts> = {},
	): EmailSerializer {
		return new EmailSerializer(schema, opts);
	}
}
