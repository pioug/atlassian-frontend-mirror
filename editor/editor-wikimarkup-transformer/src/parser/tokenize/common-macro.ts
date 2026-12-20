import type { Schema } from '@atlaskit/editor-prosemirror/model';

import type { Context } from '../../interfaces';
import type { Token } from './';

// Ignored via go/ees007
// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
// TODO: Create a type for rawContentProcessor which will be shared among parsers
export interface MacroOption {
	// This function will be called with the rawAttrs and rawContent
	context: Context;
	// The macro keyword
	keyword: string;
	// If the macro needs a paired closing part
	paired: boolean;
	rawContentProcessor: (
		rawAttrs: string,
		rawContent: string,
		length: number,
		schema: Schema,
		context: Context,
	) => Token;
}

export function commonMacro(input: string, schema: Schema, opt: MacroOption): Token {
	/**
	 * Forging the opening regex, the result would look something like
	 * /^\{(quote)(?::([^{\n}]*))?\}/iu
	 *
	 * The i and u flags together also let "k" and "s" match U+212A and U+017F. No macro keyword
	 * contains either letter, so the keyword still only matches ASCII.
	 */
	const opening = new RegExp(`^\\{(${opt.keyword})(?::([^{\\n}]*))?\\}`, 'iu');
	const matchOpening = input.match(opening);

	if (!matchOpening) {
		return fallback(input);
	}

	const [, name, rawAttrs] = matchOpening;
	const openingLength = matchOpening[0].length;

	if (!opt.paired) {
		/**
		 * Some macros do not have a closing symbol, for example
		 * {anchor:here} {loremipsum}
		 */
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		return opt.rawContentProcessor(rawAttrs, '', openingLength, schema, opt.context);
	}

	/**
	 * Forging the closing regex, the result would look something like
	 * /\{quote\}/
	 */
	const closing = new RegExp(`\\{${name}\\}`, 'u');
	const matchClosing = closing.exec(input.substring(openingLength));

	let rawContent = '';
	if (matchClosing) {
		rawContent = input.substring(openingLength, openingLength + matchClosing.index);
	}

	const length = matchClosing
		? openingLength + matchClosing.index + matchClosing[0].length
		: openingLength;

	// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
	return opt.rawContentProcessor(rawAttrs, rawContent, length, schema, opt.context);
}

function fallback(input: string): Token {
	return {
		type: 'text',
		text: input.substr(0, 1),
		length: 1,
	};
}
