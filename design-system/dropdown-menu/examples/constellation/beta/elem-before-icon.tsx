import React from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import EditIcon from '@atlaskit/icon/core/edit';
import LinkIcon from '@atlaskit/icon/core/link';

export default function ElemBeforeIcon(): React.JSX.Element {
	return (
		<DropdownMenu trigger="Open" shouldRenderToParent>
			<DropdownItemGroup>
				<DropdownItem elemBefore={<EditIcon label="" />}>Edit</DropdownItem>
				<DropdownItem elemBefore={<LinkIcon label="" />}>Copy link</DropdownItem>
			</DropdownItemGroup>
		</DropdownMenu>
	);
}
