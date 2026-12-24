import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

typescriptEslintTester.run(
	'no-unsafe-values',
	// @ts-expect-error
	rule,
	{
		valid: [
			{
				name: 'const assertions on literal css keys',
				code: `
          import { css } from '@compiled/react';
          css({
            ['@media (min-width: 48rem)' as const]: {},
            [('&:hover' satisfies string) as const]: {},
          });
        `,
			},
			{
				name: 'typed static at-rule key',
				code: `
          import { css } from '@compiled/react';
          import type MediaAboveSm from '@atlaskit/css/at-rules/media-above-sm';

          const styles = css({
            ['@media (min-width: 48rem)' satisfies MediaAboveSm]: {
              padding: '8px',
            },
          });
        `,
			},
			{
				name: 'typed static at-rule keys across supported styling APIs',
				code: `
          import { css, cssMap, styled } from '@compiled/react';
          import type MediaAboveSm from '@atlaskit/css/at-rules/media-above-sm';

          declare const xcss: (styles: unknown) => unknown;

          css({ ['@media (min-width: 48rem)' satisfies MediaAboveSm]: {} });
          cssMap({ root: { ['@media (min-width: 48rem)' satisfies MediaAboveSm]: {} } });
          styled.div({ ['@media (min-width: 48rem)' satisfies MediaAboveSm]: {} });
          xcss({ ['@media (min-width: 48rem)' satisfies MediaAboveSm]: {} });
        `,
			},
			{
				name: 'key is an identifier',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            color: 'blue',
          });
        `,
			},
			{
				name: 'key is a literal',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            'color': 'blue',
          });
        `,
			},
			{
				name: 'key is an allow listed value',
				code: `
          import { css } from '@compiled/react';
          import { media } from 'my-package';

          const styles = css({
            [media.above.xxs]: { height: '2px' }
          });
        `,
				options: [
					{
						allowedDynamicKeys: [['my-package', 'media']],
					},
				],
			},
			{
				name: 'key is a simple, statically resolvable CSS var',
				code: `
          import { css } from '@compiled/react';

          const myVar = '--my-var';
          const styles = css({
            [myVar]: 'red'
          });
        `,
			},
			{
				name: 'key is on the default allow list',
				code: `
          import { css } from '@compiled/react';
          import { media } from '@atlaskit/primitives/responsive';

          const styles = css({
            [media.above.xxs]: { height: '2px' }
          });
        `,
				options: [
					{
						allowedDynamicKeys: [],
					},
				],
			},
		],
		invalid: [
			{
				name: 'Compiled cannot extract const-asserted cssMap keys',
				code: `
          import { cssMap } from '@atlaskit/css';
          cssMap({
            root: {
              ['&:hover' as const]: {},
              [('&:focus' as const) satisfies string]: {},
            },
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }, { messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'unchecked assertions cannot bypass computed key checks',
				code: `
          import { css } from '@compiled/react';
          const styles = css({
            ['@media (min-width: 48rem)' satisfies any]: {},
            [('&:hover' as unknown) satisfies string]: {},
          });
        `,
				errors: [
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-unsafe-type-assertions' },
				],
			},

			{
				name: 'key is a template literal',
				code: `
          import { css } from '@compiled/react';

          const something = 'selector';
          const styles = css({
            [\`\${something} > p\`]: {
              color: 'blue',
            },
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'nested key is a template literal',
				code: `
          import { css } from '@compiled/react';

          const something = 'selector';
          const styles = css({
            button: {
              p: {
                [\`\${something} > p\`]: {
                  color: 'blue',
                },
              },
            },
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'key is an identifier for a string literal',
				code: `
          import { css } from '@compiled/react';

          const something = 'selector';
          const styles = css({
            [something]: {
              color: 'blue',
            },
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'nested key is an identifier for a string literal',
				code: `
          import { css } from '@compiled/react';

          const something = 'selector';
          const styles = css({
            button: {
              p: {
                [something]: {
                  color: 'blue',
                },
              },
            },
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'key is a string literal inside square brackets',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            ['color']: 'blue',
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'key is a concatenation of string literals',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            ['col' + 'or']: 'blue',
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'nested key is a string literal inside square brackets',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            button: {
              p: {
                ['color']: 'blue',
              },
            },
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'key is an import from a non-allow-listed library',
				code: `
          import { css } from '@compiled/react';
          import { media } from 'my-package';

          const styles = css({
            [media.above.xxs]: { height: '2px' }
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
				options: [
					{
						allowedDynamicKeys: [],
					},
				],
			},
			{
				name: 'key is a non-allow-listed import from an allow-listed library',
				code: `
          import { css } from '@compiled/react';
          import { mediaNext as media } from 'my-package';

          const styles = css({
            [media.above.xxs]: { height: '2px' }
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
				options: [
					{
						allowedDynamicKeys: [['my-package', 'media']],
					},
				],
			},
			{
				name: 'key is from a nested entrypoint of an allow-listed library',
				code: `
          import { css } from '@compiled/react';
          import { media } from 'my-package/primitives/responsive';

          const styles = css({
            [media.above.xxs]: { height: '2px' }
          });
        `,
				errors: [{ messageId: 'no-dynamic-keys' }],
				options: [
					{
						allowedDynamicKeys: [['my-package/primitives', 'media']],
					},
				],
			},
		],
	},
);
