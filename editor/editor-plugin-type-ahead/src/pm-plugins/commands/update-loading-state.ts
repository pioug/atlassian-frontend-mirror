import type { Command } from '@atlaskit/editor-common/types/command';

import { ACTIONS } from '../actions';
import { pluginKey as typeAheadPluginKey } from '../key';

export const updateLoadingState = (isLoading: boolean): Command => {
	return (state, dispatch) => {
		if (Boolean(typeAheadPluginKey.getState(state)?.isLoading) === isLoading) {
			return false;
		}

		const tr = state.tr;
		tr.setMeta(typeAheadPluginKey, {
			action: ACTIONS.UPDATE_LOADING_STATE,
			params: { isLoading },
		});

		if (dispatch) {
			dispatch(tr);
		}

		return true;
	};
};
