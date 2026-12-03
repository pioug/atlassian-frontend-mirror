import React from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import CheckMarkIcon from '@atlaskit/icon/core/check-mark';

export default function SelectionDont(): React.JSX.Element {
	return (
		<div role="menu" aria-label="Avoid duplicate selection checkmarks">
			<DropdownItemGroup>
				<DropdownItem isSelected elemAfter={<CheckMarkIcon label="" />}>
					Board view
				</DropdownItem>
			</DropdownItemGroup>
		</div>
	);
}
