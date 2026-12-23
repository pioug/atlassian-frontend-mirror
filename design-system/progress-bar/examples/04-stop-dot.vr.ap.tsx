/* eslint-disable @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */
import React from 'react';

import ProgressBar from '@atlaskit/progress-bar/progress-bar';
import { token } from '@atlaskit/tokens';

const values = [0, 0.05, 0.5, 0.99, 1];
const appearances: NonNullable<React.ComponentProps<typeof ProgressBar>['appearance']>[] = [
	'default',
	'success',
	'inverse',
];

const rowStyle: React.CSSProperties = {
	display: 'flex',
	flexDirection: 'column',
	gap: token('space.200'),
	boxSizing: 'border-box',
	padding: token('space.250'),
	width: 600,
};

const inverseRowStyle: React.CSSProperties = {
	...rowStyle,
	backgroundColor: token('color.background.brand.bold'),
};

/**
 * Shows the stop dot at 0%, a small value, 50%, just before 100% and at 100%, for each appearance.
 * Turn on the `platform-dst-progress-bar-stop-dot` gate to see the stop dot.
 */
export default (): React.JSX.Element => (
	<div>
		{appearances.map((appearance) => (
			<div key={appearance} style={appearance === 'inverse' ? inverseRowStyle : rowStyle}>
				{values.map((value) => (
					<ProgressBar
						key={value}
						value={value}
						appearance={appearance}
						ariaLabel={`${appearance} ${Math.round(value * 100)}%`}
						testId={`progress-bar-${appearance}-${value}`}
					/>
				))}
			</div>
		))}
	</div>
);
