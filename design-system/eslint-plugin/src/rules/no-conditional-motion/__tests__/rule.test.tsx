import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const error = { messageId: 'noConditionalMotion' };

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
typescriptEslintTester.run('no-conditional-motion', rule, {
	valid: [
		{
			name: 'Motion nested inside the conditional tree',
			code: `const view = <div>{isVisible && <div><Motion /></div>}</div>;`,
		},
		{
			name: 'Motion nested in the other shape of a ternary',
			code: `const view = <div>{isVisible ? <div><Motion /></div> : null}</div>;`,
		},
		{
			name: 'an early return is not a JSX conditional',
			code: `
				function View({ isVisible }: { isVisible: boolean }) {
					if (!isVisible) {
						return null;
					}
					return <Motion />;
				}
			`,
		},
		{
			name: 'a renamed component is not selected',
			code: `const view = <div>{isVisible && <Enter />}</div>;`,
		},
		{
			name: 'Motion kept mounted',
			code: `const view = <Motion action={isVisible ? 'enter' : 'exit'} />;`,
		},
	],
	invalid: [
		{
			name: 'Motion is the direct && operand',
			code: `const view = <div>{flag && <Motion />}</div>;`,
			errors: [error],
		},
		{
			name: 'Motion is the direct && operand, wrapped in parentheses',
			code: `const view = <div>{flag && (<Motion />)}</div>;`,
			errors: [error],
		},
		{
			name: 'Motion is a direct ternary branch',
			code: `const view = <div>{flag ? <Motion /> : <div />}</div>;`,
			errors: [error],
		},
		{
			name: 'both ternary branches are Motion',
			code: `const view = <div>{flag ? <Motion /> : <Motion />}</div>;`,
			errors: [error, error],
		},
	],
});
