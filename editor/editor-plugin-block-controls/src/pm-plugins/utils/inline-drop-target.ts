import { isEmptyParagraph } from '@atlaskit/editor-common/utils';
import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { ActiveNode } from '../../blockControlsPluginType';
import { isWrappedMedia } from './check-media-layout';
import { getMaxLayoutColumn } from './consts';

const syncedBlockTypes = ['syncBlock', 'bodiedSyncBlock'];

const isLayoutSupported = (schema?: Schema): boolean =>
	!!schema?.nodes.layoutSection && !!schema?.nodes.layoutColumn;

export const shouldAllowInlineDropTarget = (
	isNested: boolean,
	node?: PMNode,
	/**
	 * Is the active node in the same layout as the target node
	 */
	isSameLayout: boolean = false,
	activeNode?: ActiveNode,
	parentNode?: PMNode,
	allowAdvancedLayouts: boolean = true,
): boolean => {
	// Inline drop targets create layouts, so hide them when the schema has no layout nodes
	if (
		isExperimentEnabled('platform_editor_block_controls_layout_schema_check') &&
		!isLayoutSupported((node ?? parentNode)?.type.schema)
	) {
		return false;
	}

	const isInsideBodiedSyncBlock = parentNode?.type.name === 'bodiedSyncBlock';

	// Inline drop targets are an advanced layouts feature
	if (!allowAdvancedLayouts) {
		return false;
	}

	if (isNested) {
		// If nested inside bodiedSyncBlock, enable inline drop target so user can drop to create a layout inside it
		if (isInsideBodiedSyncBlock) {
			return true;
		}
		return false;
	}

	if (isWrappedMedia(node)) {
		return false;
	}
	if (activeNode?.nodeType === 'layoutSection') {
		return false;
	}

	if (
		syncedBlockTypes.includes(activeNode?.nodeType || '') ||
		syncedBlockTypes.includes(node?.type.name || '')
	) {
		return false;
	}

	if (node?.type.name === 'layoutSection') {
		return node.childCount < getMaxLayoutColumn(allowAdvancedLayouts) || isSameLayout;
	}
	return !isEmptyParagraph(node);
};
