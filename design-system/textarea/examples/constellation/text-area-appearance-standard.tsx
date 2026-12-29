import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import TextArea from '@atlaskit/textarea/text-area';

export default function TextAreaAppearanceStandard(): React.JSX.Element {
	const id = useId();

	return (
		<>
			<Label htmlFor={id}>Standard appearance</Label>
			<TextArea appearance="standard" id={id} name="standard-appearance" />
		</>
	);
}
