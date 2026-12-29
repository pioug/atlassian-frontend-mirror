import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import Textfield from '@atlaskit/textfield/text-field';

export default function TextFieldBasicExample(): React.JSX.Element {
	const id = useId();

	return (
		<>
			<Label htmlFor={id}>Field label</Label>
			<Textfield name="basic" id={id} />
		</>
	);
}
