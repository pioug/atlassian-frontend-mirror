import type { Rule } from 'eslint';
import outdent from 'outdent';

// @ts-ignore
import { ruleTester } from '@atlassian/eslint-utils';

import rule from '../index';
import { tests as css } from './_css';
import { tests as cssMap } from './_css-map';
import { tests as keyframes } from './_keyframes';
import { tests as styled } from './_styled';

const shapeError =
	'Replace raw radius/border-width values with token() from @atlaskit/tokens, choosing radius.* or the border.width family for the intended shape.';

ruleTester.run('use-tokens-shape', rule, {
	valid: [
		...css.valid,
		...cssMap.valid,
		...keyframes.valid,
		...styled.valid,
		outdent`
			// fast-path bailout: non-style object with shape property and no style calls in file
			const config = {
				borderRadius: '8px',
				borderWidth: '1px',
				outlineWidth: '1px',
			};
		`,
		outdent`
			// non-style CallExpression in a file that also has css() calls
			import { css } from '@compiled/react';

			const styles = css({ color: 'red' });
			const other = createConfig({
				borderRadius: '8px',
				borderWidth: '1px',
			});
		`,
	],
	invalid: [
		...css.invalid,
		...cssMap.invalid,
		...keyframes.invalid,
		...styled.invalid,
		{
			code: outdent`
				// handles styled2 calls
				import { token } from '@atlaskit/tokens';
				import { styled2 } from '@compiled/react';

				const Box = styled2.div({
					borderRadius: '8px',
					outlineWidth: '1px',
				});
			`,
			output: outdent`
				// handles styled2 calls
				import { token } from '@atlaskit/tokens';
				import { styled2 } from '@compiled/react';

				const Box = styled2.div({
					borderRadius: token('radius.large'),
					outlineWidth: token('border.width'),
				});
			`,
			errors: [shapeError, shapeError],
		},
		{
			code: outdent`
				// handles computed styled member expression
				import { styled } from '@compiled/react';

				const Box = styled['div']({
					borderBlockWidth: '1px',
				});
			`,
			output: outdent`
				// handles computed styled member expression
				import { token } from '@atlaskit/tokens';
				import { styled } from '@compiled/react';

				const Box = styled['div']({
					borderBlockWidth: token('border.width'),
				});
			`,
			errors: [shapeError],
		},
		{
			code: outdent`
				// soundness: unicode escape in style callee identifier
				const styles = \u0063ss({
					borderRadius: '8px',
				});
			`,
			output: outdent`
				// soundness: unicode escape in style callee identifier
				import { token } from '@atlaskit/tokens';
				const styles = \u0063ss({
					borderRadius: token('radius.large'),
				});
			`,
			errors: [shapeError],
		},
		{
			code: outdent`
				// soundness: escape sequence in string literal property key
				import { css } from '@compiled/react';

				const styles = css({
					'border\\x52adius': '8px',
				});
			`,
			output: outdent`
				// soundness: escape sequence in string literal property key
				import { token } from '@atlaskit/tokens';
				import { css } from '@compiled/react';

				const styles = css({
					'border\\x52adius': token('radius.large'),
				});
			`,
			errors: [shapeError],
		},
		{
			code: outdent`
				// nested same-kind style calls only report each property once
				import { token } from '@atlaskit/tokens';
				import { css } from '@compiled/react';

				const styles = css({
					nested: css({
						borderRadius: '8px',
					}),
					borderWidth: '1px',
				});
			`,
			output: outdent`
				// nested same-kind style calls only report each property once
				import { token } from '@atlaskit/tokens';
				import { css } from '@compiled/react';

				const styles = css({
					nested: css({
						borderRadius: token('radius.large'),
					}),
					borderWidth: token('border.width'),
				});
			`,
			errors: [shapeError, shapeError],
		},
		{
			code: outdent`
				// nested different-kind style calls preserve selector parity
				import { css, styled } from '@compiled/react';

				const Box = styled.div(css({ borderRadius: '8px' }));
			`,
			output: outdent`
				// nested different-kind style calls preserve selector parity
				import { token } from '@atlaskit/tokens';
				import { css, styled } from '@compiled/react';

				const Box = styled.div(css({ borderRadius: token('radius.large') }));
			`,
			errors: [shapeError, shapeError],
		},
		{
			code: outdent`
				// computed property key containing an object inside a style call
				import { css } from '@compiled/react';

				const styles = css({
					[getSelector({ borderRadius: '8px' })]: {
						color: 'red',
					},
				});
			`,
			output: outdent`
				// computed property key containing an object inside a style call
				import { token } from '@atlaskit/tokens';
				import { css } from '@compiled/react';

				const styles = css({
					[getSelector({ borderRadius: token('radius.large') })]: {
						color: 'red',
					},
				});
			`,
			errors: [shapeError],
		},
	],
});

describe('use-tokens-shape fast-path createOnce', () => {
	const createOnce = (
		rule as Rule.RuleModule & {
			createOnce: (context: Rule.RuleContext) => { before: () => boolean };
		}
	).createOnce;

	it('bails out via before() when a file lacks style calls or shape properties', () => {
		let currentText = '';
		const context = {
			sourceCode: {
				get text() {
					return currentText;
				},
			},
		} as unknown as Rule.RuleContext;

		const listener = createOnce(context);

		currentText = `const x = { borderRadius: '8px' };`;
		expect(listener.before()).toBe(false);

		currentText = `import { css } from '@compiled/react'; const s = css({ color: 'red' });`;
		expect(listener.before()).toBe(false);

		currentText = `import { css } from '@compiled/react'; const s = css({ borderRadius: '8px' });`;
		expect(listener.before()).toBe(true);

		currentText = `const s = \\u0063ss({ 'border\\x52adius': '8px' });`;
		expect(listener.before()).toBe(true);
	});
});
