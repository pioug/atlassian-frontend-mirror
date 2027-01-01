import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '..';

const declaration = `
	import { css as compiledCss, cssMap } from '@atlaskit/css';
	import { md } from '@atlaskit/docs';
	const style = compiledCss({ display: 'flex' });
	const styles = cssMap({ root: { display: 'flex' } });
`;

tester.run('no-unsupported-compiled-style-usage', rule, {
	valid: [
		{ code: declaration + '<Component css={styles.root} />;' },
		{ code: declaration + '<Box xcss={styles.root} />;' },
		{ code: declaration + '<UI.Widget bodyXcss={styles.root} />;' },
		{ code: declaration + `md\`Example: \${<div css={style} />}\`;` },
		{ code: declaration + 'function demo(styles) { return <div className={styles.root} />; }' },
		{ code: declaration + '<div className={props.xcss} />;' },
		{
			code:
				declaration +
				'let value = compiledCss({}); value = props.xcss; <div data-style={value} />;',
		},
	],
	invalid: [
		'<Component styleValue={styles.root} />;',
		'<div className={styles["root"]} />;',
		'<div xcss={styles.root} />;',
		'<Component styles={style} />;',
		'<Component styles={compiledCss({ display: "flex" })} />;',
		'<Component styles={compiledCss`display: flex;`} />;',
		`md\`Example: \${styles.root}\`;`,
	].map((code) => ({
		code: declaration + code,
		errors: [{ messageId: 'unsupported-style-usage' }],
	})),
});
