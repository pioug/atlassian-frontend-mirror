import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import {
	collapseTrailingUnwind,
	isWrapperListItem,
	listTypes,
	renderListChildren,
} from './list-utils';
import type { MarkdownSerializerState } from './serializer';
import { escapeMarkdown } from './util';

const TRAILING_WS_REGEX = /[^\S\n]+$/u;
const NESTED_LIST_TRAILING_WS_REGEX = /\n[ \t]+\n$/u;

/* eslint-disable @typescript-eslint/method-signature-style -- ProseMirror serializer `nodes` map uses method signatures in type + implementation */
/**
 * Stubs for unsupported nodes
 */
const unsupportedNodes = {
	table(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[table]');
		state.closeBlock(node);
	},
	blockCard(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[block card]');
		state.closeBlock(node);
	},
	embedCard(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[embedded card]');
		state.closeBlock(node);
	},
	/**
	 * Inline cards with url type attributes will be sent as a link
	 */
	inlineCard(state: MarkdownSerializerState, node: PMNode): void {
		const content = node.attrs.url ? `[<${node.attrs.url}|inline card>]` : '[inline card]';

		state.write(content);
	},
	inlineExtension(state: MarkdownSerializerState): void {
		state.write('[inline extension]');
	},
	mediaInline(state: MarkdownSerializerState, node: PMNode): void {
		const content =
			node.attrs?.type === 'image' ? '[inline image attached]' : '[inline file attached]';
		state.write(content);
	},
	extension(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[extension]');
		state.closeBlock(node);
	},
	bodiedExtension(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[bodied extension]');
		state.closeBlock(node);
	},
	syncBlock(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[sync block]');
		state.closeBlock(node);
	},
	expand(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[expand]');
		state.closeBlock(node);
	},
	nestedExpand(state: MarkdownSerializerState, node: PMNode): void {
		state.write('[nested expand]');
		state.closeBlock(node);
	},
	confluenceUnsupportedBlock(state: MarkdownSerializerState): void {
		state.write('');
	},
	confluenceUnsupportedInline(state: MarkdownSerializerState): void {
		state.write('');
	},
	unsupportedInline(state: MarkdownSerializerState): void {
		state.write('');
	},
	unsupportedBlock(state: MarkdownSerializerState): void {
		state.write('');
	},
};

