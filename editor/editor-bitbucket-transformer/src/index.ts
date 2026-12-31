import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
import { DOMParser } from '@atlaskit/editor-prosemirror/model';

import { generateOuterBacktickChain } from './backtick-chain';
import { MarkdownSerializer, MarkdownSerializerState } from './serializer';
import { getExpandSerializers, marks, nodes } from './serializer-nodes';
import { transformHtml } from './transform-html';

interface Transformer<T> {
	encode: (node: PMNode) => T;
	parse: (content: T, additionalOptions?: AdditionalParseOptions) => PMNode;
}

function serializeExpand(state: MarkdownSerializerState, node: PMNode): void {
	const body = new MarkdownSerializerState(...getExpandSerializers(state));
	body.context.insideExpand = true;
	body.renderContent(node);
	const title = (node.attrs.title || '').replace(/[\r\n]+/gu, ' ');
	const content = title + '\n' + (body.out || '\u200c');
	const fence = generateOuterBacktickChain(content, 3);
	state.write(fence + 'expand\n');
	state.text(content, false);
	state.ensureNewLine();
	state.write(fence);
	state.closeBlock(node);
}

export interface TransformerOptions {
	disableBitbucketLinkStripping?: boolean;
	/** Parse and serialize expand bodies as Bitbucket Markdown. Defaults to false. */
	parseExpandMarkdown?: boolean;
}

export interface AdditionalParseOptions {
	shouldParseCaptions?: boolean;
	shouldParseCodeSuggestions?: boolean;
	shouldParseImageResizingAttributes?: boolean;
	shouldSerializeCaptions?: boolean;
}

export class BitbucketTransformer implements Transformer<string> {
	private serializer: MarkdownSerializer;
	private schema: Schema;
	private options: TransformerOptions;

	constructor(schema: Schema, options: TransformerOptions = {}) {
		this.schema = schema;
		this.options = { ...options, parseExpandMarkdown: options.parseExpandMarkdown === true };
		const serializers = this.options.parseExpandMarkdown
			? { ...nodes, expand: serializeExpand, nestedExpand: serializeExpand }
			: nodes;
		// @ts-expect-error - Our node definitions are not compatible with prosemirror-markdown types
		this.serializer = new MarkdownSerializer(serializers, marks);
	}

	encode(node: PMNode): string {
		return this.serializer.serialize(node);
	}

	parse(html: string, additionalParseOptions: AdditionalParseOptions = {}): PMNode {
		const dom = this.buildDOMTree(html, additionalParseOptions);
		return DOMParser.fromSchema(this.schema).parse(dom);
	}

	buildDOMTree(html: string, additionalParseOptions: AdditionalParseOptions = {}): HTMLElement {
		// Only rewrite task-list markup when the injected schema has the task nodes; otherwise a
		// schema without them (e.g. the deprecated bitbucketSchema) would lose the list formatting.
		const supportsTaskList = Boolean(this.schema.nodes.taskList && this.schema.nodes.taskItem);
		return transformHtml(html, {
			...this.options,
			...additionalParseOptions,
			parseExpandMarkdown: this.options.parseExpandMarkdown,
			supportsTaskList,
		});
	}
}
