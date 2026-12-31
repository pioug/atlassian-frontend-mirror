import type { Mark, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { generateOuterBacktickChain } from './backtick-chain';
import type {
	MarkdownSerializerState,
	MarkSerializers,
	NodeSerializer,
	NodeSerializers,
} from './serializer';
import tableNodes from './tableSerializer';
import { escapeMarkdown, escapeHtmlAttribute } from './util';

const BRACED_MENTION_ID = /^\{[\w:-]+\}$/u;
const FOUR_SPACES_START_REGEX = /^\s{4}/u;
const EXPAND_BLOCK_START_REGEX = /^( {0,3})([>=|-])/u;

/**
 * Render caption content as markdown text by applying marks directly
 * This avoids creating temporary serializer states
 */
function renderCaptionAsMarkdown(node: PMNode, state: MarkdownSerializerState): string {
	let result = '';
	node.descendants((child, pos) => {
		if (child.type.name === 'text') {
			let text = child.text || '';
			// Apply marks using the existing mark serializers
			child.marks.forEach((mark) => {
				const markSerializer = state.marks[mark.type.name];
				if (
					markSerializer &&
					typeof markSerializer.open === 'string' &&
					typeof markSerializer.close === 'string'
				) {
					text = markSerializer.open + text + markSerializer.close;
				}
			});
			result += text;
		}
		return false; // Don't recurse further
	});
	return result;
}

function createTextSerializer(escapeLine: typeof escapeMarkdown): NodeSerializer {
	return (state, node, parent, index) => {
		const previousNode = index === 0 ? null : parent.child(index - 1);
		let text = node.textContent;

		// BB converts 4 spaces at the beginning of the line to code block
		// that's why we escape 4 spaces with zero-width-non-joiner
		const fourSpaces = '    ';
		if (!previousNode && FOUR_SPACES_START_REGEX.test(node.textContent)) {
			text = node.textContent.replace(fourSpaces, '\u200c' + fourSpaces);
		}

		const lines = text.split('\n');
		for (let i = 0; i < lines.length; i++) {
			const startOfLine = state.atBlank() || !!state.closed;
			state.write();
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			state.out += escapeLine(lines[i], startOfLine, state.context.insideTable);
			if (i !== lines.length - 1) {
				// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
				if (lines[i] && lines[i].length && lines[i + 1] && lines[i + 1].length) {
					state.out += '  ';
				}
				state.out += '\n';
			}
		}
	};
}

const ENTITY_START = /&(?=(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)/giu;

function expandDestination(url: string): string {
	const destination = url.replace(/[\\()]/gu, '\\$&');
	return destination.includes('&') ? destination.replace(ENTITY_START, '\\&') : destination;
}

// Escape block markers including heading underlines and table delimiters after hard breaks.
const expandText: NodeSerializer = createTextSerializer((line, startOfLine, insideTable) => {
	let escaped = escapeMarkdown(line, startOfLine && !line.startsWith('&'), insideTable);
	if (escaped.includes('~') || escaped.includes('<')) escaped = escaped.replace(/[~<]/gu, '\\$&');
	if (escaped.includes('&')) escaped = escaped.replace(ENTITY_START, '\\&');
	return startOfLine ? escaped.replace(EXPAND_BLOCK_START_REGEX, '$1\\$2') : escaped;
});

function serializeExpandCode(state: MarkdownSerializerState, node: PMNode): void {
	const language = String(node.attrs.language || '').replace(/[\r\n]+/gu, ' ');
	// Backticks in the info string invalidate a backtick fence in CommonMark.
	const fence = language.includes('`')
		? '~'.repeat(
				(node.textContent.match(/~+/gu) ?? []).reduce(
					(size, run) => Math.max(size, run.length + 1),
					3,
				),
			)
		: generateOuterBacktickChain(node.textContent, 3);
	state.write(fence + language + '\n');
	// The parser consumes one newline before the closing fence.
	state.text((node.textContent || '\u200c') + '\n', false);
	state.write(fence);
	state.closeBlock(node);
}

function writeMedia(
	state: MarkdownSerializerState,
	parent: PMNode,
	url: string,
	alt: string,
): void {
	const widthAttributeMarkdown = parent.attrs.width ? ` data-width='${parent.attrs.width}'` : '';
	const widthTypeAttributeMarkdown = parent.attrs.widthType
		? ` data-width-type='${parent.attrs.widthType}'`
		: '';
	const layoutAttributeMarkdown = parent.attrs.layout
		? ` data-layout='${parent.attrs.layout}'`
		: '';

	// Check if caption was set by the mediaSingle serializer
	const captionText = state.captionForMedia || '';
	const captionAttributeMarkdown = captionText ? ` data-caption='${captionText}'` : '';

	const nodeAttributesMarkdown =
		widthAttributeMarkdown +
		widthTypeAttributeMarkdown +
		layoutAttributeMarkdown +
		captionAttributeMarkdown;

	if (nodeAttributesMarkdown) {
		state.write(`![${alt}](${url}){:${nodeAttributesMarkdown} }`);
	} else {
		state.write(`![${alt}](${url})`);
	}
	// Clear caption after use to avoid leaking to subsequent media nodes
	state.captionForMedia = '';
}

/** Override only the Markdown rules used inside an expand, including nested bodies. */
export function getExpandSerializers(
	state: MarkdownSerializerState,
): [NodeSerializers, MarkSerializers] {
	return [
		{
			...state.nodes,
			text: expandText,
			codeBlock: serializeExpandCode,
			media(state, node, parent) {
				const alt = String(node.attrs.alt || '')
					.replace(/[\r\n]+/gu, ' ')
					.replace(/[\\`*_[\]<>!&]/gu, '\\$&');
				writeMedia(state, parent, expandDestination(node.attrs.url || ''), alt);
			},
		},
		{
			...state.marks,
			link: {
				open: '[',
				close(_state, mark) {
					return '](' + expandDestination(String(mark.attrs.href)) + ')';
				},
			},
		},
	];
}

const editorNodes = {
	blockquote(state: MarkdownSerializerState, node: PMNode): void {
		state.wrapBlock('> ', null, node, () => state.renderContent(node));
	},
	codeBlock(state: MarkdownSerializerState, node: PMNode): void {
		const backticks = generateOuterBacktickChain(node.textContent, 3);
		state.write(backticks + (node.attrs.language || '') + '\n');
		state.text(node.textContent ? node.textContent : '\u200c', false);
		state.ensureNewLine();
		state.write(backticks);
		state.closeBlock(node);
	},
	extension: function extension(state: MarkdownSerializerState, node: PMNode): void {
		// if the extension is a code suggestion, render it as a suggestion
		if (node.attrs.extensionKey === 'codesuggestions:suggestion-node') {
			const backticks = generateOuterBacktickChain(node.textContent, 3);
			state.write(backticks + 'suggestion' + '\n');
			const userContent = node.attrs.text || '';
			state.text(userContent, false);
			state.ensureNewLine();
			state.write(backticks);
			state.closeBlock(node);
		}
	},
	heading(state: MarkdownSerializerState, node: PMNode): void {
		state.write(state.repeat('#', node.attrs.level) + ' ');
		state.renderInline(node);
		state.closeBlock(node);
	},
	rule(state: MarkdownSerializerState, node: PMNode): void {
		state.write(node.attrs.markup || '---');
		state.closeBlock(node);
	},
	bulletList(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);
			state.render(child, node, i);
		}
	},
	orderedList(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);
			state.render(child, node, i);
		}
	},
	listItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		const num = Number(parent?.attrs?.order);
		const order = Number.isNaN(num) || num < 0 ? 1 : Math.floor(num);
		const delimiter = parent.type.name === 'bulletList' ? '* ' : `${order + index}. `;
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);
			// if  at second child or more of list item, add a newline
			if (i > 0) {
				state.write('\n');
			}
			// if at first child of list item, add delimiter (e.g "1.").
			// if at second child or more of list item, only add spacing (not delimiter)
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
		// if we're at the final list item, add a final closing newline
		if (index === parent.childCount - 1) {
			state.write('\n');
		}
	},
	taskList(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);
			// A taskList may contain a nested taskList as a child. Indent it (mirroring how
			// `listItem` indents its later children) so the sub-tasks survive a save/reload instead
			// of flattening into top-level items.
			if (child.type.name === 'taskList') {
				state.wrapBlock('    ', null, child, () => state.render(child, node, i));
			} else {
				state.render(child, node, i);
			}
		}
	},
	taskItem(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		// The `[ ]` / `[x]` checkbox marker must be written raw via the block delimiter so it is
		// never run through `escapeMarkdown` (which would escape the brackets to `\[ \]` and stop
		// Bitbucket's python-markdown from interpreting it as a checkbox). Only the item's inline
		// text is rendered through the normal (escaping) path.
		const marker = node.attrs.state === 'DONE' ? '* [x] ' : '* [ ] ';
		state.wrapBlock('  ', marker, node, () => state.renderInline(node));
		state.flushClose(1);
		// if we're at the final task item, add a final closing newline (mirrors `listItem`)
		if (index === parent.childCount - 1) {
			state.write('\n');
		}
	},
	paragraph(state: MarkdownSerializerState, node: PMNode): void {
		state.renderInline(node);
		state.closeBlock(node);
	},
	mediaGroup(state: MarkdownSerializerState, node: PMNode): void {
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);
			state.render(child, node, i);
		}
	},
	mediaSingle(state: MarkdownSerializerState, node: PMNode, parent: PMNode): void {
		// First pass: collect caption if it exists (always enabled for now - can be made configurable later)
		let captionText = '';
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);
			if (child.type.name === 'caption') {
				captionText = renderCaptionAsMarkdown(child, state);
				break;
			}
		}

		// Store caption for media serializer to use
		// Use a shared util to entity-encode markdown and special characters inside data-caption
		const escapedCaption = captionText ? escapeHtmlAttribute(captionText) : '';
		state.captionForMedia = escapedCaption;
		// Second pass: render only media nodes (caption serializer will be a no-op)
		for (let i = 0; i < node.childCount; i++) {
			const child = node.child(i);
			if (child.type.name === 'media') {
				state.render(child, node, i);
			}
		}

		// Add newline after mediaSingle if not in table
		if (!parent.type.name.startsWith('table')) {
			state.write('\n');
		}
	},
	media(state: MarkdownSerializerState, node: PMNode, parent: PMNode): void {
		writeMedia(state, parent, node.attrs.url, '');
	},
	image(state: MarkdownSerializerState, node: PMNode): void {
		// Note: the 'title' is not escaped in this flavor of markdown.
		state.write(
			'![' +
				escapeMarkdown(node.attrs.alt) +
				'](' +
				node.attrs.src +
				(node.attrs.title ? ` '${escapeMarkdown(node.attrs.title)}'` : '') +
				')',
		);
	},
	hardBreak(state: MarkdownSerializerState): void {
		state.write('  \n');
	},
	text: createTextSerializer(escapeMarkdown),
	empty_line(state: MarkdownSerializerState, node: PMNode): void {
		state.write('\u200c'); // zero-width-non-joiner
		state.closeBlock(node);
	},
	mention(state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number): void {
		const isLastNode = parent.childCount === index + 1;
		let delimiter = '';
		if (!isLastNode && !(state.context.insideExpand && BRACED_MENTION_ID.test(node.attrs.id))) {
			const nextNode = parent.child(index + 1);
			const nextNodeHasLeadingSpace = nextNode.textContent.indexOf(' ') === 0;
			delimiter = nextNodeHasLeadingSpace ? '' : ' ';
		}

		state.write(`@${node.attrs.id}${delimiter}`);
	},
	emoji(state: MarkdownSerializerState, node: PMNode): void {
		const { shortName, id, text } = node.attrs;

		if (id) {
			const idAttributeMarkdown = ` data-emoji-id='${escapeHtmlAttribute(id)}'`;
			const textAttributeMarkdown = text ? ` data-emoji-text='${escapeHtmlAttribute(text)}'` : '';

			state.write(`${shortName}{:${idAttributeMarkdown}${textAttributeMarkdown} }`);
			return;
		}

		state.write(shortName);
	},
	inlineCard(state: MarkdownSerializerState, node: PMNode): void {
		state.write(`[${node.attrs.url}](${node.attrs.url}){: data-inline-card='' }`);
	},
	caption(state: MarkdownSerializerState, node: PMNode, parent: PMNode): void {
		if (parent.type.name === 'mediaSingle') {
			// Caption is already handled by mediaSingle serializer - do nothing
		} else {
			// Normal caption rendering for other contexts
			state.renderInline(node);
		}
	},
};

export const nodes: {
	blockquote: (state: MarkdownSerializerState, node: PMNode) => void;
	bulletList: (state: MarkdownSerializerState, node: PMNode) => void;
	caption: (state: MarkdownSerializerState, node: PMNode, parent: PMNode) => void;
	codeBlock: (state: MarkdownSerializerState, node: PMNode) => void;
	emoji: (state: MarkdownSerializerState, node: PMNode) => void;
	empty_line: (state: MarkdownSerializerState, node: PMNode) => void;
	extension: (state: MarkdownSerializerState, node: PMNode) => void;
	hardBreak: (state: MarkdownSerializerState) => void;
	heading: (state: MarkdownSerializerState, node: PMNode) => void;
	image: (state: MarkdownSerializerState, node: PMNode) => void;
	inlineCard: (state: MarkdownSerializerState, node: PMNode) => void;
	listItem: (state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number) => void;
	media: (state: MarkdownSerializerState, node: PMNode, parent: PMNode) => void;
	mediaGroup: (state: MarkdownSerializerState, node: PMNode) => void;
	mediaSingle: (state: MarkdownSerializerState, node: PMNode, parent: PMNode) => void;
	mention: (state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number) => void;
	orderedList: (state: MarkdownSerializerState, node: PMNode) => void;
	paragraph: (state: MarkdownSerializerState, node: PMNode) => void;
	rule: (state: MarkdownSerializerState, node: PMNode) => void;
	table: (state: MarkdownSerializerState, node: PMNode) => void;
	tableCell: (state: MarkdownSerializerState, node: PMNode) => void;
	tableHeader: (state: MarkdownSerializerState, node: PMNode) => void;
	tableRow: (state: MarkdownSerializerState, node: PMNode) => void;
	taskItem: (state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number) => void;
	taskList: (state: MarkdownSerializerState, node: PMNode) => void;
	text: (state: MarkdownSerializerState, node: PMNode, parent: PMNode, index: number) => void;
} = { ...editorNodes, ...tableNodes };

export const marks = {
	em: { open: '_', close: '_', mixable: true, expelEnclosingWhitespace: true },
	strong: {
		open: '**',
		close: '**',
		mixable: true,
		expelEnclosingWhitespace: true,
	},
	strike: {
		open: '~~',
		close: '~~',
		mixable: true,
		expelEnclosingWhitespace: true,
	},
	link: {
		open: '[',
		close(_state: MarkdownSerializerState, mark: Mark): string {
			return '](' + mark.attrs['href'] + ')';
		},
	},
	code: { open: '`', close: '`' },
};
