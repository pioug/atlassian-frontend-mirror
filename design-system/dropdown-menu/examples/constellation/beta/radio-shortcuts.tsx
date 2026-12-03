import React, { useState } from 'react';

import { DropdownItemRadio } from '@atlaskit/dropdown-menu/dropdown-item-radio';
import { DropdownItemRadioGroup } from '@atlaskit/dropdown-menu/dropdown-item-radio-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { isAppleDevice } from '@atlaskit/ds-lib/device-check';

const options = [
	{ label: 'Board', key: 'J' },
	{ label: 'List', key: 'K' },
	{ label: 'Timeline', key: 'L' },
];

export default function RadioShortcuts(): React.JSX.Element {
	const modifier = isAppleDevice() ? '⌥' : 'Alt';
	const [view, setView] = useState('Board');
	const onKeyDown = (event: React.KeyboardEvent) => {
		if (
			event.altKey &&
			!event.ctrlKey &&
			!event.shiftKey &&
			!event.metaKey &&
			!event.getModifierState('AltGraph')
		) {
			const option = options.find(({ key }) => event.code === `Key${key}`);
			if (option) {
				event.preventDefault();
				setView(option.label);
			}
		}
	};
	return (
		<div onKeyDownCapture={onKeyDown}>
			<DropdownMenu trigger="Views" shouldRenderToParent>
				<DropdownItemRadioGroup id="shortcut-radios">
					{options.map(({ label, key }) => (
						<DropdownItemRadio
							key={label}
							id={`shortcut-${label}`}
							shortcut={[modifier, key]}
							isSelected={view === label}
							onClick={() => setView(label)}
						>
							{label}
						</DropdownItemRadio>
					))}
				</DropdownItemRadioGroup>
			</DropdownMenu>
		</div>
	);
}
