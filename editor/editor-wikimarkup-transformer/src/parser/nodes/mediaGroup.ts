import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import type { Context } from '../../interfaces';

export default function getMediaGroupNodeView(
	schema: Schema,
	filename: string,
	context: Context = {},
): PMNode {
	const { media, mediaGroup } = schema.nodes;

	// try to look up media ID from conversion context
	const id = context?.conversion?.mediaConversion?.[filename]?.transform ?? filename;

	// try to look up collection from media context
	const collection =
		context.hydration && context.hydration.media && context.hydration.media.targetCollectionId;
	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	const mediaNode = media.createChecked({
		id,
		type: 'file',
		collection: collection || '',
	});

	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	return mediaGroup.createChecked({}, mediaNode);
}
