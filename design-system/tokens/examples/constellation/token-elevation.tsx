/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import Card from './token-card-base';

export const TokenElevationCodeBlock = `// Sunken
label: 'Sunken',
backgroundColor: token('elevation.surface.sunken'),

// Default
label: 'Default',
backgroundColor: token('elevation.surface'),
border: \`1px solid \${token('color.border')}\`,

// Container
label: 'Container',
backgroundColor: token('elevation.surface.container'),
shadow: 'none',

// Raised
backgroundColor: token('elevation.surface.raised'),
shadow: token('elevation.shadow.raised'),

// Overlay
backgroundColor: token('elevation.surface.overlay'),
shadow: token('elevation.shadow.overlay'),

// Rovo overlay
backgroundColor: token('elevation.rovo.surface.overlay'),
shadow: token('elevation.shadow.overlay'),
`;

const elevationStyles = {
	sunken: {
		label: 'Sunken',
		backgroundColor: token('elevation.surface.sunken'),
		shadow: 'none',
	},
	default: {
		label: 'Default',
		border: `1px solid ${token('color.border')}`,
		backgroundColor: token('elevation.surface'),
		shadow: 'none',
	},
	container: {
		label: 'Container',
		backgroundColor: token('elevation.surface.container'),
		shadow: 'none',
	},
	raised: {
		label: 'Raised',
		backgroundColor: token('elevation.surface.raised'),
		shadow: token('elevation.shadow.raised'),
	},
	overlay: {
		label: 'Overlay',
		backgroundColor: token('elevation.surface.overlay'),
		shadow: token('elevation.shadow.overlay'),
	},
	rovoOverlay: {
		label: 'Rovo overlay',
		backgroundColor: token('elevation.rovo.surface.overlay'),
		shadow: token('elevation.shadow.overlay'),
	},
};

const styles = cssMap({
	container: {
		display: 'flex',
		rowGap: token('space.300'),
		columnGap: token('space.300'),
		flexWrap: 'wrap',
	},
});

export const TokenElevation = (): React.JSX.Element => {
	return (
		<div css={styles.container}>
			{Object.entries(elevationStyles).map(([key, subStyle]) => (
				<Card key={key} tokenSet={subStyle} />
			))}
		</div>
	);
};

const _default_1: {
	example: () => React.JSX.Element;
	code: string;
} = { example: TokenElevation, code: TokenElevationCodeBlock };
export default _default_1;
