/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import Card from './token-card-base';

export const TokenSuccessCodeBlock = `// bold styles
color: token('color.text.inverse'),
backgroundColor: token('color.background.success.bold'),
border: \`1px solid \${token('color.border.success')}\`,
hoverBackgroundColor: token('color.background.success.bold.hovered'),
activeBackgroundColor: token('color.background.success.bold.pressed'),
iconColor: token('color.icon.inverse'),

// default styles
color: token('color.text'),
backgroundColor: token('color.background.success'),
border: \`1px solid \${token('color.border.success')}\`,
hoverBackgroundColor: token('color.background.success.hovered'),
activeBackgroundColor: token('color.background.success.pressed'),
iconColor: token('color.icon.success'),
`;

const successStyles = {
	bold: {
		color: token('color.text.inverse'),
		backgroundColor: token('color.background.success.bold'),
		border: `1px solid ${token('color.border.success')}`,
		hoverBackgroundColor: token('color.background.success.bold.hovered'),
		activeBackgroundColor: token('color.background.success.bold.pressed'),
		iconColor: token('color.icon.inverse'),
	},
	default: {
		color: token('color.text'),
		backgroundColor: token('color.background.success'),
		border: `1px solid ${token('color.border.success')}`,
		hoverBackgroundColor: token('color.background.success.hovered'),
		activeBackgroundColor: token('color.background.success.pressed'),
		iconColor: token('color.icon.success'),
	},
};

const styles = cssMap({
	container: { display: 'flex', columnGap: token('space.300') },
});

export const TokenSuccess = (): React.JSX.Element => {
	return (
		<div css={styles.container}>
			{Object.entries(successStyles).map(([key, subStyle]) => (
				<Card key={key} tokenSet={subStyle} />
			))}
		</div>
	);
};

const _default_1: {
	example: () => React.JSX.Element;
	code: string;
} = { example: TokenSuccess, code: TokenSuccessCodeBlock };
export default _default_1;
