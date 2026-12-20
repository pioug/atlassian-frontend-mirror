import type { Schema, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import type { Context } from '../../../interfaces';
import type { ContentLink } from './link-parser';

export function mentionLinkResolver(
	link: ContentLink,
	schema: Schema,
	context: Context,
): PMNode[] | undefined {
	// [CS-1896] Empty mention nodes should fallback to plaintext
	if (link.notLinkBody.toLowerCase() === '~accountid:' || link.notLinkBody === '~') {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		return [schema.nodes.paragraph.createChecked({}, [schema.nodes.text.create({})])];
	}

	if (link.notLinkBody.startsWith('~')) {
		const mentionText = link.notLinkBody.substring(1);
		const mentionKey = mentionText.toLowerCase();
		const id =
			context.conversion &&
			context.conversion.mentionConversion &&
			context.conversion.mentionConversion[mentionKey]
				? context.conversion.mentionConversion[mentionKey]
				: mentionText;

		return [
			// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
			schema.nodes.mention.createChecked({
				id,
			}),
		];
	}
	return;
}
