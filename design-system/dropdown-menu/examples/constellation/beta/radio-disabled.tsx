import React, { useState } from 'react';

import { DropdownItemRadio } from '@atlaskit/dropdown-menu/dropdown-item-radio';
import { DropdownItemRadioGroup } from '@atlaskit/dropdown-menu/dropdown-item-radio-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';

export default function RadioDisabled(): React.JSX.Element {
	const [view, setView] = useState('List');
	return (
		<DropdownMenu trigger="Views" shouldRenderToParent>
			<DropdownItemRadioGroup id="disabled-radios">
				<DropdownItemRadio id="disabled-board" isDisabled>
					Board
				</DropdownItemRadio>
				<DropdownItemRadio
					id="enabled-list"
					isSelected={view === 'List'}
					onClick={() => setView('List')}
				>
					List
				</DropdownItemRadio>
				<DropdownItemRadio
					id="enabled-timeline"
					isSelected={view === 'Timeline'}
					onClick={() => setView('Timeline')}
				>
					Timeline
				</DropdownItemRadio>
			</DropdownItemRadioGroup>
		</DropdownMenu>
	);
}
