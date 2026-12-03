import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { Text } from '@atlaskit/primitives/compiled/text';

export default function DangerAppearance(): React.JSX.Element {
	const [deleted, setDeleted] = useState(false);
	return (
		<>
			<DropdownMenu trigger="Page actions" shouldRenderToParent>
				<DropdownItemGroup>
					<DropdownItem onClick={() => setDeleted(false)}>Keep page</DropdownItem>
					<DropdownItem appearance="danger" onClick={() => setDeleted(true)}>
						Delete page
					</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>
			<Text as="p" role="status">
				{deleted ? 'Example page deleted' : ''}
			</Text>
			{deleted && <Button onClick={() => setDeleted(false)}>Reset example</Button>}
		</>
	);
}
