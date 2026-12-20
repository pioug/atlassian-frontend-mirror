import type { Schema, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import type { Context } from '../../../interfaces';
import { buildInlineCard, getIssue } from '../issue-key';
import type { Issue } from '../issue-key';
import type { ContentLink } from './link-parser';

export function issueLinkResolver(
	link: ContentLink,
	schema: Schema,
	context: Context,
): PMNode[] | undefined {
	const { originalLinkText, linkTitle, notLinkBody } = link;
	if (
		linkTitle === 'smart-card' ||
		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// TODO: Depricated should be removed in the next major release
		linkTitle === 'block-link'
	) {
		return [
			// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
			schema.nodes.blockCard.createChecked({
				url: notLinkBody,
			}),
		];
	}
	if (linkTitle === 'smart-link') {
		return [
			// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
			schema.nodes.inlineCard.createChecked({
				url: notLinkBody,
			}),
		];
	}
	if (linkTitle === 'smart-embed') {
		return [
			// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
			schema.nodes.embedCard.createChecked({
				url: notLinkBody,
			}),
		];
	}
	const issue: Issue | null = getIssue(context, originalLinkText);

	if (issue) {
		return buildInlineCard(schema, issue);
	}

	return undefined;
}
