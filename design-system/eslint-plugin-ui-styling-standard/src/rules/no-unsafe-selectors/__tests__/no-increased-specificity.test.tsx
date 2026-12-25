import {
	babelRuleTester as tester,
	typescriptEslintTester,
} from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

tester.run('no-increased-specificity', rule, {
	valid: [
		{
			name: 'multiple & in selector list',
			code: `
        import { css } from '@compiled/react';

        css({
          '&:hover, &:active': {},
        });
      `,
		},
	],
	invalid: [
		{
			name: 'reports each named selector violation once per use site',
			code: `
				import { css } from '@compiled/react';
				const SELECTOR = '&&:hover, &&:active';
				css({ [SELECTOR]: { color: 'red' } });
				css({ [SELECTOR]: { color: 'blue' } });
			`,
			output: null,
			errors: [
				{ messageId: 'no-increased-specificity', type: 'Identifier' },
				{ messageId: 'no-increased-specificity', type: 'Identifier' },
			],
		},
		{
			name: 'reports the computed key without editing the shared constant',
			code: `
				import { css } from '@compiled/react';
				const SELECTOR = '&&:hover';
				css({ [SELECTOR]: { color: 'red' } });
			`,
			output: null,
			errors: [
				{
					messageId: 'no-increased-specificity',
					type: 'Identifier',
					line: 4,
					column: 12,
					endColumn: 20,
				},
			],
		},
		{
			name: 'checks specificity on an aliased Emotion styled call',
			code: `
				import cssMap from '@emotion/styled';
				const SELECTOR = '&&:hover';
				cssMap.div(() => ({ [SELECTOR]: { color: 'red' } }));
			`,
			output: null,
			errors: [{ messageId: 'no-increased-specificity', type: 'Identifier' }],
		},
		{
			name: 'single &',
			code: `
        import { css } from '@compiled/react';

        css({
          '&': {},
        });
      `,
			errors: [
				{
					messageId: 'no-increased-specificity',
					line: 5,
					column: 12,
					endColumn: 13,
				},
			],
		},
		{
			name: 'double &',
			code: `
        import { css } from '@compiled/react';

        css({
          '&&': {},
        });
      `,
			errors: [
				{
					messageId: 'no-increased-specificity',
					line: 5,
					column: 12,
					endColumn: 14,
				},
			],
		},
		{
			name: 'longer chain of &',
			code: `
        import { css } from '@compiled/react';

        css({
          '&&&&&&&&&': {},
        });
      `,
			errors: [
				{
					messageId: 'no-increased-specificity',
					line: 5,
					column: 12,
					endColumn: 21,
				},
			],
		},
	],
});

typescriptEslintTester.run(
	'no-increased-specificity with a typed selector constant',
	// @ts-expect-error -- the rule uses ESLint's rule types
	rule,
	{
		valid: [],
		invalid: [
			{
				name: 'checks specificity at a named key with a checked annotation',
				code: `
					import { css } from '@compiled/react';
					const SELECTOR = '&&:hover' as const;
					css({ [SELECTOR]: { opacity: 0.5 } });
				`,
				output: null,
				errors: [{ messageId: 'no-increased-specificity', type: 'Identifier' }],
			},
		],
	},
);
