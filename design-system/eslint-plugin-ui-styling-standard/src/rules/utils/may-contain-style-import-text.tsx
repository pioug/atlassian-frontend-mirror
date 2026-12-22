import { mayContainEscapedImportSource } from './may-contain-escaped-import-source';

let cachedText: string | undefined;
let cachedResult = false;

/**
 * Sound pure-text check for whether a file could contain a top-level style function import
 * (`css`, `cssMap`, `keyframes`, `styled`, `xcss`, or default styled import), without touching
 * `sourceCode.ast` or `sourceCode.scopeManager`.
 */
export function mayContainStyleImportText(text: string | undefined): boolean {
	if (typeof text !== 'string') {
		return true;
	}

	if (text === cachedText) {
		return cachedResult;
	}

	const result =
		text.includes('import') &&
		(text.includes('css') ||
			text.includes('styled') ||
			text.includes('keyframes') ||
			text.includes('\\u') ||
			mayContainEscapedImportSource(text));

	cachedText = text;
	cachedResult = result;
	return result;
}
