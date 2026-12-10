import type { Command } from '@atlaskit/editor-common/types/command';
import type { TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';

import type { TypeAheadResolvedSection } from '../../types';
import { ACTIONS } from '../actions';
import { pluginKey as typeAheadPluginKey } from '../key';

/**
 * How the highlighted item changes when the list updates. Only the mention picker experiment
 * passes it; without it, the reducer keeps the numeric index, clamped to the new list.
 * - `reset`: the list is for a new query, so highlight the top item.
 * - `keepItem`: the list is for the same query, so keep the highlighted item if it is still there.
 */
export type ListSelectionUpdate = 'reset' | 'keepItem';

export const updateListItem = (
	items: Array<TypeAheadItem>,
	sections: Array<TypeAheadResolvedSection> = [],
	selectionUpdate?: ListSelectionUpdate,
): Command => {
	return (state, dispatch) => {
		const tr = state.tr;

		tr.setMeta(typeAheadPluginKey, {
			action: ACTIONS.UPDATE_LIST_ITEMS,
			params: {
				items,
				sections,
				...(selectionUpdate && { selectionUpdate }),
			},
		});

		if (dispatch) {
			dispatch(tr);
		}

		return true;
	};
};
