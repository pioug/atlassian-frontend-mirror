import React from 'react';

import { CardSSR } from '@atlaskit/smart-card/ssr';

// For resolved server markup, seed the host SmartCardProvider's storeOptions.initialState
// with the resolved card state keyed by this URL.
export default function CardSsrExample(): React.JSX.Element {
	return <CardSSR appearance="block" url="https://example.atlassian.net/browse/ENG-1" />;
}
