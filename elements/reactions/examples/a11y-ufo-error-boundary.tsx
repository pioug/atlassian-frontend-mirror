import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';

import { UfoErrorBoundary } from '../src/components/UfoErrorBoundary';

export default function AccessibilityExample(): React.JSX.Element {
	const [activated, setActivated] = useState(false);

	return (
		<UfoErrorBoundary experiences={[]}>
			<h2>Reactions</h2>
			<Button onClick={() => setActivated(true)}>View reactors</Button>
			{activated && <output>Reactor list requested</output>}
		</UfoErrorBoundary>
	);
}
