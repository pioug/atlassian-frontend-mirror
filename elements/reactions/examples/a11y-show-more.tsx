import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { ShowMore } from '../src/components/ShowMore';

export default function AccessibilityExample(): React.JSX.Element {
	const [opened, setOpened] = useState(false);

	return (
		<IntlProvider locale="en">
			<ShowMore onClick={() => setOpened(true)} />
			{opened && <output>More emojis opened</output>}
		</IntlProvider>
	);
}
