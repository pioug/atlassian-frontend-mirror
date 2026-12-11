/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ChangeEvent, useState } from 'react';

import { Checkbox } from '@atlaskit/checkbox/checkbox';
import { cssMap, jsx } from '@atlaskit/css';
import { Fieldset } from '@atlaskit/form/fieldset';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

type Checkboxes = Record<string, boolean>;

const styles = cssMap({
	childCheckboxes: {
		paddingInlineStart: token('space.300'),
	},
});

const parentCheckbox = { id: 'ALL_PROJECTS', label: 'All projects' };

const childrenCheckboxes = [
	{ id: 'DESIGN_SYSTEM', label: 'Design System' },
	{ id: 'JIRA_SOFTWARE', label: 'Jira Software' },
	{ id: 'CONFLUENCE', label: 'Confluence' },
];

const getInitialCheckedItems = (): Checkboxes => {
	const initialChildCheckboxes: Checkboxes = {};
	childrenCheckboxes.forEach((child) => {
		initialChildCheckboxes[child.id] = child.id === 'JIRA_SOFTWARE';
	});
	return initialChildCheckboxes;
};

const IndeterminateCheckbox = (): JSX.Element => {
	const [childCheckboxes, setChildCheckboxes] = useState(getInitialCheckedItems());

	const getAllChildren = () => Object.keys(childCheckboxes);

	const getCheckedChildrenCount = () => getAllChildren().filter(isChildChecked).length;

	const isParentChecked = () => getCheckedChildrenCount() > 0;
	const isChildChecked = (childCheckboxId: string) => childCheckboxes[childCheckboxId];

	const isIndeterminate = () => {
		const checkedChildrenCount = getCheckedChildrenCount();
		const notAllChildrenAreChecked = checkedChildrenCount < getAllChildren().length;
		const atLeastOneChildIsChecked = checkedChildrenCount > 0;

		return atLeastOneChildIsChecked && notAllChildrenAreChecked;
	};

	const handleParentCheckboxChange = (_event: ChangeEvent<HTMLInputElement>) => {
		const newCheckedState: boolean = !isParentChecked();
		const newChildCheckboxesState: Checkboxes = {};
		getAllChildren().forEach((childCheckboxId) => {
			newChildCheckboxesState[childCheckboxId] = newCheckedState;
		});
		setChildCheckboxes(newChildCheckboxesState);
	};

	const handleChildCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
		const { value } = event.target;
		const newCheckboxState = !isChildChecked(value);
		setChildCheckboxes({
			...childCheckboxes,
			[value]: newCheckboxState,
		});
	};

	return (
		<div>
			<Fieldset legend="An indeterminate checkbox can be used to show partially checked states. The parent checkbox below will be indeterminate until all its' children are checked.">
				<Checkbox
					isChecked={isParentChecked()}
					isIndeterminate={isIndeterminate()}
					onChange={handleParentCheckboxChange}
					label={parentCheckbox.label}
					value={parentCheckbox.id}
					testId="parent"
				/>
				<Box xcss={styles.childCheckboxes}>
					{childrenCheckboxes.map((childCheckbox, i) => (
						<Checkbox
							isChecked={isChildChecked(childCheckbox.id)}
							onChange={handleChildCheckboxChange}
							label={childCheckbox.label}
							value={childCheckbox.id}
							key={childCheckbox.id}
							testId={`child-${i + 1}`}
						/>
					))}
				</Box>
			</Fieldset>
		</div>
	);
};

export default IndeterminateCheckbox;
