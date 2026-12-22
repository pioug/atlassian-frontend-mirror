// Matches `from` or `import` followed by a comment or a string literal containing a backslash
// escape, so escaped module specifiers (e.g. `import '@emotion/\x72eact'`) still fall back to AST.
const ESCAPED_IMPORT_SOURCE_REGEX = /\b(?:from|import)\s*(?:\/[/*]|'[^'\n]*\\|"[^"\n]*\\)/;

/**
 * Sound pure-text check for whether a file could contain a module specifier written with string
 * escape sequences (e.g. `from '@emotion/\x72eact'`).
 */
export function mayContainEscapedImportSource(text: string): boolean {
	return text.includes('\\') && ESCAPED_IMPORT_SOURCE_REGEX.test(text);
}
