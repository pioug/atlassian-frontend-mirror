import React from 'react';

import Avatar from '@atlaskit/avatar/avatar';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';

export default function AlignmentDont(): React.JSX.Element {
	return (
		<div role="menu" aria-label="Mixed sizes of leading elements">
			<DropdownItemGroup>
				<DropdownItem elemBefore={<Avatar size="xxsmall" />}>Kelly</DropdownItem>
				<DropdownItem elemBefore={<Avatar size="small" />}>Matt</DropdownItem>
				<DropdownItem elemBefore={<Avatar size="medium" />}>Alex</DropdownItem>
			</DropdownItemGroup>
		</div>
	);
}
