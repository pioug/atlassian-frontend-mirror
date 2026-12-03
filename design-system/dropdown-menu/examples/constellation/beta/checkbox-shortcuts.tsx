import React, { useState } from 'react';

import { DropdownItemCheckbox } from '@atlaskit/dropdown-menu/dropdown-item-checkbox';
import { DropdownItemCheckboxGroup } from '@atlaskit/dropdown-menu/dropdown-item-checkbox-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { isAppleDevice } from '@atlaskit/ds-lib/device-check';

const options = [
	{ id: 'shortcut-labels', label: 'Labels', key: 'J' },
	{ id: 'shortcut-assignees', label: 'Assignees', key: 'K' },
	{ id: 'shortcut-due-dates', label: 'Due dates', key: 'L' },
] as const;

export default function CheckboxShortcuts(): React.JSX.Element {
	const modifier = isAppleDevice() ? '⌥' : 'Alt';
	const [selected, setSelected] = useState({ Labels: false, Assignees: false, 'Due dates': false });
	const toggle = (label: keyof typeof selected) =>
		setSelected((value) => ({ ...value, [label]: !value[label] }));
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
				toggle(option.label);
			}
		}
	};
	return (
		<div onKeyDownCapture={onKeyDown}>
			<DropdownMenu trigger="Card options" shouldRenderToParent>
				<DropdownItemCheckboxGroup id="shortcut-checkboxes">
					{options.map(({ id, label, key }) => (
						<DropdownItemCheckbox
							key={id}
							id={id}
							shortcut={[modifier, key]}
							isSelected={selected[label]}
							onClick={() => toggle(label)}
						>
							{label}
						</DropdownItemCheckbox>
					))}
				</DropdownItemCheckboxGroup>
			</DropdownMenu>
		</div>
	);
}
