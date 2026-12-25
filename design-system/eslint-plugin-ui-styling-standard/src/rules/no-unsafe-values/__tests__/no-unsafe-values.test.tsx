import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

typescriptEslintTester.run(
	'no-unsafe-values',
	// @ts-expect-error
	rule,
	{
		valid: [
			{
				name: 'checked assertions on whole css style objects',
				code: `
          import { css } from '@compiled/react';
          css({ width: 24 } as const);
          css({ width: 24 } satisfies { width: number });
        `,
			},
			{
				name: 'literal values wrapped in satisfies expressions',
				code: `
          import { cssMap } from '@atlaskit/css';
          import type { Layers } from '@atlaskit/theme/types';

          const styles = cssMap({
            root: {
              zIndex: 510 as const satisfies Layers['modal'],
            },
          });
        `,
			},
			{
				name: 'const assertions and checked satisfies expressions on static style values',
				filename: 'styles.ts',
				code: `
          import { cssMap } from '@compiled/react';

          const size = 20;
          const styles = cssMap({
            root: {
              width: 24 as const,
              height: 20 satisfies typeof size,
              minWidth: 16 satisfies number,
            },
          });
        `,
			},
			{
				name: 'literal values',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            height: '5px',
            opacity: 1
          });
        `,
			},
			{
				name: 'variables referencing literal values',
				code: `
          import { css } from '@compiled/react';

          const height = '5px';
          const opacity = 1;
          const styles = css({
            height,
            opacity
          });
        `,
			},
			{
				name: 'template strings interpolating safe values',
				code: `
          import { css } from '@compiled/react';

          const height = 5;
          const paddingBlock = 10;
          const paddingInline = 10;

          const styles = css({
            height: \`\${height}px\`,
            padding: \`\${paddingBlock}px \${paddingInline}px\`
          });
        `,
			},
			{
				name: 'base component',
				code: `
          import { styled } from '@compiled/react';
          import { BaseComponent } from './base-component';

          styled(BaseComponent)({});
        `,
			},
			{
				name: 'Emotion styled default import aliased as css',
				code: `
					import css from '@emotion/styled';
					import { BaseComponent } from './base-component';

					css(BaseComponent)({ color: 'red' });
				`,
			},
			{
				name: 'binary operations are allowed',
				code: `
          import { css } from '@compiled/react';

          const ITEM_HEIGHT = 40;

          const styles = css({
            height: ITEM_HEIGHT,
            width: ITEM_HEIGHT * 2,
            marginBottom: ITEM_HEIGHT + 123,
          });
        `,
			},
		],
		invalid: [
			...[
				'24 as any',
				'24 as unknown',
				'24 as number',
				"'right' as 'right'",
				"'not-right' as 'right'",
				'24 satisfies any',
				'24 satisfies (any | number)',
				'24 satisfies (any & number)',
				'24 satisfies unknown',
				'24 satisfies (unknown | number)',
				'24 satisfies (unknown & number)',
				'(24 as any) satisfies number',
				'(24 as const) satisfies any',
				'(24 as const)!',
				'<number>24',
			].map((value) => ({
				name: `reports unchecked style value: ${value}`,
				filename: 'styles.ts',
				code: `import { css } from '@compiled/react'; css({ width: ${value} });`,
				errors: [{ messageId: 'no-unsafe-type-assertions' }],
			})),

			{
				name: 'checked assertions cannot hide runtime values inside css arguments',
				code: `
          import { css } from '@compiled/react';
          import { getWidth } from './sizes';
          css({ width: getWidth() } as const);
        `,
				errors: [{ messageId: 'no-function-calls' }],
			},
			{
				name: 'Compiled requires bare object literals for cssMap and its variants',
				code: `
          import { cssMap } from '@atlaskit/css';
          cssMap({ root: { width: 24 } } as const);
          cssMap({ root: { width: 24 } as const });
        `,
				errors: [{ messageId: 'no-unsafe-values' }, { messageId: 'no-unsafe-values' }],
			},

			{
				name: 'checked satisfies expressions cannot make runtime values static',
				code: `
          import { css } from '@compiled/react';
          import { dimensions, getHeight } from './sizes';

          const styles = css({
            width: dimensions.width satisfies number,
            height: getHeight() satisfies number,
          });
        `,
				errors: [{ messageId: 'no-object-access' }, { messageId: 'no-function-calls' }],
			},
		],
	},
);