export const nodes: {
	blockCard(state: MarkdownSerializerState, node: PMNode): void;
	blockquote(state: MarkdownSerializerState, node: PMNode): void;
	bodiedExtension(state: MarkdownSerializerState, node: PMNode): void;
	bodiedSyncBlock(state: MarkdownSerializerState, node: PMNode): void;
	bulletList(state: MarkdownSerializerState, node: PMNode): void;
	caption(state: MarkdownSerializerState, node: PMNode): void;
	codeBlock(state: MarkdownSerializerState, node: PMNode): void;
	confluenceJiraIssue(state: MarkdownSerializerState, node: PMNode): void;
	confluenceUnsupportedBlock(state: MarkdownSerializerState): void;
	confluenceUnsupportedInline(state: MarkdownSerializerState): void;
	date(state: MarkdownSerializerState, node: PMNode): void;
	decisionItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void;
	decisionList(state: MarkdownSerializerState, node: PMNode): void;
	embedCard(state: MarkdownSerializerState, node: PMNode): void;
	emoji(state: MarkdownSerializerState, node: PMNode): void;
	empty_line(state: MarkdownSerializerState, node: PMNode): void;
	expand(state: MarkdownSerializerState, node: PMNode): void;
	extension(state: MarkdownSerializerState, node: PMNode): void;
	hardBreak(state: MarkdownSerializerState): void;
	heading(state: MarkdownSerializerState, node: PMNode): void;
	image(state: MarkdownSerializerState, node: PMNode): void;
	/**
	 * Inline cards with url type attributes will be sent as a link
	 */
	inlineCard(state: MarkdownSerializerState, node: PMNode): void;
	inlineExtension(state: MarkdownSerializerState): void;
	layoutColumn(state: MarkdownSerializerState, node: PMNode): void;
	layoutSection(state: MarkdownSerializerState, node: PMNode): void;
	listItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void;
	/**
	 * Slack markdown does not have specific syntax for images/files.
	 * We just show that there's an image attached as a link and a media just as a text.
	 */
	media(state: MarkdownSerializerState): void;
	mediaGroup(state: MarkdownSerializerState, node: PMNode): void;
	mediaInline(state: MarkdownSerializerState, node: PMNode): void;
	mediaSingle(state: MarkdownSerializerState, node: PMNode): void;
	mention(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void;
	nestedExpand(state: MarkdownSerializerState, node: PMNode): void;
	orderedList(state: MarkdownSerializerState, node: PMNode): void;
	panel(state: MarkdownSerializerState, node: PMNode): void;
	panel_c1(state: MarkdownSerializerState, node: PMNode): void;
	paragraph(state: MarkdownSerializerState, node: PMNode): void;
	placeholder(state: MarkdownSerializerState, node: PMNode): void;
	rule(state: MarkdownSerializerState, node: PMNode): void;
	status(state: MarkdownSerializerState, node: PMNode): void;
	syncBlock(state: MarkdownSerializerState, node: PMNode): void;
	table(state: MarkdownSerializerState, node: PMNode): void;
	taskItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void;
	taskList(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void;
	text(state: MarkdownSerializerState, node: PMNode): void;
	unsupportedBlock(state: MarkdownSerializerState): void;
	unsupportedInline(state: MarkdownSerializerState): void;
} = {
	blockquote(state: MarkdownSerializerState, node: PMNode): void {
		state.wrapBlock('> ', null, node, () => state.renderContent(node));
	},
	codeBlock(state: MarkdownSerializerState, node: PMNode): void {
		state.write('```');
		state.ensureNewLine();
		state.text(node.textContent ? node.textContent : '\u200c', false);
		state.ensureNewLine();
		state.write('```');
		state.closeBlock(node);
	},
	heading(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
		state.closeBlock(node);
	},
	rule(state: MarkdownSerializerState, node: PMNode): void {
		state.closeBlock(node);
	},
	bulletList(state: MarkdownSerializerState, node: PMNode): void {
		renderListChildren(state, node);
	},
	orderedList(state: MarkdownSerializerState, node: PMNode): void {
		renderListChildren(state, node);
	},
	taskList(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		if (parent.type.name === 'taskList') {
			// Nested: indent each child 2 spaces
			for (let i = 0; i < node.childCount; i++) {
				state.wrapBlock('  ', null, node, () => state.render(node.child(i), node, i));
				state.flushClose(1);
			}
			collapseTrailingUnwind(state);
			if (index === parent.childCount - 1) {
				state.write('\n');
			}
		} else {
			renderListChildren(state, node);
		}
	},
	taskItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		const checkbox = node.attrs.state === 'DONE' ? '[x] ' : '[ ] ';
		state.wrapBlock('  ', checkbox, node, () => state.renderInline(node));
		state.flushClose(1);
		if (index === parent.childCount - 1) {
			state.write('\n');
		}
	},
	listItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		if (isWrapperListItem(node)) {
			// Strip parent wrapBlock's pre-written whitespace; delim handles indentation.
			if (!state.atBlank()) {
				const trailingWs = TRAILING_WS_REGEX.exec(state.out);
				if (trailingWs) {
					state.out = state.out.slice(0, -trailingWs[0].length);
				}
			}

			const prevDelim = state.delim;
			state.delim += '    ';
			renderListChildren(state, node);
			state.delim = prevDelim;

			// Strip trailing whitespace-only line to prevent extra blank lines.
			state.out = state.out.replace(NESTED_LIST_TRAILING_WS_REGEX, '\n');
			return;
		}

		const delimiter = parent.type.name === 'bulletList' ? '• ' : `${index + 1}. `;

		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);

			if (i > 0 && !listTypes.has(child.type.name)) {
				state.write('\n');
			}

			if (i === 0) {
				state.wrapBlock('  ', delimiter, node, () => state.render(child, parent, i));
			} else {
				state.wrapBlock('    ', null, node, () => state.render(child, parent, i));
			}

			if (child.type.name === 'paragraph' && i > 0) {
				state.write('\n');
			}

			state.flushClose(1);
		}

		// Collapse nested list unwinding whitespace.
		const lastChild = node.child(node.childCount - 1);
		if (node.childCount > 1 && listTypes.has(lastChild.type.name)) {
			collapseTrailingUnwind(state);
		}

		if (index === parent.childCount - 1) {
			state.write('\n');
		}
	},
	caption(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
		state.closeBlock(node);
	},
	paragraph(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
		state.closeBlock(node);
	},
	hardBreak(state: MarkdownSerializerState): void {
		state.write('  \n');
	},
	text(state: MarkdownSerializerState, node: PMNode): void {
		const lines = node.textContent.split('\n');

		for (const [i, line] of lines.entries()) {
			state.write();
			state.out += escapeMarkdown(line);

			if (i !== lines.length - 1) {
				state.out += '\n';
			}
		}
	},
	empty_line(state: MarkdownSerializerState, node: PMNode): void {
		state.write('\u200c'); // zero-width-non-joiner
		state.closeBlock(node);
	},
	mention(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		const isLastNode = parent.childCount === index + 1;
		let delimiter = '';
		if (!isLastNode) {
			const nextNode = parent.child(index + 1);
			const nextNodeHasLeadingSpace = nextNode.textContent.indexOf(' ') === 0;
			delimiter = nextNodeHasLeadingSpace ? '' : ' ';
		}

		state.write(`@${node.attrs.id}${delimiter}`);
	},
	emoji(state: MarkdownSerializerState, node: PMNode): void {
		state.write(node.attrs.text || node.attrs.shortName);
	},
	mediaGroup(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);

			state.render(child, node, i);
		}
	},
	mediaSingle(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);

			state.render(child, node, i);
			state.write('\n');
		}
	},
	/**
	 * Slack markdown does not have specific syntax for images/files.
	 * We just show that there's an image attached as a link and a media just as a text.
	 */
	media(state: MarkdownSerializerState): void {
		state.write('[media attached]');
		state.write('\n');
	},
	image(state: MarkdownSerializerState, node: PMNode): void {
		state.write(`[<${node.attrs.src}|image attached>]`);
	},
	date(state: MarkdownSerializerState, node: PMNode): void {
		/**
		 *  The year will be omitted if the date refers to the current year.
		 *  Timestamp should be transformed to Unix time.
		 */
		const unixTime = (+node.attrs.timestamp / 1000) | 0;

		state.write(
			`<!date^${unixTime}^{date_short}|${new Date(+node.attrs.timestamp).toDateString()}>`,
		);
	},
	decisionList(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);

			state.render(child, node, i);
		}
	},
	decisionItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		state.write('<> ');
		state.renderInline(node);
		state.write('\n');

		if (index === parent.childCount - 1) {
			state.write('\n');
		}
	},
	layoutSection(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);

			state.render(child, node, i);
		}
	},
	layoutColumn(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
	},
	status(state: MarkdownSerializerState, node: PMNode): void {
		state.write(`*${node.attrs.text}*`);
	},
	panel(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
	},
	panel_c1(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
	},
	placeholder(state: MarkdownSerializerState, node: PMNode): void {
		state.write(node.attrs.text);
	},
	confluenceJiraIssue(state: MarkdownSerializerState, node: PMNode): void {
		state.write(` JIRA | ${node.attrs.issueKey} `);
	},
	bodiedSyncBlock(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
	},
	...unsupportedNodes,
};
