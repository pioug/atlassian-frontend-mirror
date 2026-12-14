/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import Card from './token-card-base';

export const TokenSelectedCodeBlock = `// bold styles
color: token('color.text.inverse'),
backgroundColor: token('color.background.selected.bold'),
border: \`1px solid \${token('color.border.selected')}\`,
hoverBackgroundColor: token('color.background.selected.bold.hovered'),
activeBackgroundColor: token('color.background.selected.bold.pressed'),
iconColor: token('color.icon.inverse'),

// default styles
color: token('color.text'),
backgroundColor: token('color.background.selected'),
border: \`1px solid \${token('color.border.selected')}\`,
hoverBackgroundColor: token('color.background.selected.hovered'),
activeBackgroundColor: token('color.background.selected.pressed'),
iconColor: token('color.icon.selected'),
`;

const selectedStyles = {
	bold: {
		color: token('color.text.inverse'),
		backgroundColor: token('color.background.selected.bold'),
		border: `1px solid ${token('color.border.selected')}`,
		hoverBackgroundColor: token('color.background.selected.bold.hovered'),
		activeBackgroundColor: token('color.background.selected.bold.pressed'),
		iconColor: token('color.icon.inverse'),
	},
	default: {
		color: token('color.text'),
		backgroundColor: token('color.background.selected'),
		border: `1px solid ${token('color.border.selected')}`,
		hoverBackgroundColor: token('color.background.selected.hovered'),
		activeBackgroundColor: token('color.background.selected.pressed'),
		iconColor: token('color.icon.selected'),
	},
};

const styles = cssMap({
	container: { display: 'flex', columnGap: token('space.300') },
});

export const TokenSelected = (): React.JSX.Element => {
	return (
		<div css={styles.container}>
			{Object.entries(selectedStyles).map(([key, subStyle]) => (
				<Card key={key} tokenSet={subStyle} />
			))}
		</div>
	);
};

const _default_1: {
	example: () => React.JSX.Element;
	code: string;
} = { example: TokenSelected, code: TokenSelectedCodeBlock };
export default _default_1;
