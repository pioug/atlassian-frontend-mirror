import React, { useId } from 'react';

import Textarea from '@atlaskit/textarea/text-area';

const Examples = (): React.JSX.Element => {
	const id = useId();

	return (
		<>
			<label htmlFor={`${id}-text`}>Text</label>
			<Textarea id={`${id}-text`} aria-describedby={`${id}-text-help`} />
			<p id={`${id}-text-help`}>Enter your text...</p>
			<label htmlFor={`${id}-comments`}>Comments</label>
			<Textarea
				id={`${id}-comments`}
				aria-describedby={`${id}-comments-help`}
				isRequired
				resize="auto"
				name="comments"
			/>
			<p id={`${id}-comments-help`}>Required field</p>
		</>
	);
};
export default Examples;
