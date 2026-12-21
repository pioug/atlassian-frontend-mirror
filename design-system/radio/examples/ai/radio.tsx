import React, { useState } from 'react';

import Radio from '@atlaskit/radio/radio';

const OPTION_VALUE = 'option1';

export default function RadioExample(): React.JSX.Element {
	const [selectedValue, setSelectedValue] = useState('');

	return (
		<>
			<Radio
				isChecked={selectedValue === OPTION_VALUE}
				label="Option 1"
				name="choices"
				onChange={(event) => setSelectedValue(event.currentTarget.value)}
				value={OPTION_VALUE}
			/>
			<div role="status">{selectedValue && `Selected value: ${selectedValue}`}</div>
		</>
	);
}
