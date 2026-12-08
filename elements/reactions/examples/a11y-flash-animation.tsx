import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';

import { FlashAnimation } from '../src/components/FlashAnimation';

export default function AccessibilityExample(): React.JSX.Element {
	const [activated, setActivated] = useState(false);

	return (
		<FlashAnimation flash>
			<Button onClick={() => setActivated(true)}>React to comment</Button>
			{activated && <output>Reaction added</output>}
		</FlashAnimation>
	);
}
