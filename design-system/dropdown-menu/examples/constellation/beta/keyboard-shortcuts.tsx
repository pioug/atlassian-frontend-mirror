import React from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { isAppleDevice } from '@atlaskit/ds-lib/device-check';

export default function KeyboardShortcuts(): React.JSX.Element {
	const modifier = isAppleDevice() ? '⌥' : 'Alt';
	return (
		<DropdownMenu trigger="Page actions" shouldRenderToParent>
			<DropdownItemGroup>
				{[
					{ action: 'Edit', key: 'J' },
					{ action: 'Move', key: 'K' },
					{ action: 'Clone', key: 'L' },
				].map(({ action, key }) => (
					<DropdownItem key={action} shortcut={[modifier, key]}>
						{action}
					</DropdownItem>
				))}
			</DropdownItemGroup>
		</DropdownMenu>
	);
}
