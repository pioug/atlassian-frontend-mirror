import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import Select from '@atlaskit/select/default';

export default function SelectAppearanceDefault(): React.JSX.Element {
	const inputId = useId();
	return (
		<>
			<Label htmlFor={inputId}>Favorite fruit</Label>
			<Select
				inputId={inputId}
				appearance="default"
				options={[
					{ label: 'Apple', value: 'a' },
					{ label: 'Banana', value: 'b' },
				]}
			/>
		</>
	);
}
