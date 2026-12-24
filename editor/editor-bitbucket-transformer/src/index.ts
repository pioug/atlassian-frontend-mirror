import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
import { DOMParser } from '@atlaskit/editor-prosemirror/model';

import { MarkdownSerializer } from './serializer';
import { marks, nodes } from './serializer-nodes';
import { transformHtml } from './transform-html';

interface Transformer<T> {
	encode: (node: PMNode) => T;
	parse: (content: T, additionalOptions?: AdditionalParseOptions) => PMNode;
}

export interface TransformerOptions {
	disableBitbucketLinkStripping?: boolean;
}

export interface AdditionalParseOptions {
	shouldParseCaptions?: boolean;
	shouldParseCodeSuggestions?: boolean;
	shouldParseImageResizingAttributes?: boolean;
	shouldSerializeCaptions?: boolean;
}

export class BitbucketTransformer implements Transformer<string> {
	// @ts-expect-error - Our node definitions are not compatible with prosemirror-markdown types
	private serializer = new MarkdownSerializer(nodes, marks);
	private schema: Schema;
	private options: TransformerOptions;

	constructor(schema: Schema, options: TransformerOptions = {}) {
		this.schema = schema;
		this.options = options;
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
		return transformHtml(html, { ...this.options, ...additionalParseOptions, supportsTaskList });
	}
}
