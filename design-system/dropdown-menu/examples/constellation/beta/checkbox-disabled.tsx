import React from 'react';

import { DropdownItemCheckbox } from '@atlaskit/dropdown-menu/dropdown-item-checkbox';
import { DropdownItemCheckboxGroup } from '@atlaskit/dropdown-menu/dropdown-item-checkbox-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';

export default function CheckboxDisabled(): React.JSX.Element {
	return (
		<DropdownMenu trigger="Card options" shouldRenderToParent>
			<DropdownItemCheckboxGroup id="disabled-checkboxes">
				<DropdownItemCheckbox id="disabled-labels" isDisabled>
					Labels
				</DropdownItemCheckbox>
				<DropdownItemCheckbox id="disabled-selected-assignees" defaultSelected isDisabled>
					Assignees
				</DropdownItemCheckbox>
				<DropdownItemCheckbox id="enabled-due-dates">Due dates</DropdownItemCheckbox>
			</DropdownItemCheckboxGroup>
		</DropdownMenu>
	);
}
