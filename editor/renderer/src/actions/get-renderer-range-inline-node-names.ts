import { getRangeInlineNodeNames } from '@atlaskit/editor-common/utils/annotation';

import type RendererActions from './index';

export function getRendererRangeInlineNodeNames({
	actions,
	pos,
}: {
	actions: RendererActions;
	/**
	 * documentPosition is calculated by `actions.getPositionFromRange`
	 * where `false` means that the selection is not able to be calculated.
	 */
	pos?: { from: number; to: number } | false;
}): string[] | undefined {
	const { doc } = actions;
	if (!pos || !doc) {
		return undefined;
	}

	return getRangeInlineNodeNames({ doc, pos });
}
