import { defaultMarkdownParser, MarkdownParser } from '@atlaskit/editor-prosemirror/markdown';
import { DOMSerializer, Schema } from '@atlaskit/editor-prosemirror/model';

import { restoreExpandTables } from './expand-table';
import { markTaskItems } from './expand-tasks';
import { unescapeHtmlAttribute } from './util';

const LANGUAGE = /^\S+/u;
// Keep Bitbucket escapes and encoded attributes intact through CommonMark.
// Code spans and fences bypass CommonMark decoding, so undo this layer verbatim there.
const ATTRIBUTE = /\{: (?:data-[\w-]+='[^'\n]*' )+\}/gu;
const PUNCTUATION = '{}[]~|';
const ESCAPE_PREFIX = '\u0000';

// The tokenizer merges escapes with ordinary text after inline parsing. Preserve
// only actual escape tokens until Bitbucket mentions, tasks and strikes are read.
// CommonMark replaces NUL in both source text and character references with U+FFFD.
function expandTokenizer(): typeof defaultMarkdownParser.tokenizer {
	// Enabling rules on the shared parser would change Markdown outside Bitbucket expands.
	const Tokenizer = defaultMarkdownParser.tokenizer.constructor as new (
		preset: 'commonmark',
		options: { html: boolean },
	) => typeof defaultMarkdownParser.tokenizer;
	const tokenizer = new Tokenizer('commonmark', { html: false }).enable('strikethrough');
	const inline: typeof tokenizer.inline = Object.create(tokenizer.inline);
	inline.parse = (source, _md, env, tokens) => {
		tokenizer.inline.parse(source, tokenizer, env, tokens);
		if (!source.includes('\\')) return;
		let inLink = false;
		for (const token of tokens) {
			if (token.type === 'link_open') inLink = true;
			if (token.type === 'link_close') inLink = false;
			if (inLink || token.type !== 'text_special' || token.info !== 'escape') continue;
			const index = PUNCTUATION.indexOf(token.content);
			if (index !== -1) token.content = ESCAPE_PREFIX + index;
		}
	};
	return Object.assign(Object.create(tokenizer), { inline });
}

const IMAGE_ATTRIBUTES =
	/^\{:(?: data-width='([^']*)')?(?: data-width-type='([^']*)')?(?: data-layout='([^']*)')?(?: data-caption='([^']*)')? \}/u;
const CARD = "{: data-inline-card='' }";
// Retain the plain-text fallback for punctuation next to words (a~~.~~b),
// where CommonMark does not recognize the delimiters.
const INLINE =
	/@\{([\w:-]+)\}|(:[\w+.-]+:)\{: data-emoji-id='([^']+)'(?: data-emoji-text='(.*?)')? \}|~~([^~]+)~~/gu;

let parser: MarkdownParser | undefined;
function getExpandParser(): MarkdownParser {
	if (parser) return parser;
	// Bitbucket keeps line breaks in paragraphs. Distinguish them from explicit
	// hard breaks so table rows and standalone images can be recognized.
	const { schema, tokens } = defaultMarkdownParser;
	parser = new MarkdownParser(
		new Schema({
			nodes: schema.spec.nodes.addToEnd('soft_break', {
				group: 'inline',
				inline: true,
				toDOM: () => ['br', { 'data-soft-break': '' }],
			}),
			marks: schema.spec.marks.addToEnd('strike', { toDOM: () => ['s', 0] }),
		}),
		expandTokenizer(),
		{
			...tokens,
			softbreak: { node: 'soft_break' },
			s: { mark: 'strike' },
			image: {
				node: 'image',
				getAttrs: (token) => ({
					src: token.attrGet('src'),
					title: token.attrGet('title'),
					// Escapes and entities split the alt text across multiple tokens.
					alt: token.children?.map((child) => child.content).join('') || null,
				}),
			},
		},
	);
	return parser;
}

function restoreAttributes(body: DocumentFragment): void {
	for (const element of body.querySelectorAll('img, a')) {
		const suffix = element.nextSibling;
		if (!(suffix instanceof Text)) continue;
		if (element.tagName === 'A') {
			if (suffix.data.startsWith(CARD)) {
				element.setAttribute('data-inline-card', '');
				suffix.deleteData(0, CARD.length);
			}
			continue;
		}
		const attrs = suffix.data.match(IMAGE_ATTRIBUTES);
		if (!attrs) {
			continue;
		}
		const [raw, width, widthType, layout, caption] = attrs;
		if (width) element.setAttribute('data-width', width);
		if (widthType) element.setAttribute('data-width-type', widthType);
		if (layout) element.setAttribute('data-layout', layout);
		if (caption) element.setAttribute('data-caption', caption);
		suffix.deleteData(0, raw.length);
		if (!suffix.data) suffix.remove();
	}
}

