import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import TextArea from '@atlaskit/textarea/text-area';

export default (): React.JSX.Element => {
	const id = useId();

	return (
		<>
			<Label htmlFor={id}>Share your feedback</Label>
			<TextArea id={id} resize="auto" maxHeight="20vh" name="area" defaultValue="" />
		</>
	);
};
