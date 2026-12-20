/**
 * This is a simplified version of html to adf conversion,
 * used specifically for SL RovoChatAction prompt message,
 * and does not support all ADF offered via @atlaskit/adf-utils
 *
 * Support: p, ul, li, text, b, strong, code, inlineCard (replace a hyperlink)
 */
import type { DocNode } from '@atlaskit/adf-schema/doc';
import { bulletList as ul } from '@atlaskit/adf-utils/bullet-list';
import { code } from '@atlaskit/adf-utils/code';
import { doc } from '@atlaskit/adf-utils/doc';
import { inlineCard } from '@atlaskit/adf-utils/inline-card';
import { listItem as li } from '@atlaskit/adf-utils/list-item';
import { paragraph as p } from '@atlaskit/adf-utils/paragraph';
import { strong as b } from '@atlaskit/adf-utils/strong';
import { text } from '@atlaskit/adf-utils/text';

type HTMLToken =
	| { content?: string[]; tagName?: string; type: 'close' | 'open' | 'selfClosing' }
	| { content?: string; type: 'text' };

const INLINE_TAG_NAMES = ['b', 'strong', 'code', 'a', 'inlineCard'];
const BLOCK_TAG_NAMES = ['p', 'ul', 'ol', 'li'];

/**
 *   Group      Captures                Example
 *  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *   match[1]   Self-closing tag name   br from <br/> or <img src="x"/>
 *   match[2]   Opening tag name        div from <div> or <div class="x">
 *   match[3]   Closing tag name        div from </div>
 *   match[4]   Text content            Hello world
 */
const htmlRegex = /<\s*(\w+)[^>]*?\s*\/\s*>|<\s*(\w+)[^>]*>|<\s*\/\s*(\w+)\s*>|([^<]+)/g;

const decodeHtmlEntities = (text: string = ''): string => {
	return text
		.replace(/&nbsp;/g, ' ')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'");
};

const tokenizeHtml = (html: string): HTMLToken[] => {
	const tokens: HTMLToken[] = [];
	let match;

	while ((match = htmlRegex.exec(html)) !== null) {
		const selfClosingTag = match[1];
		const openingTag = match[2];
		const closingTag = match[3];
		const textContent = match[4];

		if (selfClosingTag) {
			tokens.push({
				type: 'selfClosing',
				tagName: selfClosingTag.toLowerCase(),
			});
		} else if (openingTag) {
			tokens.push({
				type: 'open',
				tagName: openingTag.toLowerCase(),
			});
		} else if (closingTag) {
			tokens.push({
				type: 'close',
				tagName: closingTag.toLowerCase(),
			});
		} else if (textContent) {
			if (textContent?.trim()) {
				tokens.push({
					type: 'text',
					content: decodeHtmlEntities(textContent),
				});
			}
		}
	}

	return tokens;
};

const buildListItem = (content: [] = []) => {
	// Check if content has only text/inline elements
	const hasOnlyInlineContent = content.every(
		(node: { type: string }) => node.type === 'text' || node.type === 'hardBreak' || !node.type,
	);

	if (hasOnlyInlineContent) {
		// Wrap text content in a paragraph
		return li([p(...content)]);
	}

	// Content has block elements (like nested lists), use as-is
	return li(content as never);
};

const blockToAdf = (tagName?: string, content: [] = []) => {
	switch (tagName) {
		case 'p':
			return p(...content);
		case 'ul':
			return ul(...content);
		case 'li':
			return buildListItem(content);
	}
};

const inlineToAdf = (tagName: string, content: string) => {
	switch (tagName) {
		case 'b':
		case 'strong':
			return b(content);
		case 'code':
			return code(content);
		case 'a':
		case 'inlineCard':
			return inlineCard({ url: content });
		default:
			return text(content);
	}
};

const parseTokensToAdf = (tokens: HTMLToken[]) => {
	const stack: { content: []; type: string }[] = [{ type: 'root', content: [] }];
	let currentMarks: { type: string }[] = [];

	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		const current = stack[stack.length - 1];

		// @ts-expect-error - TS18048 - Value is possibly undefined.
		switch (token.type) {
			case 'text':
				// @ts-expect-error - TS18048 - Value is possibly undefined.
				if (token.content) {
					// @ts-expect-error - TS18048/TS2345 - Multiple new diagnostics on this line: TS18048, TS2345.
					const inlineAdfNode = inlineToAdf(currentMarks?.[0]?.type, token.content);
					// @ts-expect-error - TS18048 - Value is possibly undefined.
					current.content.push(inlineAdfNode as never);
				}
				break;
			case 'open':
				// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
				if (INLINE_TAG_NAMES.includes(token.tagName!)) {
					// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
					currentMarks.push({ type: token.tagName! });
					// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
				} else if (BLOCK_TAG_NAMES.includes(token.tagName!)) {
					// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
					stack.push({ type: token.tagName!, content: [] });
				}
				break;
			case 'close':
				// Inline formatting
				// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
				if (token.tagName && INLINE_TAG_NAMES.includes(token.tagName)) {
					// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
					currentMarks = currentMarks.filter((m) => m.type !== token.tagName);
				}
				// Block elements
				else if (stack.length > 1) {
					const closed = stack.pop();
					const parent = stack[stack.length - 1];

					const adfNode = blockToAdf(closed?.type, closed?.content);
					if (adfNode) {
						// @ts-expect-error - TS18048 - Value is possibly undefined.
						parent.content.push(adfNode as never);
					}
				}
				break;
		}
	}

	// Return root content
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	return stack[0].content;
};

/**
 * Convert HTML string to ADF format
 *
 * This is a simplified version specific for RovoChatAction prompt message
 * and does not support all ADF offered via @atlaskit/adf-utils
 */
const htmlToAdf = (html: string): string | DocNode => {
	try {
		const tokens = tokenizeHtml(html);
		const adfContent = parseTokensToAdf(tokens);

		return doc(...adfContent);
	} catch {
		return html;
	}
};

export default htmlToAdf;
