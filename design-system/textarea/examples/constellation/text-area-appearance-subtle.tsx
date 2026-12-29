import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import TextArea from '@atlaskit/textarea/text-area';

export default function TextAreaAppearanceSubtle(): React.JSX.Element {
	const id = useId();

	return (
		<>
			<Label htmlFor={id}>Subtle appearance</Label>
			<TextArea appearance="subtle" id={id} name="appearance-subtle" />
		</>
	);
}
