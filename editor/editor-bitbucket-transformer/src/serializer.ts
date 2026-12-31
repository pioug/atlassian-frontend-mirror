import {
	MarkdownSerializer as PMMarkdownSerializer,
	MarkdownSerializerState as PMMarkdownSerializerState,
} from '@atlaskit/editor-prosemirror/markdown';
import type { Mark, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { generateOuterBacktickChain } from './backtick-chain';
import { nodes } from './serializer-nodes';

// `./serializer` is a public entry point in package.json. These moved to their own modules but
// stay exported here so consumers that import them from this subpath keep working.
// eslint-disable-next-line @atlaskit/editor/no-re-export
export { generateOuterBacktickChain } from './backtick-chain';
// eslint-disable-next-line @atlaskit/editor/no-re-export
export { marks, nodes } from './serializer-nodes';

const AT_BLANK_REGEX = /(^|\n)$/u;
const FLUSH_CLOSE_TRIM_REGEX = /\s+$/u;
const EXPEL_WHITESPACE_REGEX = /^(\s*)(.*?)(\s*)$/mu;
const BACKTICK_START_REGEX = /^`/u;
const BACKTICK_END_REGEX = /`$/u;

export type NodeSerializer = (
	state: MarkdownSerializerState,
	node: PMNode,
	parent: PMNode,
	index: number,
) => void;
export type NodeSerializers = Readonly<Record<string, NodeSerializer>>;

type MarkDelimiter =
	| string
	| ((state: MarkdownSerializerState, mark: Mark, parent: PMNode, index: number) => string);
export type MarkSerializer = {
	readonly close: MarkDelimiter;
	readonly escape?: boolean;
	readonly expelEnclosingWhitespace?: boolean;
	readonly mixable?: boolean;
	readonly open: MarkDelimiter;
};
export type MarkSerializers = Readonly<Record<string, MarkSerializer>>;

export class MarkdownSerializerState extends PMMarkdownSerializerState {
	context = { insideTable: false, insideExpand: false };
	captionForMedia = '';

	nodes: NodeSerializers;
	marks: MarkSerializers;

	/**
	 * Defines the internal variables used in the markdown serializer
	 * @see https://github.com/ProseMirror/prosemirror-markdown/blob/master/src/to_markdown.ts#L172
	 */
	delim: string = '';
	out: string = '';
	closed: PMNode | null = null;

	constructor(nodes: NodeSerializers, marks: MarkSerializers) {
		// @ts-expect-error - prosemirror-markdown types this @internal constructor with no parameters
		super(nodes, marks, {});

		this.nodes = nodes;
		this.marks = marks;
	}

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

	/**
	 * This method override will properly escape backticks in text nodes with "code" mark enabled.
	 * Bitbucket uses python-markdown which does not honor escaped backtick escape sequences \`
	 * inside a backtick fence.
	 *
	 * @see MarkdownSerializerState.renderInline()
	 */
	renderInline(parent: PMNode): void {
		const active: Mark[] = [];
		let trailing = '';

		const progress = (node: PMNode | null, _?: PMNode, index?: number) => {
			let marks = node ? node.marks.filter((mark) => this.marks[mark.type.name]) : [];

			// Keep a continuous strike open across changes of inner formatting.
			const struck = this.context.insideExpand && marks.some((mark) => mark.type.name === 'strike');
			if (struck && marks.length > 1) {
				marks.sort((a, b) => Number(b.type.name === 'strike') - Number(a.type.name === 'strike'));
			}

			let leading = trailing;
			trailing = '';
			// If whitespace has to be expelled from the node, adjust
			// leading and trailing accordingly.
			if (
				node &&
				node.isText &&
				marks.some((mark) => {
					const info = this.marks[mark.type.name];
					return info && info.expelEnclosingWhitespace;
				})
			) {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				const [, lead, inner, trail] = EXPEL_WHITESPACE_REGEX.exec(node.text!)!;
				leading += lead;
				// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
				trailing = trail;
				if (lead || trail) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					node = inner ? (node as any).withText(inner) : null;
					if (!node) {
						// Whitespace between struck spans must not keep an inner delimiter open.
						marks = struck ? active.filter((mark) => mark.isInSet(marks)) : active;
					}
				}
			}

			const code =
				// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
				marks.length && marks[marks.length - 1].type.name === 'code' && marks[marks.length - 1];
			const len = marks.length - (code ? 1 : 0);

			// Try to reorder 'mixable' marks, such as em and strong, which
			// in Markdown may be opened and closed in different order, so
			// that order of the marks for the token matches the order in
			// active.
			// eslint-disable-next-line no-labels
			outer: for (let i = 0; i < len; i++) {
				// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
				const mark: Mark = marks[i];
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				if (!(this.marks[mark.type.name] as any).mixable) {
					break;
				}
				for (let j = 0; j < active.length; j++) {
					const other = active[j];
					// Ignored via go/ees005
					// Ignored via go/ees005
					// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					if (!(this.marks[other.type.name] as any).mixable) {
						break;
					}
					// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
					if (mark.eq(other)) {
						if (i > j) {
							marks = marks
								.slice(0, j)
								.concat(mark)
								.concat(marks.slice(j, i))
								.concat(marks.slice(i + 1, len));
						} else if (j > i) {
							marks = marks
								.slice(0, i)
								.concat(marks.slice(i + 1, j))
								.concat(mark)
								.concat(marks.slice(j, len));
						}
						// eslint-disable-next-line no-labels
						continue outer;
					}
				}
			}

			// Find the prefix of the mark set that didn't change
			let keep = 0;
			// @ts-expect-error TS2345, TS2532: current noUncheckedIndexedAccess diagnostic.
			while (keep < Math.min(active.length, len) && marks[keep].eq(active[keep])) {
				++keep;
			}

			// Close the marks that need to be closed
			while (keep < active.length) {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				this.text(this.markString(active.pop()!, false, parent, index!), false);
			}

			// Output any previously expelled trailing whitespace outside the marks
			if (leading) {
				this.text(leading);
			}

			// Open the marks that need to be opened
			while (active.length < len) {
				const add = marks[active.length];
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				active.push(add);
				// Ignored via go/ees005
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				this.text(this.markString(add, true, parent, index!), false);
			}

			if (node) {
				if (!code || !node.isText) {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					this.render(node, parent, index!);
				} else if (node.text) {
					// Generate valid monospace, fenced with series of backticks longer that backtick series inside it.
					let text = node.text;
					const backticks = generateOuterBacktickChain(node.text, 1);

					// Make sure there is a space between fences, otherwise python-markdown renderer will get confused
					if (text.match(BACKTICK_START_REGEX)) {
						text = ' ' + text;
					}

					if (text.match(BACKTICK_END_REGEX)) {
						text += ' ';
					}

					this.text(backticks + text + backticks, false);
				}
			}
		};

		parent.forEach((child: PMNode, _offset: number, index: number) => {
			progress(child, parent, index);
		});

		progress(null);
	}
}

export class MarkdownSerializer extends PMMarkdownSerializer {
	serialize(content: PMNode): string {
		const state = new MarkdownSerializerState(this.nodes, this.marks);

		state.renderContent(content);
		return state.out === '\u200c' ? '' : state.out; // Return empty string if editor only contains a zero-non-width character
	}
}
