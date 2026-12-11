import React from 'react';

import { SuccessProgressBar } from '@atlaskit/progress-bar/success-progress-bar';
import { token } from '@atlaskit/tokens';

const containerStyle: React.CSSProperties = {
	boxSizing: 'border-box',
	padding: token('space.250'),
	width: 600,
};

export default (): React.JSX.Element => (
	// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
	<div style={containerStyle}>
		<SuccessProgressBar value={1} ariaLabel="Done: 10 of 10 work items" />
	</div>
);
