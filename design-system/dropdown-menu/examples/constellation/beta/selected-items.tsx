import React, { useState } from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';

export default function SelectedItems(): React.JSX.Element {
	const [view, setView] = useState('Board');
	return (
		<DropdownMenu trigger={`${view} view`} shouldRenderToParent>
			<DropdownItemGroup>
				{['Board', 'List', 'Timeline'].map((label) => (
					<DropdownItem key={label} isSelected={view === label} onClick={() => setView(label)}>
						{label} view
					</DropdownItem>
				))}
			</DropdownItemGroup>
		</DropdownMenu>
	);
}
