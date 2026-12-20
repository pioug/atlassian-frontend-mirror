import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { findParentNodeOfTypeClosestToPos } from '@atlaskit/editor-prosemirror/utils';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import type { SyncedBlockPlugin } from '../../syncedBlockPluginType';

/**
 *
 * @returns true if should ignore event happens within bodiedSyncBlock node when offline
 */
export const shouldIgnoreDomEvent = (
	view: EditorView,
	event: MouseEvent | PointerEvent,
	api: ExtractInjectionAPI<SyncedBlockPlugin> | undefined,
): boolean | undefined => {
	if (api?.connectivity?.sharedState.currentState()?.mode !== 'offline') {
		return;
	}
	const { bodiedSyncBlock } = view.state.schema.nodes;

	const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
	if (pos === undefined) {
		return;
	}
	const $pos = view.state.doc.resolve(pos);
	// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
	const maybeNode = findParentNodeOfTypeClosestToPos($pos, bodiedSyncBlock);

	if (maybeNode) {
		return true;
	}
};
