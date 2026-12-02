import { useIntl } from 'react-intl';

import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';

import { getPluginState } from '../../../pm-plugins/plugin-factory';
import { getTableOptions } from '../../toolbar';
import type { TableToolbarParams } from '../types';
import { isNestedTable, useTableToolbarState } from '../utils';

export const useTableOptions = ({
	api,
	isTableFixedColumnWidthsOptionEnabled,
	options,
}: TableToolbarParams): ReturnType<typeof getTableOptions> => {
	const { editorView } = useEditorToolbar();
	const intl = useIntl();
	const { tablePos, displayMode } = useTableToolbarState(api);
	if (!editorView) {
		return [];
	}
	const pluginState = getPluginState(editorView.state);
	const isFixedColumnWidthsOptionShown =
		!!options?.isTableScalingEnabled &&
		isTableFixedColumnWidthsOptionEnabled &&
		!isNestedTable(editorView, tablePos);
	return getTableOptions(
		pluginState.pluginConfig,
		pluginState,
		intl,
		api?.analytics?.actions,
		isFixedColumnWidthsOptionShown,
		displayMode === 'fixed',
	);
};
