import React from 'react';

import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { ToolbarDropdownItem } from '@atlaskit/editor-toolbar/toolbar-dropdown-item';

import type { ParamsProps } from '../types';
import { runCommand } from '../utils';
import { useTableOptions } from './useTableOptions';

export const TableOptionItem = ({
	id,
	params,
}: ParamsProps & { id: string }): React.JSX.Element | null => {
	const { editorView } = useEditorToolbar();
	// useTableOptions subscribes to the table state, so the checked state follows each toggle.
	const option = useTableOptions(params).find((tableOption) => tableOption.id === id);
	if (!option || option.hidden) {
		return null;
	}
	return (
		<ToolbarDropdownItem
			role="menuitemcheckbox"
			isSelected={option.selected}
			isDisabled={option.disabled}
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- only mounted while the menu is open
			onClick={() => runCommand(editorView, option.onClick)}
		>
			{option.title}
		</ToolbarDropdownItem>
	);
};
