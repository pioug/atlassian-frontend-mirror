/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import Card from './token-card-base';

export const TokenWarningCodeBlock = `// bold styles
color: token('color.text.warning.inverse'),
backgroundColor: token('color.background.warning.bold'),
border: \`1px solid \${token('color.border.warning')}\`,
hoverBackgroundColor: token('color.background.warning.bold.hovered'),
activeBackgroundColor: token('color.background.warning.bold.pressed'),
iconColor: token('color.icon.warning.inverse'),

// default styles
color: token('color.text'),
backgroundColor: token('color.background.warning'),
border: \`1px solid \${token('color.border.warning')}\`,
hoverBackgroundColor: token('color.background.warning.hovered'),
activeBackgroundColor: token('color.background.warning.pressed'),
iconColor: token('color.icon.warning'),
`;

const warningStyles = {
	bold: {
		color: token('color.text.warning.inverse'),
		backgroundColor: token('color.background.warning.bold'),
		border: `1px solid ${token('color.border.warning')}`,
		hoverBackgroundColor: token('color.background.warning.bold.hovered'),
		activeBackgroundColor: token('color.background.warning.bold.pressed'),
		iconColor: token('color.icon.warning.inverse'),
	},
	default: {
		color: token('color.text'),
		backgroundColor: token('color.background.warning'),
		border: `1px solid ${token('color.border.warning')}`,
		hoverBackgroundColor: token('color.background.warning.hovered'),
		activeBackgroundColor: token('color.background.warning.pressed'),
		iconColor: token('color.icon.warning'),
	},
};

const styles = cssMap({
	container: { display: 'flex', columnGap: token('space.300') },
});

export const TokenWarning = (): React.JSX.Element => {
	return (
		<div css={styles.container}>
			{Object.entries(warningStyles).map(([key, subStyle]) => (
				<Card key={key} tokenSet={subStyle} />
			))}
		</div>
	);
};

const _default_1: {
	example: () => React.JSX.Element;
	code: string;
} = { example: TokenWarning, code: TokenWarningCodeBlock };
export default _default_1;
