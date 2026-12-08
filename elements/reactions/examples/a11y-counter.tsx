import React from 'react';

import { Counter } from '../src/components/Counter';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<div>
			<Counter value={0} />
			<Counter value={12} />
			<Counter value={100} limit={100} overLimitLabel="99+" />
		</div>
	);
}
