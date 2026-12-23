const ESCAPE_MARKDOWN_SPECIAL_CHARS_REGEX = /^[#-&(-*]/u;

const ESCAPE_MARKDOWN_ORDERED_LIST_REGEX = /^(\d+)\./u;
// File has been copied to packages/editor/editor-plugin-ai/src/provider/prosemirror-transformer/utils/utils.ts
// If changes are made to this file, please make the same update in the linked file.

/**
 * A replacement for `String.repeat` until it becomes widely available.
 */
export function stringRepeat(text: string, length: number): string {
	let result = '';
	for (let x = 0; x < length; x++) {
		result += text;
	}
	return result;
}

/**
 * This function escapes all plain-text sequences that might get converted into markdown
 * formatting by Bitbucket server (via python-markdown).
 * @see MarkdownSerializerState.esc()
 */
export function escapeMarkdown(str: string, startOfLine?: boolean, insideTable?: boolean): string {
	let strToEscape = str || '';
	strToEscape = strToEscape.replace(/[`*\\+_()\[\]{}]/gu, '\\$&');
	if (startOfLine) {
		strToEscape = strToEscape
			.replace(ESCAPE_MARKDOWN_SPECIAL_CHARS_REGEX, '\\$&') // Don't escape ' character
			.replace(ESCAPE_MARKDOWN_ORDERED_LIST_REGEX, '$1\\.');
	}
	if (insideTable) {
		// Ignored via go/ees005
		strToEscape = strToEscape.replace(/[|]/gu, '\\$&');
	}
	return strToEscape;
}

/**
 * Safely escape text for HTML attribute values
 */
export function escapeHtmlAttribute(text: string): string {
	if (!text) {
		return text;
	}
	return (
		text
			// HTML/meta
			.replace(/&/gu, '&amp;')
			.replace(/</gu, '&lt;')
			.replace(/>/gu, '&gt;')
			.replace(/"/gu, '&quot;')
			.replace(/'/gu, '&#39;')
			// Markdown punctuation that risks interpretation by backend attr_list / python-markdown
			.replace(/\*/gu, '&#42;')
			.replace(/_/gu, '&#95;')
			.replace(/`/gu, '&#96;')
			.replace(/~/gu, '&#126;')
			.replace(/\|/gu, '&#124;')
			.replace(/\{/gu, '&#123;')
			.replace(/\}/gu, '&#125;')
			.replace(/\[/gu, '&#91;')
			.replace(/\]/gu, '&#93;')
			.replace(/\(/gu, '&#40;')
			.replace(/\)/gu, '&#41;')
			.replace(/!/gu, '&#33;')
	);
}

/**
 * Safely unescape HTML attribute values back to text
 */
export function unescapeHtmlAttribute(text: string): string {
	if (!text) {
		return text;
	}
	return (
		text
			// HTML/meta
			.replace(/&gt;/gu, '>')
			.replace(/&lt;/gu, '<')
			.replace(/&quot;/gu, '"')
			.replace(/&#39;/gu, "'")
			// Markdown punctuation we may have entity-encoded
			.replace(/&#42;/gu, '*')
			.replace(/&#95;/gu, '_')
			.replace(/&#96;/gu, '`')
			.replace(/&#126;/gu, '~')
			.replace(/&#124;/gu, '|')
			.replace(/&#123;/gu, '{')
			.replace(/&#125;/gu, '}')
			.replace(/&#91;/gu, '[')
			.replace(/&#93;/gu, ']')
			.replace(/&#40;/gu, '(')
			.replace(/&#41;/gu, ')')
			.replace(/&#33;/gu, '!')
			// Ampersand must be last
			.replace(/&amp;/gu, '&')
	);
}

/**
 * Escape a string intended for use inside python-markdown's attr_list values
 * This combines safe HTML attribute escaping with entity-encoding of markdown
 * punctuation that could be interpreted by the backend (e.g. **, _, `, ~, etc.).
 */
// Pre-compiled regex patterns for performance - compiled once, used many times
const MARKDOWN_PATTERNS = {
	bold: /\*\*([^*]+)\*\*/gu,
	italic: /_([^_]+)_/gu,
	strikethrough: /~~([^~]+)~~/gu,
	code: /`([^`]+)`/gu,
} as const;

/**
 * Parse markdown formatting using pre-compiled regex patterns
 * This is more efficient than creating regex patterns every time
 * and safer than manual string replacement
 */
export function parseMarkdownFormatting(text: string): string {
	return text
		.replace(MARKDOWN_PATTERNS.bold, '<strong>$1</strong>')
		.replace(MARKDOWN_PATTERNS.italic, '<em>$1</em>')
		.replace(MARKDOWN_PATTERNS.strikethrough, '<s>$1</s>')
		.replace(MARKDOWN_PATTERNS.code, '<code>$1</code>');
}

// `./util` is a public entry point in package.json. transformHtml moved to its own module but
// stays exported here so consumers that import it from this subpath keep working.
// eslint-disable-next-line @atlaskit/editor/no-re-export
export { transformHtml } from './transform-html';
