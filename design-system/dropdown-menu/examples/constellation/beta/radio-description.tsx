import React, { useState } from 'react';

import { DropdownItemRadio } from '@atlaskit/dropdown-menu/dropdown-item-radio';
import { DropdownItemRadioGroup } from '@atlaskit/dropdown-menu/dropdown-item-radio-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';

export default function RadioDescription(): React.JSX.Element {
	const [view, setView] = useState('Board');
	return (
		<DropdownMenu trigger="Views" shouldRenderToParent>
			<DropdownItemRadioGroup id="description-radios">
				<DropdownItemRadio
					id="description-board"
					isSelected={view === 'Board'}
					onClick={() => setView('Board')}
					description="Organize work by status"
				>
					Board
				</DropdownItemRadio>
				<DropdownItemRadio
					id="description-list"
					isSelected={view === 'List'}
					onClick={() => setView('List')}
				>
					List
				</DropdownItemRadio>
				<DropdownItemRadio
					id="description-timeline"
					isSelected={view === 'Timeline'}
					onClick={() => setView('Timeline')}
				>
					Timeline
				</DropdownItemRadio>
			</DropdownItemRadioGroup>
		</DropdownMenu>
	);
}
