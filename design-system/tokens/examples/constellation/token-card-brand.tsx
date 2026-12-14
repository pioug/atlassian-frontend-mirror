/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import Card from './token-card-base';

const TokenBrandCodeBlock = `// bold styles
color: token('color.text.inverse'),
backgroundColor: token('color.background.brand.bold'),
border: \`1px solid \${token('color.border.brand')}\`,
hoverBackgroundColor: token('color.background.brand.bold.hovered'),
activeBackgroundColor: token('color.background.brand.bold.pressed'),
iconColor: token('color.icon.inverse'),
`;

const brandStyles = {
	bold: {
		color: token('color.text.inverse'),
		backgroundColor: token('color.background.brand.bold'),
		border: `1px solid ${token('color.border.brand')}`,
		hoverBackgroundColor: token('color.background.brand.bold.hovered'),
		activeBackgroundColor: token('color.background.brand.bold.pressed'),
		iconColor: token('color.icon.inverse'),
	},
};

const styles = cssMap({
	container: { display: 'flex', columnGap: token('space.300') },
});

const TokenBrand = (): React.JSX.Element => {
	return (
		<div css={styles.container}>
			{Object.entries(brandStyles).map(([key, subStyle]) => (
				<Card key={key} tokenSet={subStyle} />
			))}
		</div>
	);
};

const _default_1: {
	example: () => React.JSX.Element;
	code: string;
} = { example: TokenBrand, code: TokenBrandCodeBlock };
export default _default_1;
