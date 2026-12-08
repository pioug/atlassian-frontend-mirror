import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';

import { RepositionOnUpdate } from '../src/components/RepositionOnUpdate';

export default function AccessibilityExample(): React.JSX.Element {
	const [showFullPicker, setShowFullPicker] = useState(false);

	return (
		<RepositionOnUpdate
			settings={{ popperPlacement: 'bottom-start', showFullPicker }}
			update={() => Promise.resolve(null)}
		>
			<Button onClick={() => setShowFullPicker(true)}>Expand emoji choices</Button>
			{showFullPicker && <Button>Thumbs up</Button>}
		</RepositionOnUpdate>
	);
}