function restoreInlineNodes(body: DocumentFragment): void {
	const doc = body.ownerDocument;
	const walker = doc.createTreeWalker(body, NodeFilter.SHOW_TEXT);
	const texts: Text[] = [];
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		if (
			node instanceof Text &&
			(node.data.includes('@{') ||
				node.data.includes('~~') ||
				node.data.includes('{: data-emoji-id=')) &&
			!node.parentElement?.closest('code, a')
		) {
			texts.push(node);
		}
	}
	for (const text of texts) {
		let pos = 0;
		for (const match of text.data.matchAll(INLINE)) {
			const [raw, account, name, id, label, strike] = match;
			const element = doc.createElement(strike ? 's' : 'span');
			if (account) {
				element.className = 'ap-mention';
				element.setAttribute('data-atlassian-id', account);
				element.textContent = raw;
			} else if (name && id) {
				element.setAttribute('data-emoji-short-name', name);
				element.setAttribute('data-emoji-id', unescapeHtmlAttribute(id));
				if (label) element.setAttribute('data-emoji-text', unescapeHtmlAttribute(label));
			} else if (strike) {
				element.textContent = strike;
			}
			text.before(text.data.slice(pos, match.index), element);
			pos = match.index + raw.length;
		}
		if (pos) text.deleteData(0, pos);
	}
}

/** Convert fenced Markdown into the Bitbucket HTML expected by the schema parser. */
export function renderExpandBody(
	ownerDocument: Document,
	body: string,
	parent: 'expand' | 'nestedExpand',
	supportsTaskList?: boolean,
): DocumentFragment {
	const parser = getExpandParser();
	const serializer = DOMSerializer.fromSchema(parser.schema);
	const fragment = ownerDocument.createDocumentFragment();
	const attributes = body.replace(ATTRIBUTE, (attr) =>
		attr.replace(/\\/gu, '\\\\').replace(/&/gu, '&amp;'),
	);
	serializer.serializeFragment(
		parser.parse(attributes).content,
		{ document: ownerDocument },
		fragment,
	);
	restoreAttributes(fragment);
	restoreInlineNodes(fragment);
	// Empty blocks use a zero-width non-joiner so Markdown preserves them.
	for (const paragraph of fragment.querySelectorAll('p')) {
		if (paragraph.textContent === '\u200c' && !paragraph.childElementCount) {
			paragraph.textContent = '';
		} else if (paragraph.textContent?.startsWith('\u200c    ')) {
			// The serializer prefixes indentation to keep it out of code blocks.
			const first = ownerDocument.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT).nextNode();
			if (first?.textContent) {
				first.textContent = first.textContent.slice(1);
				paragraph.style.whiteSpace = 'pre-wrap';
			}
		}
	}
	for (const code of fragment.querySelectorAll('pre > code')) {
		const params = code.parentElement?.getAttribute('data-params');
		const language = params && parser.tokenizer.utils.unescapeAll(params).match(LANGUAGE)?.[0];
		if (language) {
			code.setAttribute('data-language', language);
			if (language === 'expand') code.classList.add('language-expand');
		}
		if (code.textContent === '\u200c') code.textContent = '';
	}
	for (const br of fragment.querySelectorAll('br[data-soft-break]')) {
		if (br.previousSibling?.nodeName === 'IMG') br.remove();
	}
	if (supportsTaskList) markTaskItems(fragment);
	// Split cells before decoding escaped pipes. ADF only permits tables in the outer expand.
	if (parent === 'expand') restoreExpandTables(fragment);
	if (attributes === body && !body.includes('\\')) return fragment;
	const walker = ownerDocument.createTreeWalker(fragment, NodeFilter.SHOW_TEXT);
	for (let text = walker.nextNode(); text; text = walker.nextNode()) {
		if (!(text instanceof Text)) continue;
		// Autolink labels can contain percent-decoded NULs and never carry our escapes.
		if (text.data.includes(ESCAPE_PREFIX) && !text.parentElement?.closest('a')) {
			text.data = text.data.replace(/\u0000([0-5])/gu, (_, index: string) =>
				PUNCTUATION.charAt(Number(index)),
			);
		}
		if (text.data.includes('{: data-') && text.parentElement?.closest('code')) {
			text.data = text.data.replace(ATTRIBUTE, (attr) =>
				attr.replace(/&amp;/gu, '&').replace(/\\\\/gu, '\\'),
			);
		}
	}
	return fragment;
}
