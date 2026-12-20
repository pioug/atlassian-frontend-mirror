import { isSafeUrl } from '@atlaskit/adf-schema/is-safe-url';
import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import type { Context } from '../../../interfaces';
import { parseString } from '../../text';
import { hasAnyOfMarks } from '../../utils/text';
import { TokenType } from '../index';
import type { ContentLink } from './link-parser';

const MAILTO_PREFIX_REGEX = /^mailto:/u;

export function urlLinkResolver(
	link: ContentLink,
	schema: Schema,
	context: Context,
): PMNode[] | undefined {
	const output: PMNode[] = [];

	const url = link.notLinkBody;
	const textRepresentation = link.linkBody || link.notLinkBody;

	if (!isSafeUrl(url)) {
		return;
	}

	const ignoreTokenTypes = [
		TokenType.DOUBLE_DASH_SYMBOL,
		TokenType.TRIPLE_DASH_SYMBOL,
		TokenType.QUADRUPLE_DASH_SYMBOL,
		TokenType.LINK_TEXT,
		TokenType.ISSUE_KEY,
	];

	const rawContent = parseString({
		ignoreTokenTypes,
		schema,
		context,
		input: textRepresentation.replace(MAILTO_PREFIX_REGEX, ''),
	});

	const decoratedContent = rawContent.map((n) => {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const mark = schema.marks.link.create({
			href: url,
		});

		// We don't want to mix `code` mark with others
		if (n.type.name === 'text' && !hasAnyOfMarks(n, ['link', 'code'])) {
			return n.mark([...n.marks, mark]);
		}
		return n;
	});

	output.push(...decoratedContent);
	if (!hasTextNode(rawContent)) {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const mark = schema.marks.link.create({
			href: url,
		});

		const linkTextNode = schema.text(textRepresentation, [mark]);
		output.push(linkTextNode);
	}

	return output;
}

function hasTextNode(nodes: PMNode[]) {
	return nodes.find((n) => {
		return n.type.name === 'text';
	});
}
