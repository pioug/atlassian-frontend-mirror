import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import { RadioSelect } from '@atlaskit/select/radio-select';

import { cities } from '../common/data';

const SelectRadioExample = (): React.JSX.Element => {
	const inputId = useId();

	return (
		<>
			<Label htmlFor={inputId}>What city do you live in?</Label>
			<RadioSelect
				inputId={inputId}
				testId="react-select"
				options={[
					...cities,
					{
						label: "Super long name that no one will ever read because it's way too long",
						value: 'test',
					},
				]}
			/>
		</>
	);
};

export default SelectRadioExample;
