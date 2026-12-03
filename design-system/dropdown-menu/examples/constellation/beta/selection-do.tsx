import React from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';

export default function SelectionDo(): React.JSX.Element {
	return (
		<div role="menu" aria-label="Built-in selection checkmark">
			<DropdownItemGroup>
				<DropdownItem isSelected>Board view</DropdownItem>
			</DropdownItemGroup>
		</div>
	);
}
