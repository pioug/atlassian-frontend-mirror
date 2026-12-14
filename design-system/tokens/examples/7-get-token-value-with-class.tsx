/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useState } from 'react';

import CodeBlock from '@atlaskit/code/code-block';
import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';
import { getGlobalTheme } from '@atlaskit/tokens/get-global-theme';
import { getTokenValue } from '@atlaskit/tokens/get-token-value';
import { ThemeMutationObserver } from '@atlaskit/tokens/theme-mutation-observer';
import type { ThemeState } from '@atlaskit/tokens/theme-state';

const styles = cssMap({
	exampleDiv: {
		backgroundColor: token('color.background.accent.blue.subtle'),
		paddingBlock: token('space.250'),
		paddingInline: token('space.250'),
	},
	root: {
		paddingBlock: token('space.200'),
		paddingInline: token('space.200'),
	},
});

const ExampleDiv = () => (
	<p css={styles.exampleDiv}>
		Token used: <code>color.background.accent.blue.subtle</code>
	</p>
);

export default (): JSX.Element => {
	const [theme, setTheme] = useState<Partial<ThemeState>>(getGlobalTheme());
	const observer = new ThemeMutationObserver((newTheme) => {
		setTheme(newTheme);
	});
	observer.observe();

	const themeName = theme?.colorMode === 'dark' ? theme.dark : theme?.light;
	const themeString = JSON.stringify(theme);

	return (
		<div css={styles.root}>
			<h1>Current theme: {themeName}</h1>
			{theme && <CodeBlock language={'js'} text={themeString} />}
			<ExampleDiv />
			<p>
				<code>getTokenValue('color.background.accent.blue.subtle')</code> ={' '}
				{getTokenValue('color.background.accent.blue.subtle')}
			</p>
		</div>
	);
};
