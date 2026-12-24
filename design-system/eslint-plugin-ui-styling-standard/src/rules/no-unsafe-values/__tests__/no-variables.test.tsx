import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

typescriptEslintTester.run(
	'no-unsafe-values',
	// @ts-expect-error
	rule,
	{
		valid: [
			{
				name: 'finite arithmetic and satisfies on local immutable numbers',
				code: `
          import { css } from '@compiled/react';

          const grid = 1 + 7;
          const day = grid * 2.5;
          const count = 7 satisfies number;
          const week = (8 * 15.75) satisfies number;
          const stripe = (42 as const) / 8;
          const offset = -(day % count) + stripe ** 2;
          const styles = css({
            height: day,
            minHeight: \`\${week}px\`,
            width: \`\${2 * count + stripe}px\`,
            marginTop: offset,
            marginBottom: +offset,
          });
        `,
			},
			{
				name: 'checked local constants use the same call and template rules as inline values',
				code: `
          import { css } from '@compiled/react';
          import { token } from '@atlaskit/tokens';

          const size = 24;
          const width = \`\${size}px\` as const;
          const gap = token('space.100') satisfies string;
          const styles = css({ width, gap });
        `,
			},
			{
				name: 'identifier resolves to string literal',
				code: `
          import { css } from '@compiled/react';

          const margin = '5px';
          const styles = css({
            margin
          })
				`,
			},
			{
				name: 'constant resolves to a literal inside checked type expressions',
				code: `
          import { css } from '@compiled/react';

          const width = 24 as const;
          const height = 24 satisfies typeof width;
          const color = 'red' as const;
          const styles = css({ width, height, color });
        `,
			},
			{
				name: 'identifier resolves to a literal wrapped in a satisfies expression',
				code: `
          import { css } from '@compiled/react';
          import type { Height } from './types';

          const height = 56 as const satisfies Height;
          const styles = css({
            height,
          });
        `,
			},
			{
				name: 'identifier resolves to a template string with allowed values as interpolations',
				code: `
          import styled from '@emotion/styled';

          import { N30A } from '@atlaskit/theme/colors';
          import { token } from '@atlaskit/tokens';

          const borderStyle: string = \`2px solid \${token('color.border', N30A)}\`;

          export const HorizontalDivider = styled.hr({
            borderBottom: borderStyle,
          });
        `,
			},
		],
		invalid: [
			...[
				['imported value', "import { width } from './width'; const size = width * 2;"],
				['mutable binding', 'let width = 8; width = 12; const size = width * 2;'],
				['mutable initializer', 'let size = 8 * 2;'],
				['runtime call', 'const size = getWidth() * 2;'],
				['object access', 'const size = dimensions.width * 2;'],
				['non-finite result', 'const size = 1 / 0;'],
				['self-reference', 'const size = size + 1;'],
				['forward reference', 'const size = width * 2; const width = 8;'],
				['coercion', "const size = '8' * 2;"],
				[
					'unchecked cast inside satisfies',
					'const size = ((8 * 2) as number) satisfies number;',
					'no-unsafe-type-assertions',
				],
				['satisfies any', 'const size = (8 * 2) satisfies any;', 'no-unsafe-type-assertions'],
				[
					'satisfies unknown',
					'const size = (8 * 2) satisfies unknown;',
					'no-unsafe-type-assertions',
				],
				[
					'unknown union',
					'const size = (8 * 2) satisfies number | unknown;',
					'no-unsafe-type-assertions',
				],
				['any on a literal', 'const size = 16 satisfies any;', 'no-unsafe-type-assertions'],
				['unknown on a literal', 'const size = 16 satisfies unknown;', 'no-unsafe-type-assertions'],
				[
					'unchecked cast on a literal',
					'const size = (16 as number) satisfies number;',
					'no-unsafe-type-assertions',
				],
			].map(([name, declaration, messageId = 'no-variables']) => ({
				name: `arithmetic with ${name} is blocked`,
				code: `
          import { css } from '@compiled/react';

          ${declaration}
          const styles = css({ width: size });
        `,
				errors: [{ messageId }],
			})),
			{
				name: 'direct unary operations on non-static operands are blocked',
				code: `
          import { css } from '@compiled/react';
          import { width } from './width';

          const styles = css({
            marginTop: -width,
            marginBottom: +getOffset(),
          });
        `,
				errors: [{ messageId: 'no-unsafe-values' }, { messageId: 'no-unsafe-values' }],
			},
			{
				name: 'direct values with unchecked annotations are blocked',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            width: 16 satisfies any,
            height: (8 * 2) satisfies unknown,
            marginTop: (16 as number) satisfies number,
            marginBottom: (undefined as string | undefined) satisfies string | undefined,
          });
        `,
				errors: [
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-unsafe-type-assertions' },
				],
			},
			{
				name: 'only immutable simple bindings with checked initializers are accepted',
				code: `
          import { css } from '@compiled/react';
          import { getWidth } from './dimensions';

          let height = 24;
          height = getWidth();
          let minHeight = 24 satisfies number;
          minHeight = getWidth();
          const width = getWidth() satisfies number;
          const maxWidth = 24 as number;
          const size = 24 satisfies any;
          const { minWidth } = 24 as unknown as { minWidth: number };
          const styles = css({ height, minHeight, width, maxWidth, size, minWidth });
        `,
				errors: [
					{ messageId: 'no-variables' },
					{ messageId: 'no-variables' },
					{ messageId: 'no-function-calls' },
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-variables' },
				],
			},
			{
				name: 'unchecked annotations on string constants are blocked',
				code: `
          import { css } from '@compiled/react';

          const color = 'red' satisfies any;
          const backgroundColor = 'blue' satisfies unknown;
          const borderColor = ('green' as string) satisfies string;
          const styles = css({ color, backgroundColor, borderColor });
        `,
				errors: [
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-unsafe-type-assertions' },
					{ messageId: 'no-unsafe-type-assertions' },
				],
			},
			{
				name: 'undefined wrapped in a satisfies expression is blocked',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            margin: undefined satisfies string | undefined
          })
        `,
				errors: [{ messageId: 'no-variables' }],
			},
			{
				name: 'undefined is blocked',
				code: `
          import { css } from '@compiled/react';

          const styles = css({
            margin: undefined
          })
        `,
				errors: [{ messageId: 'no-variables' }],
			},
			{
				name: 'undefined is still blocked even if it has been shadowed',
				code: `
          import { css } from '@compiled/react';
          import { someBlockedValue as undefined } from 'my-package';

          const styles = css({
            margin: undefined
          })
        `,
				errors: [{ messageId: 'no-variables' }],
			},
			{
				name: 'anon function in variable as value',
				code: `
          import { css } from '@compiled/react';

          const myFunction = function() {
            return '5px';
          }

          const styles = css({
            height: myFunction,
          });
        `,
				errors: [{ messageId: 'no-variables' }],
			},
			{
				name: 'arrow function in variable as value',
				code: `
          import { css } from '@compiled/react';

          const myFunction = () => '5px';

          const styles = css({
            height: myFunction,
          });
        `,
				errors: [{ messageId: 'no-variables' }],
			},
			{
				name: 'function in variable as value',
				code: `
          import { css } from '@compiled/react';

          function myFunction() {
            return '5px';
          }

          const styles = css({
            height: myFunction,
          });
        `,
				errors: [{ messageId: 'no-variables' }],
			},
			{
				name: 'variable in array argument',
				code: `
          import { css } from '@compiled/react';

          function myFunction() {
            return '5px';
          }

          const styles = css([
            { height: myFunction },
          ]);
        `,
				errors: [{ messageId: 'no-variables' }],
			},
		],
	},
);
