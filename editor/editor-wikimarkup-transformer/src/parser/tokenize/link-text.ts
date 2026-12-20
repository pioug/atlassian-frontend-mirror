import { isSafeUrl } from '@atlaskit/adf-schema/is-safe-url';

import { decode } from '../utils/url';
import type { Token, TokenParser } from './';

// the regex should exclude the period and exclamation mark as the last character
export const LINK_TEXT_REGEXP: RegExp =
	// Ignored via go/ees005
	// eslint-disable-next-line require-unicode-regexp -- with the u flag, /i would also match U+017F and U+212A for "s", "k" and \w
	/^((?:(?:https?|ftps?):\/\/)|irc:\/\/|mailto:)([\w?!~^\/\\#$%&'()*+,\-.\/:;<=@]*[\w~^\/\\#$%&'()*+,\-\/:;<=@])/i;

export const linkText: TokenParser = ({ input, position, schema }) => {
	const matches = input.substring(position).match(LINK_TEXT_REGEXP);
	if (!matches) {
		return fallback(input, position);
	}

	const match = trimBadEndChar(matches);

	// Remove mailto:
	const textRepresentation = match[1] === 'mailto:' ? match[2] : match[0];
	// parse and correctly encode any illegal characters, and
	// so no longer need to be encoded when used below
	// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
	const url = decode(unescape(match[0]));

	if (!isSafeUrl(url)) {
		return fallback(input, position);
	}

	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	const mark = schema.marks.link.create({
		href: url,
	});
	// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
	const textNode = schema.text(textRepresentation, [mark]);

	return {
		type: 'pmnode',
		nodes: [textNode],
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		length: match[0].length,
	};
};

function unescape(url: string) {
	let result = '';
	for (let i = 0; i < url.length; i++) {
		const char = url[i];
		if (char !== '\\') {
			result += char;
			continue;
		}
		const nextChar = url[i + 1];
		if (nextChar) {
			result += nextChar;
			i++;
		}
	}
	return result;
}

function fallback(input: string, position: number): Token {
	return {
		type: 'text',
		text: input.substr(position, 1),
		length: 1,
	};
}

const BAD_END_CHARS_REGEX = /[.,>)\];}"'!]*$/u;

// removes bad characters from the end of regex match
function trimBadEndChar(input: string[]): string[] {
	return [
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		input[0].replace(BAD_END_CHARS_REGEX, ''),
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		input[1],
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		input[2].replace(BAD_END_CHARS_REGEX, ''),
	];
}
