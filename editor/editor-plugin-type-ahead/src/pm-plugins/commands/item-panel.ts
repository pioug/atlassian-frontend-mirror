import type { TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import { ACTIONS } from '../actions';
import { pluginKey } from '../key';

export const canOpenItemPanel = (item: TypeAheadItem | undefined, query?: string): boolean =>
	!!item?.panel &&
	(query === undefined || query === item.panel.query) &&
	(item.panel.isAvailable?.() ?? true);

export const setItemPanel = (view: EditorView, item?: TypeAheadItem, query?: string): void => {
	view.dispatch(
		view.state.tr.setMeta(pluginKey, {
			action: ACTIONS.SET_ACTIVE_PANEL,
			params: { item: item && { ...item }, query: item?.panel?.draft ?? query },
		}),
	);
};
