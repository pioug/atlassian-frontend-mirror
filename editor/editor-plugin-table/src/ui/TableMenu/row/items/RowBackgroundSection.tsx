import React from 'react';

import { ToolbarDropdownItemSection } from '@atlaskit/editor-toolbar/toolbar-dropdown-item-section';

import { useTableMenuContext } from '../../shared/TableMenuContext';

/**
 * Background color is the only item in this section, so the whole section is
 * hidden with it to avoid an empty group with a stray separator.
 */
export const RowBackgroundSection = ({
	children,
}: {
	children?: React.ReactNode;
}): React.JSX.Element | null => {
	const tableMenuContext = useTableMenuContext();

	if (tableMenuContext?.hideBackgroundColor) {
		return null;
	}

	return <ToolbarDropdownItemSection hasSeparator>{children}</ToolbarDropdownItemSection>;
};
