import React, { useId, useState } from 'react';

import { Text } from '@atlaskit/primitives/compiled/text';
import RadioGroup from '@atlaskit/radio/radio-group';

const options = [
	{ value: 'red', label: 'Red' },
	{ value: 'blue', label: 'Blue' },
];

export default function RadioGroupExample(): React.JSX.Element {
	const id = useId();
	const labelId = `${id}-label`;
	const [value, setValue] = useState('red');

	return (
		<>
			<Text as="p" id={labelId}>
				Choose a color
			</Text>
			<RadioGroup
				labelId={labelId}
				name={id}
				options={options}
				value={value}
				onChange={(event) => setValue(event.currentTarget.value)}
			/>
		</>
	);
}
