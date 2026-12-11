/* eslint-disable @repo/internal/react/no-unsafe-overrides */

/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { type FC, useCallback, useState } from 'react';

import { cssMap, jsx } from '@compiled/react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/no-atlaskit-theme
import { createTheme, type ThemeProp } from '@atlaskit/theme/create-theme';

// Compiled preserves the legacy radius and spacing without rounding to nearby tokens.
const styles = cssMap({
	button: {
		border: 0,
		borderRadius: '3px',
		cursor: 'pointer',
		marginBottom: '10px',
		marginRight: '10px',
		padding: '10px',
	},
});

interface LocalThemeProps {
	isHovered: boolean;
}

interface ThemeTokens {
	backgroundColor: string;
	textColor: string;
}

const defaultButtonTheme = (props: LocalThemeProps) => ({
	backgroundColor: props.isHovered ? '#ddd' : '#eee',
	textColor: '#333',
});

const contextButtonTheme: ThemeProp<ThemeTokens, LocalThemeProps> = (theme, props) => {
	return {
		...theme(props),
		backgroundColor: props.isHovered ? 'rebeccapurple' : 'palevioletred',
		textColor: props.isHovered ? '#fff' : 'papayawhip',
	};
};

const propButtonTheme: ThemeProp<ThemeTokens, LocalThemeProps> = (theme, props) => {
	return {
		...theme(props),
		backgroundColor: props.isHovered ? 'palevioletred' : 'rebeccapurple',
	};
};

const Theme = createTheme<ThemeTokens, LocalThemeProps>(defaultButtonTheme);

interface ButtonProps {
	children?: React.ReactNode;
	// eslint-disable-next-line @repo/internal/react/consistent-props-definitions
	theme?: ThemeProp<ThemeTokens, LocalThemeProps>;
}

const Button: FC<ButtonProps> = ({ children, theme }) => {
	const [isHovered, setIsHovered] = useState(false);
	const onMouseEnter = useCallback(() => setIsHovered(true), []);
	const onMouseLeave = useCallback(() => setIsHovered(false), []);
	return (
		<Theme.Provider value={theme}>
			<Theme.Consumer isHovered={isHovered}>
				{(tokens) => {
					const { backgroundColor, textColor: color } = tokens;
					return (
						<button
							// eslint-disable-next-line @atlassian/a11y/mouse-events-have-key-events
							onMouseEnter={onMouseEnter}
							// eslint-disable-next-line @atlassian/a11y/mouse-events-have-key-events
							onMouseLeave={onMouseLeave}
							css={styles.button}
							style={{ backgroundColor, color }}
							type="button"
						>
							{children}
						</button>
					);
				}}
			</Theme.Consumer>
		</Theme.Provider>
	);
};

export default (): React.JSX.Element => (
	<>
		<Button>Default</Button>
		<Theme.Provider value={contextButtonTheme}>
			<Button>Context</Button>
			<Button theme={propButtonTheme}>Custom</Button>
		</Theme.Provider>
	</>
);
