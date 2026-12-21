import React from 'react';

import { ToolbarDropdownItemSection } from '@atlaskit/editor-toolbar/toolbar-dropdown-item-section';

import { useTableMenuContext } from '../../shared/TableMenuContext';
import type { TableMenuComponentsParams } from '../../shared/types';
import { useIsHeaderColumnToggleVisible } from './HeaderColumnToggleItem';

/**
 * Sort section sits below the toggle and background sections. Its separator
 * drops when both are hidden, so the menu never opens with a rule.
 */
export const ColumnSortSection = ({
	api,
	children,
}: TableMenuComponentsParams & {
	children?: React.ReactNode;
}): React.JSX.Element => {
	const tableMenuContext = useTableMenuContext();
	const isToggleSectionVisible = useIsHeaderColumnToggleVisible(api);

	return (
		<ToolbarDropdownItemSection
			hasSeparator={isToggleSectionVisible || !tableMenuContext?.hideBackgroundColor}
		>
			{children}
		</ToolbarDropdownItemSection>
	);
};
