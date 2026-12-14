/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import Card from './token-card-base';

const TokenDiscoveryCodeBlock = `// bold styles
color: token('color.text.inverse'),
backgroundColor: token('color.background.discovery.bold'),
border: \`1px solid \${token('color.border.discovery')}\`,
hoverBackgroundColor: token('color.background.discovery.bold.hovered'),
activeBackgroundColor: token('color.background.discovery.bold.pressed'),
iconColor: token('color.icon.inverse'),

// default styles
color: token('color.text'),
backgroundColor: token('color.background.discovery'),
border: \`1px solid \${token('color.border.discovery')}\`,
hoverBackgroundColor: token('color.background.discovery.hovered'),
activeBackgroundColor: token('color.background.discovery.pressed'),
iconColor: token('color.icon.discovery'),
`;

const discoveryStyles = {
	bold: {
		color: token('color.text.inverse'),
		backgroundColor: token('color.background.discovery.bold'),
		border: `1px solid ${token('color.border.discovery')}`,
		hoverBackgroundColor: token('color.background.discovery.bold.hovered'),
		activeBackgroundColor: token('color.background.discovery.bold.pressed'),
		iconColor: token('color.icon.inverse'),
	},
	default: {
		color: token('color.text'),
		backgroundColor: token('color.background.discovery'),
		border: `1px solid ${token('color.border.discovery')}`,
		hoverBackgroundColor: token('color.background.discovery.hovered'),
		activeBackgroundColor: token('color.background.discovery.pressed'),
		iconColor: token('color.icon.discovery'),
	},
};

const styles = cssMap({
	container: { display: 'flex', columnGap: token('space.300') },
});

const TokenDiscovery = (): React.JSX.Element => {
	return (
		<div css={styles.container}>
			{Object.entries(discoveryStyles).map(([key, subStyle]) => (
				<Card key={key} tokenSet={subStyle} />
			))}
		</div>
	);
};

const _default_1: {
	example: () => React.JSX.Element;
	code: string;
} = { example: TokenDiscovery, code: TokenDiscoveryCodeBlock };
export default _default_1;
