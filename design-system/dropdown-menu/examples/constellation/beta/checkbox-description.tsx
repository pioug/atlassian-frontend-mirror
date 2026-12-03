import React from 'react';

import { DropdownItemCheckbox } from '@atlaskit/dropdown-menu/dropdown-item-checkbox';
import { DropdownItemCheckboxGroup } from '@atlaskit/dropdown-menu/dropdown-item-checkbox-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';

export default function CheckboxDescription(): React.JSX.Element {
	return (
		<DropdownMenu trigger="Card options" shouldRenderToParent>
			<DropdownItemCheckboxGroup id="description-checkboxes">
				<DropdownItemCheckbox id="show-labels" description="Show labels on cards">
					Labels
				</DropdownItemCheckbox>
				<DropdownItemCheckbox id="show-assignees">Assignees</DropdownItemCheckbox>
				<DropdownItemCheckbox id="show-due-dates">Due dates</DropdownItemCheckbox>
			</DropdownItemCheckboxGroup>
		</DropdownMenu>
	);
}
