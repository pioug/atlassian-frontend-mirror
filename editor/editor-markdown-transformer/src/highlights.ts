import MarkdownIt from 'markdown-it';
import markdownItMark from 'markdown-it-mark';

// Extract the upstream rules so they can be scoped to each parse of a shared tokenizer.
const markTokenizer = MarkdownIt('zero').use(markdownItMark);
markTokenizer.inline.ruler.enableOnly('mark');
markTokenizer.inline.ruler2.enableOnly('mark');
const [tokenizeMark] = markTokenizer.inline.ruler.getRules('');
const [processMarks] = markTokenizer.inline.ruler2.getRules('');
const configuredTokenizers = new WeakSet<MarkdownIt>();

/** Registers schema-scoped highlight rules once per tokenizer. */
export function markdownItHighlights(tokenizer: MarkdownIt): void {
	if (configuredTokenizers.has(tokenizer)) {
		return;
	}

	tokenizer.inline.ruler.before('emphasis', 'highlight', (state, silent) => {
		// @ts-expect-error TS2722: current noUncheckedIndexedAccess diagnostic.
		return state.env?.enableMarkdownHighlight ? tokenizeMark(state, silent) : false;
	});
	tokenizer.inline.ruler2.before('emphasis', 'highlight', (state) => {
		if (!state.env?.enableMarkdownHighlight) {
			return false;
		}

		// @ts-expect-error TS2722: current noUncheckedIndexedAccess diagnostic.
		processMarks(state);

		// ProseMirror tracks marks as a set, so only emit the outer highlight boundaries.
		let depth = 0;
		for (const token of state.tokens) {
			if (token.type === 'mark_open') {
				depth += 1;
				if (depth === 1) {
					continue;
				}
			} else if (token.type === 'mark_close') {
				depth -= 1;
				if (depth === 0) {
					continue;
				}
			} else {
				continue;
			}

			token.type = 'text';
			token.nesting = 0;
		}
		return true;
	});
	// Split the span after inline parsing so delimiter token indices remain valid.
	tokenizer.core.ruler.push('highlight_inline_code', (state) => {
		if (!state.env?.splitHighlightsAroundCode) {
			return;
		}

		for (const token of state.tokens) {
			if (token.type !== 'inline' || !token.children) {
				continue;
			}

			let highlighted = false;
			token.children = token.children.flatMap((child) => {
				if (child.type === 'mark_open' || child.type === 'mark_close') {
					highlighted = child.type === 'mark_open';
				}
				if (!highlighted || child.type !== 'code_inline') {
					return child;
				}
				return [
					new state.Token('mark_close', 'mark', -1),
					child,
					new state.Token('mark_open', 'mark', 1),
				];
			});
		}
	});
	configuredTokenizers.add(tokenizer);
}
