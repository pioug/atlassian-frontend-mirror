/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@compiled/react';
import color from 'color';

// eslint-disable-next-line @atlaskit/ui-styling-standard/no-atlaskit-theme
import { createTheme } from '@atlaskit/theme/create-theme';

// Compiled preserves the legacy 10px spacing, which has no exact spacing token.
const styles = cssMap({
	swatch: {
		display: 'inline-block',
		marginBottom: '10px',
		marginRight: '10px',
		padding: '10px',
	},
});

interface ThemeTokens {
	backgroundColor?: string;
	textColor?: string;
}

const Theme = createTheme<ThemeTokens, void>(() => ({
	backgroundColor: '#333',
	textColor: '#eee',
}));

const DisplayThemeColors = () => (
	<Theme.Consumer>
		{({ textColor, backgroundColor }) => (
			<div>
				<div
					css={styles.swatch}
					style={{
						backgroundColor: textColor,
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766
						color: `${color(textColor).negate()}`,
					}}
				>
					{textColor}
				</div>
				<div
					css={styles.swatch}
					style={{
						backgroundColor,
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766
						color: `${color(backgroundColor).negate()}`,
					}}
				>
					{backgroundColor}
				</div>
			</div>
		)}
	</Theme.Consumer>
);

export default (): React.JSX.Element => (
	<React.Fragment>
		<DisplayThemeColors />
		<Theme.Provider value={(themeFn) => ({ ...themeFn(), backgroundColor: 'palevioletred' })}>
			<DisplayThemeColors />
		</Theme.Provider>
	</React.Fragment>
);
