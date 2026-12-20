import type { Schema, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import type { Context, ConversionMap } from '../../interfaces';
import { isNotBlank } from '../utils/text';
import type { Token, TokenParser } from './';

/**
 * Inline Card From Text (ICFT).
 *
 * When we convert WikiMarkup to ADF we stamp all issue keys URLs with the
 * #icft= syntax to identify  which keys should be involved by brackets
 * [XX-999] from the ones which should be blue links in the ADF to WikiMarkup
 * convertion.
 */
export const INLINE_CARD_FROM_TEXT_STAMP: RegExp = /(#icft=)([A-Z][A-Z]+-[0-9]+)/u;

export interface Issue {
	key: string;
	url: string;
}

export const issueKey: TokenParser = ({ input, position, schema, context }) => {
	// This scenario happens when context is empty
	if (!context.issueKeyRegex) {
		return fallback(input, position);
	}

	const match = input.substring(position).match(context.issueKeyRegex);

	if (!match) {
		return fallback(input, position);
	}

	const issue: Issue | null = getIssue(context, match[0]);

	// This scenario happens when context doesn't has all the issues inside a markup
	if (!issue) {
		return fallback(input, position);
	}

	const charBefore = input.charAt(position - 1);
	const charAfter = input.charAt(position + issue.key.length);
	if (
		(isNotBlank(charBefore) && isNotAllowedChars(charBefore)) ||
		(isNotBlank(charAfter) && isNotAllowedChars(charAfter))
	) {
		return fallback(input, position);
	}

	return {
		type: 'pmnode',
		nodes: buildInlineCard(schema, issue),
		length: match[0].length,
	};
};

const fallback = (input: string, position: number): Token => ({
	type: 'text',
	text: input.substr(position, 1),
	length: 1,
});

export const getIssue = (context: Context, key: string): Issue | null =>
	context.conversion &&
	context.conversion.inlineCardConversion &&
	context.conversion.inlineCardConversion[key]
		? { key, url: context.conversion.inlineCardConversion[key] }
		: null;

export const buildInlineCard = (schema: Schema, issue: Issue): PMNode[] => {
	return [
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		schema.nodes.inlineCard.createChecked({
			url: withInlineCardFromTextStamp(issue),
		}),
	];
};

const withInlineCardFromTextStamp = (issue: Issue): string =>
	INLINE_CARD_FROM_TEXT_STAMP.test(issue.url) ? issue.url : `${issue.url}#icft=${issue.key}`;

const ALLOWED_CHARS_REGEX = /\s|\(|\)|!|\.|,|\/|:/u;
const isNotAllowedChars = (char: string): boolean => !ALLOWED_CHARS_REGEX.test(char);

export const buildIssueKeyRegex = (inlineCardConversion?: ConversionMap): RegExp | undefined => {
	if (!inlineCardConversion) {
		return undefined;
	}

	const pattern: string = Object.keys(inlineCardConversion).join('|');

	if (!pattern) {
		return undefined;
	}
	// Ignored via go/ees005
	// eslint-disable-next-line require-unicode-regexp -- the pattern is built from caller-supplied keys, and the u flag rejects syntax that legacy mode accepts
	return new RegExp(`^(${pattern})`);
};
