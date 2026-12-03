import React from 'react';

import Avatar from '@atlaskit/avatar/avatar';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';

export default function AlignmentDo(): React.JSX.Element {
	return (
		<div role="menu" aria-label="Consistently sized leading elements">
			<DropdownItemGroup>
				<DropdownItem elemBefore={<Avatar size="small" />}>Kelly</DropdownItem>
				<DropdownItem elemBefore={<Avatar size="small" />}>Matt</DropdownItem>
				<DropdownItem elemBefore={<Avatar size="small" />}>Alex</DropdownItem>
			</DropdownItemGroup>
		</div>
	);
}
