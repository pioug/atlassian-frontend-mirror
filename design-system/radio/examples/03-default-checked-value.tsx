import React, { type SyntheticEvent } from 'react';

import RadioGroup from '@atlaskit/radio/radio-group';

const radioValues = [
	{ name: 'color-with-default', value: 'blue', label: 'Blue' },
	{ name: 'color-with-default', value: 'red', label: 'Red' },
	{ name: 'color-with-default', value: 'purple', label: 'Purple' },
];

export default function ControlledRadioGroup(): React.JSX.Element {
	return (
		<RadioGroup
			onChange={(event: SyntheticEvent<any>) => {
				console.log('onChange called with value: ', event.currentTarget.value);
			}}
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			defaultValue={radioValues[2].value}
			options={radioValues}
		/>
	);
}
