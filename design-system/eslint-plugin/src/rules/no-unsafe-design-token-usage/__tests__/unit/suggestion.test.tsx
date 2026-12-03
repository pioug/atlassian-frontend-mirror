import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../../index';

tester.run('no-unsafe-design-token-usage', rule, {
	valid: [],
	invalid: [
		{
			code: `css({ boxShadow: token('color.text.danger', '#000') })`,
			output: `css({ boxShadow: token('color.text.danger') })`,
			errors: [
				{
					messageId: 'tokenFallbackRestricted',
				},
			],
		},
	],
});
