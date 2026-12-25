import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

typescriptEslintTester.run(
	'no-unsafe-values',
	// @ts-expect-error
	rule,
	{
		valid: [
			{
				name: 'recognizes escaped aliased style imports from a configured source',
				code: String.raw`
					import { \u0063ss as makeStyles } from '@custom/\x73tyling';
					const SELECTOR = '&:hover';
					makeStyles({ [SELECTOR]: { color: 'red' } });
				`,
				options: [{ importSources: ['@custom/styling'] }],
			},
			{
				name: 'keeps styled precedence for an Emotion default import named cssMap',
				code: `
					import cssMap from '@emotion/styled';
					const SELECTOR = '&:hover';
					cssMap.div(() => ({ [SELECTOR]: { color: 'red' } }));
				`,
			},
			{
				name: 'recognizes a direct arrow body below a computed styled member',
				code: `
					import { styled } from '@compiled/react';
					const SELECTOR = '&:hover';
					styled['div'](() => ({ root: { [SELECTOR]: { color: 'red' } } }));
				`,
			},
			{
				name: 'allows a named selector in a style object',
				code: `
					import { css, cssMap } from '@compiled/react';
					const SELECTOR = '&:hover';
					css({ [SELECTOR]: { color: 'red' } });
					cssMap({ root: { [SELECTOR]: { color: 'red' } } });
				`,
			},
			{
				name: 'allows private literal selectors with checked annotations',
				code: `
					import { css, cssMap } from '@compiled/react';
					const HOVER = ('&:hover' as const) satisfies string;
					const FOCUS = '&:focus' satisfies string;
					css({ [HOVER]: { opacity: 0.5 } });
					cssMap({ root: { [FOCUS]: { opacity: 0.5 } } });
				`,
			},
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
				name: 'keeps unchecked type expressions from qualifying a named selector',
				code: `
					import { css } from '@compiled/react';
					const CAST = ('&:hover' as string) satisfies string;
					const ANY = '&:focus' satisfies string | any;
					const UNKNOWN = '&:active' satisfies unknown;
					const NON_NULL = ('&:focus-visible' as const)!;
					css({ [CAST]: { opacity: 0.5 }, [ANY]: { opacity: 0.5 }, [UNKNOWN]: { opacity: 0.5 }, [NON_NULL]: { opacity: 0.5 } });
				`,
				errors: [
					{ messageId: 'no-dynamic-keys' },
					{ messageId: 'no-dynamic-keys' },
					{ messageId: 'no-dynamic-keys' },
					{ messageId: 'no-dynamic-keys' },
				],
			},
			{
				name: 'keeps the diagnostic when an array obscures a selector argument',
				code: `
					import { css } from '@compiled/react';
					const SELECTOR = '&:hover';
					css([{ [SELECTOR]: { color: 'red' } }]);
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'keeps the diagnostic when a type wrapper obscures a nested style object',
				code: `
					import { css } from '@compiled/react';
					const SELECTOR = '&:hover';
					css({ root: ({ [SELECTOR]: { color: 'red' } }) satisfies object });
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'keeps the diagnostic at keyframe steps and visits their nested objects',
				code: `
					import { keyframes } from '@compiled/react';
					const SELECTOR = '&:hover';
					keyframes({ [SELECTOR]: { [SELECTOR]: { color: 'red' } } });
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves the diagnostic for a functional selector constant',
				code: `
					import { cssMap } from '@compiled/react';
					const NESTED_POPUP = '&:has([aria-expanded="true"][aria-haspopup="true"])';
					cssMap({ root: { [NESTED_POPUP]: { color: 'red' } } });
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves the diagnostic for an exported selector declaration',
				code: `
					import { css } from '@compiled/react';
					export const SELECTOR = '&:hover';
					css({ [SELECTOR]: { color: 'red' } });
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves the diagnostic for a separately exported selector',
				code: `
					import { css } from '@compiled/react';
					const SELECTOR = '&:hover';
					css({ [SELECTOR]: { color: 'red' } });
					export { SELECTOR as publicSelector };
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves the diagnostic before the initializer',
				code: `
					import { css } from '@compiled/react';
					css({ [SELECTOR]: { color: 'red' } });
					const SELECTOR = '&:hover';
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves a dynamic diagnostic for a reserved key',
				code: `
					import { css } from '@compiled/react';
					const SELECTOR = '__proto__';
					css({ [SELECTOR]: { color: 'red' } });
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves a dynamic diagnostic for variant map keys',
				code: `
					import { cssMap } from '@compiled/react';
					const SELECTOR = '&:hover';
					cssMap({ [SELECTOR]: { color: 'red' } });
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves a dynamic diagnostic for a shadowed name',
				code: `
					import { css } from '@compiled/react';
					const SELECTOR = '&:hover';
					function makeStyles(SELECTOR: string) {
					  return css({ [SELECTOR]: { color: 'red' } });
					}
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
			{
				name: 'preserves a dynamic diagnostic for a mutable binding',
				code: `
					import { css } from '@compiled/react';
					let SELECTOR = '&:hover';
					SELECTOR = '&:active';
					css({ [SELECTOR]: { color: 'red' } });
				`,
				errors: [{ messageId: 'no-dynamic-keys' }],
			},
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
