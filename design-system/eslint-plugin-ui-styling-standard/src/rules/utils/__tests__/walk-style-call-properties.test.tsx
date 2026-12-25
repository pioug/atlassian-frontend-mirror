import type { Rule } from 'eslint';
import type * as ESTree from 'eslint-codemod-utils';

import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import { isWalkedStyleProperty } from '../is-walked-style-property';
import { getStyleCalls } from '../style-calls';
import { walkStyleCallProperties } from '../walk-style-call-properties';

const parityRule: Rule.RuleModule = {
	create(context) {
		const properties: ESTree.Property[] = [];

		return {
			Property(property: ESTree.Property) {
				properties.push(property);
			},
			'Program:exit'() {
				const styleCalls = getStyleCalls(context);
				expect(styleCalls.length).toBeGreaterThan(0);

				for (const styleCall of styleCalls) {
					const walked: ESTree.Property[] = [];
					walkStyleCallProperties(styleCall, (property) => walked.push(property));

					expect(walked.length).toBeGreaterThan(0);
					expect(
						properties.filter((property) => isWalkedStyleProperty(styleCall, property)),
					).toEqual(walked);
				}
			},
		};
	},
};

typescriptEslintTester.run(
	'style property traversal parity',
	// @ts-expect-error ESLint and TypeScript ESLint declare different RuleContext language options.
	parityRule,
	{
		valid: [
			{
				name: 'direct and expression-bodied arrow arguments',
				code: `
				import { css } from '@compiled/react';

				const HOVER = '&:hover';
				css({ [HOVER]: { color: 'red' } },
					() => ({ [HOVER]: { color: 'blue' } }),
					() => { return { [HOVER]: { color: 'green' } }; });
			`,
			},
			{
				name: 'arrays and checked wrappers do not extend object traversal',
				code: `
				import { css } from '@compiled/react';

				const HOVER = '&:hover';
				css(
					{ [HOVER]: { color: 'red' }, variants: [{ [HOVER]: {} }],
						checked: { [HOVER]: {} } satisfies object },
					{ [HOVER]: {} } satisfies object,
				);
			`,
			},
			{
				name: 'cssMap and keyframes visit descendants while skipping their root properties',
				code: `
				import { cssMap, keyframes } from '@compiled/react';

				const ROOT = 'root';
				const HOVER = '&:hover';
				const FROM = 'from';
				cssMap({ [ROOT]: { [HOVER]: { color: 'red' } } });
				keyframes({ [FROM]: { opacity: 0 } });
			`,
			},
			{
				name: 'computed styled members and a nested style call keep separate boundaries',
				code: `
				import { css, styled } from '@compiled/react';

				const HOVER = '&:hover';
				styled['div']({ [HOVER]: { color: 'red' }, nested: css({ [HOVER]: {} }) });
			`,
			},
		],
		invalid: [],
	},
);
