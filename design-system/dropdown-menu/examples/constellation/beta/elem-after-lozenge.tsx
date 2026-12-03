import React from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import Lozenge from '@atlaskit/lozenge/new/lozenge';

export default function ElemAfterLozenge(): React.JSX.Element {
	return (
		<DropdownMenu trigger="Open" shouldRenderToParent>
			<DropdownItemGroup>
				<DropdownItem elemAfter={<Lozenge appearance="success">Active</Lozenge>}>
					Kelly
				</DropdownItem>
				<DropdownItem elemAfter={<Lozenge appearance="information">Invited</Lozenge>}>
					Matt
				</DropdownItem>
			</DropdownItemGroup>
		</DropdownMenu>
	);
}
