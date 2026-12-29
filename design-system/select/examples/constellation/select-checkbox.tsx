import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import { CheckboxSelect } from '@atlaskit/select/checkbox-select';

import { cities } from '../common/data';

const SelectCheckboxExample = (): React.JSX.Element => {
	const inputId = useId();

	return (
		<>
			<Label htmlFor={inputId}>What cities have you lived in?</Label>
			<CheckboxSelect
				inputId={inputId}
				testId="select"
				options={[
					...cities,
					{
						label:
							"Super long name that no one will ever read because it's way too long to be a realistic option but it will highlight the flexbox grow and shrink styles",
						value: 'test',
					},
				]}
			/>
		</>
	);
};

export default SelectCheckboxExample;
