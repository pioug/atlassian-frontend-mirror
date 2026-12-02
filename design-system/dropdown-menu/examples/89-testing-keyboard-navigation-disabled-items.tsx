import React from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';

export default (): React.JSX.Element => {
	return (
		<DropdownMenu trigger="Actions" testId="dropdown" shouldRenderToParent>
			<DropdownItemGroup>
				<DropdownItem isDisabled>Disabled Start</DropdownItem>
				<DropdownItem>Move</DropdownItem>
				<DropdownItem>Clone</DropdownItem>
				<DropdownItem isDisabled>Disabled End</DropdownItem>
			</DropdownItemGroup>
		</DropdownMenu>
	);
};
