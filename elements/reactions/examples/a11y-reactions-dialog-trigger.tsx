import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { ReactionsDialogTrigger } from '../src/components/ReactionsDialogTrigger';

export default function AccessibilityExample(): React.JSX.Element {
	const [opened, setOpened] = useState(false);

	return (
		<IntlProvider locale="en">
			<ReactionsDialogTrigger onClick={() => setOpened(true)} />
			{opened && <output>Reactor list requested</output>}
		</IntlProvider>
	);
}
