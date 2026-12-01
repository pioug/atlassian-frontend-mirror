import React from 'react';
import type { ReactNode } from 'react';

import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { fg } from '@atlaskit/platform-feature-flags/fg';

type ToolbarDropdownItemSectionProps = {
	children?: ReactNode;
	hasSeparator?: boolean;
	testId?: string;
	title?: string;
};

export const ToolbarDropdownItemSection = ({
	children,
	hasSeparator,
	title,
	testId,
}: ToolbarDropdownItemSectionProps): React.JSX.Element => {
	return (
		<DropdownItemGroup
			hasSeparator={hasSeparator}
			title={title}
			data-toolbar-component={fg('platform-dst-new-menu') ? undefined : 'menu-section'}
			testId={testId}
		>
			{children}
		</DropdownItemGroup>
	);
};
