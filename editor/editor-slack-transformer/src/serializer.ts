import { MarkdownSerializerState as PMMarkdownSerializerState } from '@atlaskit/editor-prosemirror/markdown';
import type { Mark, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { nodes } from './serializer-nodes';

const AT_BLANK_REGEX = /(^|\n)$/u;
const FLUSH_CLOSE_TRIM_REGEX = /\s+$/u;

export type NodeSerializer = (
	state: MarkdownSerializerState,
	node: PMNode,
	parent: PMNode,
	index: number,
) => void;
export type NodeSerializers = Readonly<Record<string, NodeSerializer>>;

type MarkDelimiter = string | ((state: MarkdownSerializerState, mark: Mark) => string);
export type MarkSerializer = {
	readonly close: MarkDelimiter;
	readonly escape?: boolean;
	readonly expelEnclosingWhitespace?: boolean;
	readonly mixable?: boolean;
	readonly open: MarkDelimiter;
};
export type MarkSerializers = Readonly<Record<string, MarkSerializer>>;

/**
 * prosemirror-markdown marks the state constructor `@internal`, so its public types declare
 * no parameters. At runtime the constructor takes `(nodes, marks, options)`.
 */
type PMStateConstructor = new (
	nodes: NodeSerializers,
	marks: MarkSerializers,
	options: object,
) => PMMarkdownSerializerState;
const PMStateWithConstructor: PMStateConstructor = PMMarkdownSerializerState;

export class MarkdownSerializerState extends PMStateWithConstructor {
	nodes: NodeSerializers;
	marks: MarkSerializers;

	/**
	 * Defines the internal variables used in the markdown serializer
	 * @see https://github.com/ProseMirror/prosemirror-markdown/blob/master/src/to_markdown.ts#L172
	 */
	delim: string = '';
	out: string = '';
	closed: PMNode | null = null;

	/**
	 * Defines the internal atBlank method used in the markdown serializer
	 * @see https://github.com/ProseMirror/prosemirror-markdown/blob/master/src/to_markdown.ts#L241
	 */
	atBlank(): boolean {
		return AT_BLANK_REGEX.test(this.out);
	}

	/**
	 * Defines the internal flushClose method used in the markdown serializer
	 * @see https://github.com/ProseMirror/prosemirror-markdown/blob/master/src/to_markdown.ts#L202
	 */
	flushClose(size: number = 2): void {
		if (this.closed) {
			if (!this.atBlank()) {
				this.out += '\n';
			}
			if (size > 1) {
				let delimMin = this.delim;
				const trim = FLUSH_CLOSE_TRIM_REGEX.exec(delimMin);
				if (trim) {
					delimMin = delimMin.slice(0, delimMin.length - trim[0].length);
				}
				for (let i = 1; i < size; i++) {
					this.out += delimMin + '\n';
				}
			}
			this.closed = null;
		}
	}

	constructor(nodes: NodeSerializers, marks: MarkSerializers) {
		super(nodes, marks, {});

		this.nodes = nodes;
		this.marks = marks;
	}

	renderContent(parent: PMNode): void {
		parent.forEach((child: PMNode, _offset: number, index: number) => {
			if (
				// If child is an empty Textblock we need to insert a zwnj-character in order to preserve that line in markdown
				child.isTextblock &&
				!child.textContent &&
				// If child is a Codeblock we need to handle this separately as we want to preserve empty code blocks
				!(child.type.name === 'codeBlock') &&
				!(child.content && child.content.size > 0)
			) {
				return nodes.empty_line(this, child);
			}

			return this.render(child, parent, index);
		});
	}
}

export class MarkdownSerializer {
	private readonly nodes: NodeSerializers;
	private readonly marks: MarkSerializers;

	constructor(nodes: NodeSerializers, marks: MarkSerializers) {
		this.nodes = nodes;
		this.marks = marks;
	}

	serialize(content: PMNode): string {
		const state = new MarkdownSerializerState(this.nodes, this.marks);

		state.renderContent(content);

		return state.out === '\u200c' ? '' : state.out; // Return empty string if editor only contains a zero-non-width character
	}
}
