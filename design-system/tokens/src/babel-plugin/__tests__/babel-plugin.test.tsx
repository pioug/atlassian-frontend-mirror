import { type TransformOptions, transformSync } from '@babel/core';

import babelPlugin from '../plugin';

// Mock tokens exports to keep values stable
jest.mock('../../artifacts/token-names', () => {
	return {
		__esModule: true,
		default: {
			'test-token': '--test-token',
			'test-token-escape': '--test-token \\u{54} ${ ` \' " \u{54}',
			'test-token-shadow': '--test-token-shadow',
			'test-token-shadow-no-opacity': '--test-token-shadow-no-opacity',
			'space.075': '--ds-space-075',
			'space.100': '--ds-space-100',
			'radius.xsmall': '--ds-radius-xsmall',
			'font.heading.xlarge': '--ds-font-heading-xlarge',
			'motion.avatar.enter': '--ds-motion-avatar-enter',
			'motion.avatar.exit': '--ds-motion-avatar-exit',
		},
	};
});

jest.mock('../../artifacts/tokens-raw/atlassian-light', () => ({
	__esModule: true,
	default: [
		{ value: '#ffffff', cleanName: 'test-token' },
		{ value: '#000000', cleanName: 'test-token-escape' },
		{
			value: [
				{
					radius: 8,
					offset: { x: 0, y: 0 },
					color: '#091e423f',
					opacity: 0.16,
				},
				{
					radius: 1,
					offset: { x: 0, y: 0 },
					color: '#091e424f',
					opacity: 0.12,
				},
			],
			cleanName: 'test-token-shadow',
		},
		{
			value: [
				{
					radius: 8,
					offset: { x: 0, y: 0 },
					color: '#091e42',
					opacity: 0.25,
				},
				{
					radius: 1,
					offset: { x: 0, y: 0 },
					color: '#091e42',
					opacity: 0.31,
				},
			],
			cleanName: 'test-token-shadow-no-opacity',
		},
	],
}));

jest.mock('../../artifacts/tokens-raw/atlassian-spacing', () => ({
	__esModule: true,
	default: [
		{ value: '6px', cleanName: 'space.075' },
		{ value: '8px', cleanName: 'space.100' },
	],
}));

jest.mock('../../artifacts/tokens-raw/atlassian-shape', () => ({
	__esModule: true,
	default: [{ value: '2px', cleanName: 'radius.xsmall' }],
}));

jest.mock('../../artifacts/tokens-raw/atlassian-typography', () => ({
	__esModule: true,
	default: [
		{
			value:
				'"normal 500 35px/40px ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Ubuntu, system-ui, "Helvetica Neue", sans-serif"',
			cleanName: 'font.heading.xlarge',
		},
	],
}));

jest.mock('../../artifacts/tokens-raw/atlassian-motion', () => ({
	__esModule: true,
	default: [
		{
			value: {
				duration: 150,
				curve: 'cubic-bezier(0.6, 0, 0.8, 0.6)',
				keyframes: ['ScaleIn80', 'FadeIn'],
			},
			cleanName: 'motion.avatar.enter',
		},
		{
			value: {
				duration: 100,
				curve: 'cubic-bezier(0.32, 0, 0.67, 0)',
				keyframes: ['ScaleOut80', 'FadeOut'],
			},
			cleanName: 'motion.avatar.exit',
		},
	],
}));

interface TransformConfig {
	shouldUseAutoFallback?: boolean | null;
	shouldForceAutoFallback?: boolean | null;
	forceAutoFallbackExemptions?: string[];
	transformTemplateLiterals?: boolean;
	options?: TransformOptions;
	defaultTheme?: string;
}

const transform =
	({
		shouldUseAutoFallback = false,
		shouldForceAutoFallback = false,
		transformTemplateLiterals = false,
		forceAutoFallbackExemptions = [],
		options = {},
		defaultTheme = 'light',
	}: TransformConfig) =>
	(code: TemplateStringsArray | string): string => {
		const pluginOptions: any = {
			forceAutoFallbackExemptions,
			defaultTheme,
		};
		if (shouldUseAutoFallback !== null) {
			pluginOptions.shouldUseAutoFallback = shouldUseAutoFallback;
		}
		if (shouldForceAutoFallback !== null) {
			pluginOptions.shouldForceAutoFallback = shouldForceAutoFallback;
		}
		const plugins: any = [[babelPlugin, pluginOptions]];
		if (transformTemplateLiterals) {
			plugins.push('@babel/plugin-transform-template-literals');
		}

		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		const result = transformSync(typeof code === 'string' ? code : code[0], {
			configFile: false,
			babelrc: false,
			plugins: plugins,
			filename: 'foo.tsx',
			...options,
		});

		if (!result?.code) {
			throw new Error();
		}

		return result.code;
	};

describe('Tokens Babel Plugin', () => {
	let originalEnv: string | undefined;

	beforeEach(() => {
		originalEnv = process.env.TOKENS_SKIP_BABEL;
		process.env.TOKENS_SKIP_BABEL = 'false';
	});

	afterEach(() => {
		process.env.TOKENS_SKIP_BABEL = originalEnv;
	});

	it('converts 1-argument usage correctly when shouldUseAutoFallback set to false', () => {
		const actual = transform({})`
      import { token } from '@atlaskit/tokens';
      token('test-token');
    `;

		expect(actual).toEqual(`"var(--test-token)";`);
	});

	it('converts StringLiteral second argument', () => {
		const actual = transform({})`
        import { token } from '@atlaskit/tokens';
        token('test-token', 'blue');
      `;

		expect(actual).toEqual(`"var(--test-token, blue)";`);
	});

	it('removes empty StringLiteral second argument', () => {
		const noAutoFallback = transform({})`
        import { token } from '@atlaskit/tokens';
        token('test-token', '');
      `;

		// No fallback inserted if user passes in an empty string
		const autoFallback = transform({ shouldUseAutoFallback: true })`
        import { token } from '@atlaskit/tokens';
        token('test-token', '');
      `;

		expect(noAutoFallback).toEqual(`"var(--test-token)";`);
		expect(autoFallback).toEqual(`"var(--test-token)";`);
	});

	it('handles aliased imports', () => {
		const actual = transform({})`
        import { token as getToken } from '@atlaskit/tokens';
        getToken('test-token');
      `;

		expect(actual).toEqual(`"var(--test-token)";`);
	});

	it('transforms aliased token subpath imports and removes unused specifiers', () => {
		const actual = transform({})`
			import { token, token as getToken } from '@atlaskit/tokens/token';
			const first = token('test-token', getToken('test-token', 'blue'));
			const second = getToken('test-token');
		`;

		expect(actual).toEqual(`const first = \`var(--test-token, \${"var(--test-token, blue)"})\`;
const second = "var(--test-token)";`);
	});

	it('preserves subpath references and leaves shadowed functions untouched', () => {
		const actual = transform({})`
			import { token } from '@atlaskit/tokens/token';
			export { token };
			const first = token('test-token');
			function nested(token) { return token('test-token'); }
		`;

		expect(actual).toEqual(`import { token } from '@atlaskit/tokens/token';
export { token };
const first = "var(--test-token)";
function nested(token) {
  return token('test-token');
}`);
	});

	it('transforms both entrypoints while preserving unrelated subpath imports', () => {
		const actual = transform({})`
			import { token, setGlobalTheme } from '@atlaskit/tokens';
			import { token as getToken } from '@atlaskit/tokens/token';
			import '@atlaskit/tokens/custom-themes';
			const first = token('test-token', getToken('test-token', 'blue'));
		`;

		expect(actual).toEqual(`import { setGlobalTheme } from '@atlaskit/tokens';
import '@atlaskit/tokens/custom-themes';
const first = \`var(--test-token, \${"var(--test-token, blue)"})\`;`);
	});

	it.each(['@atlaskit/tokens/other', '@atlaskit/tokens-extra', '@atlaskit/token/tokens'])(
		'preserves named token imports from unsupported sources: %s',
		(source) => {
			const actual = transform({})(`import { token } from '${source}'; token('missing-token');`);

			expect(actual).toEqual(`import { token } from '${source}';
token('missing-token');`);
		},
	);

	it('refreshes references after replacing multiple aliases and nested fallback calls', () => {
		const actual = transform({})`
			import { token, token as getToken } from '@atlaskit/tokens';
			const first = token('test-token', getToken('test-token', 'blue'));
			const second = getToken('test-token');
		`;
		expect(actual).toEqual(`const first = \`var(--test-token, \${"var(--test-token, blue)"})\`;
const second = "var(--test-token)";`);
	});

	it('keeps escaped references and ignores shadowed token bindings when batching updates', () => {
		const actual = transform({})`
			import { token } from '@atlaskit/tokens';
			const saved = token;
			const first = token('test-token');
			function nested(token) { return token('test-token'); }
			const second = token('test-token', 'blue');
		`;
		expect(actual).toEqual(`import { token } from '@atlaskit/tokens';
const saved = token;
const first = "var(--test-token)";
function nested(token) {
  return token('test-token');
}
const second = "var(--test-token, blue)";`);
	});

	it('removes references in overridden fallbacks without validating discarded calls', () => {
		const actual = transform({ shouldForceAutoFallback: true })`
			import { token, token as getToken } from '@atlaskit/tokens';
			const first = token('test-token', getToken('missing-token'));
			const second = token('test-token', () => getToken());
		`;

		expect(actual).toEqual(`const first = "var(--test-token, #ffffff)";
const second = "var(--test-token, #ffffff)";`);
	});

	it('removes unused aliases across imports while preserving exported references and other exports', () => {
		const actual = transform({})`
			import { token, setGlobalTheme } from '@atlaskit/tokens';
			import { token as getToken } from '@atlaskit/tokens';
			export { getToken };
			const first = token('test-token', getToken('test-token', 'blue'));
		`;

		expect(actual).toEqual(`import { setGlobalTheme } from '@atlaskit/tokens';
import { token as getToken } from '@atlaskit/tokens';
export { getToken };
const first = \`var(--test-token, \${"var(--test-token, blue)"})\`;`);
	});

	it("does nothing if there's no import of @atlaskit/tokens", () => {
		const actual = transform({})("token('test-token', color.blue);");

		expect(actual).toEqual("token('test-token', color.blue);");
	});

	it.each([
		"import '@atlaskit/tokens';",
		"import {} from '@atlaskit/tokens';",
		"import '@atlaskit/tokens/token';",
		"import {} from '@atlaskit/tokens/token';",
	])('removes imports without specifiers when there is no named token import: %s', (input) => {
		const actual = transform({})(`${input}\nconst untouched = true;`);
		expect(actual).toEqual('const untouched = true;');
	});

	it('removes bare and empty token imports while preserving other imports and calls', () => {
		const actual = transform({})`
			import '@atlaskit/tokens';
			import {} from '@atlaskit/tokens';
			import { setGlobalTheme } from '@atlaskit/tokens';
			import 'other-package';
			setGlobalTheme({ colorMode: 'light' });
		`;

		expect(actual).toEqual(`import { setGlobalTheme } from '@atlaskit/tokens';
import 'other-package';
setGlobalTheme({
  colorMode: 'light'
});`);
	});

	it('preserves imports and calls when only other token exports are imported', () => {
		const actual = transform({})`
			import { setGlobalTheme } from '@atlaskit/tokens';
			setGlobalTheme({ colorMode: 'light' });
			function token(value) { return value; }
			token('test-token');
		`;

		expect(actual).toEqual(`import { setGlobalTheme } from '@atlaskit/tokens';
setGlobalTheme({
  colorMode: 'light'
});
function token(value) {
  return value;
}
token('test-token');`);
	});

	it("doesn't remove tokens import if there are still usages left", () => {
		const actual = transform({})`
        import { token } from '@atlaskit/tokens';
        a = token;
        token('test-token', 'blue');
      `;

		expect(actual).toEqual(`import { token } from '@atlaskit/tokens';
a = token;
"var(--test-token, blue)";`);
	});

	it('converts expression second arguments', () => {
		const actual = transform({})`
        import { token } from '@atlaskit/tokens';
        token('test-token', \`\${color.blue}\`);
        token('test-token', color.blue);
        token('test-token', condition ? "blue" : color.red );
        token('test-token', getColor());
      `;

		expect(actual).toEqual(`\`var(--test-token, \${\`\${color.blue}\`})\`;
\`var(--test-token, \${color.blue})\`;
\`var(--test-token, \${condition ? "blue" : color.red})\`;
\`var(--test-token, \${getColor()})\`;`);
	});

	it('converts escape characters correctly', () => {
		const actual = transform({})`
        import { token } from '@atlaskit/tokens';
        token('test-token-escape', color.blue);
        token('test-token-escape');
      `;

		expect(actual).toEqual(`\`var(--test-token \\\\u{54} \\\${ \\\` ' " T, \${color.blue})\`;
"var(--test-token \\\\u{54} \${ \` ' \\" T)";`);
	});

	// If the token name has escape characters they should make it into the final result
	it('works correctly with template literal conversion', () => {
		const actual = transform({ shouldUseAutoFallback: false, transformTemplateLiterals: true })`
        import { token } from '@atlaskit/tokens';
        token('test-token', \`\${color.blue}\`);
        token('test-token', color.blue);
        token('test-token', condition ? "blue" : color.red );
        token('test-token', getColor());
        token('test-token-escape', color.blue);
        token('test-token-escape');
      `;

		expect(actual).toEqual(`"var(--test-token, ".concat("".concat(color.blue), ")");
"var(--test-token, ".concat(color.blue, ")");
"var(--test-token, ".concat(condition ? "blue" : color.red, ")");
"var(--test-token, ".concat(getColor(), ")");
"var(--test-token \\\\u{54} \${ \` ' \\" T, ".concat(color.blue, ")");
"var(--test-token \\\\u{54} \${ \` ' \\" T)";`);
	});

	it('throws if token does not exist', () => {
		expect(
			() => transform({})`
        import { token } from '@atlaskit/tokens';
        token('this.token.does.not.exist');
      `,
		).toThrow("token 'this.token.does.not.exist' does not exist");
	});

	it('throws on empty token() call', () => {
		expect(
			() => transform({})`
        import { token } from '@atlaskit/tokens';
        token();
      `,
		).toThrow('token() requires at least one argument');
	});

	it('throws on non-string token argument', () => {
		expect(
			() => transform({})`
        import { token } from '@atlaskit/tokens';
        token(()=>{}, color.blue, color.red);
      `,
		).toThrow('token() must have a string literal as the first argument');
	});

	it('throws on too many arguments', () => {
		expect(
			() => transform({})`
        import { token } from '@atlaskit/tokens';
        token('test-token', color.blue, color.red);
      `,
		).toThrow('token() does not accept 3 arguments');
	});

	it('correctly handles assorted usages', () => {
		const actual = transform({})`
        import { token } from '@atlaskit/tokens';
        componentStyles = css({
          color: token('test-token'),
          color: \`\${token('test-token')}\`,
        });
      `;

		expect(actual).toEqual(`componentStyles = css({
  color: "var(--test-token)",
  color: \`\${"var(--test-token)"}\`
});`);
	});

	it('correctly handles nested scopes', () => {
		const actual = transform({})`
import { token } from '@atlaskit/tokens';
const getStyles = css => css\`
  \${true && \`color: \${token('test-token')}\`}
\`;
    `;

		expect(actual).toEqual(`const getStyles = css => css\`
  \${true && \`color: \${"var(--test-token)"}\`}
\`;`);
	});

	it('Ignores token functions from other packages', () => {
		const actual = transform({})`
        import { token } from 'foobar';
        token('test-token');
      `;

		expect(actual).toEqual(`import { token } from 'foobar';
token('test-token');`);
	});

	it('Ignores token functions in node_modules directories', () => {
		const actual = transform({
			shouldUseAutoFallback: false,
			transformTemplateLiterals: false,
			options: {
				filename: 'node_modules/foo/bar.tsx',
			},
		})`
        import { token } from '@atlaskit/tokens';
        token('test-token');
      `;

		expect(actual).toEqual(`import { token } from '@atlaskit/tokens';
token('test-token');`);
	});

	it('Ignores token functions in nested node_modules directories', () => {
		const actual = transform({
			shouldUseAutoFallback: false,
			transformTemplateLiterals: false,
			options: {
				filename: 'packages/foo/node_modules/bar/bar.tsx',
			},
		})`
        import { token } from '@atlaskit/tokens';
        token('test-token');
      `;

		expect(actual).toEqual(`import { token } from '@atlaskit/tokens';
token('test-token');`);
	});

	it('formats box shadow fallback styles correctly when opacity is included in hex value', () => {
		const actual = transform({ shouldUseAutoFallback: true })`
        import { token } from '@atlaskit/tokens';
        token('test-token-shadow');
      `;

		expect(actual).toEqual(
			`"var(--test-token-shadow, 0px 0px 8px #091e423f, 0px 0px 1px #091e424f)";`,
		);
	});

	it('formats box shadow fallback styles correctly when opacity is NOT included in hex value', () => {
		const actual = transform({ shouldUseAutoFallback: true })`
        import { token } from '@atlaskit/tokens';
        token('test-token-shadow-no-opacity');
      `;

		expect(actual).toEqual(
			`"var(--test-token-shadow-no-opacity, 0px 0px 8px #091e4240, 0px 0px 1px #091e424f)";`,
		);
	});

	describe('shouldUseAutoFallback === true', () => {
		it('converts 1-argument usage correctly when shouldUseAutoFallback set to true', () => {
			const actual = transform({ shouldUseAutoFallback: true })`
        import { token } from '@atlaskit/tokens';
        token('test-token');
      `;

			expect(actual).toEqual(`"var(--test-token, #ffffff)";`);
		});
	});

	describe('shouldForceAutoFallback === true', () => {
		it('should override manual fallback usage', () => {
			const actual = transform({ shouldForceAutoFallback: true })`
				import { token } from '@atlaskit/tokens';
				token('test-token', 'red');
			`;

			expect(actual).toEqual(`"var(--test-token, #ffffff)";`);
		});

		it('converts 1-argument usage correctly', () => {
			const actual = transform({ shouldForceAutoFallback: true })`
        import { token } from '@atlaskit/tokens';
        token('test-token');
      `;

			expect(actual).toEqual(`"var(--test-token, #ffffff)";`);
		});

		it('converts expression second arguments', () => {
			const actual = transform({ shouldForceAutoFallback: true })`
        import { token } from '@atlaskit/tokens';
        token('test-token', \`\${color.blue}\`);
        token('test-token', color.blue);
        token('test-token', condition ? "blue" : color.red );
        token('test-token', getColor());
      `;

			expect(actual).toEqual(`"var(--test-token, #ffffff)";
"var(--test-token, #ffffff)";
"var(--test-token, #ffffff)";
"var(--test-token, #ffffff)";`);
		});

		it('should not override manual fallback usage for radius tokens', () => {
			const actual = transform({ shouldForceAutoFallback: true })`
				import { token } from '@atlaskit/tokens';
				token('radius.xsmall', '900px');
			`;

			expect(actual).toEqual(`"var(--ds-radius-xsmall, 900px)";`);
		});

		it('should not override manual fallback usage for exempted tokens', () => {
			const actual = transform({
				shouldForceAutoFallback: true,
				forceAutoFallbackExemptions: ['font'],
			})`
				import { token } from '@atlaskit/tokens';
				token('font.heading.xlarge', 'Comic Sans MS');
			`;

			expect(actual).toEqual(`"var(--ds-font-heading-xlarge, Comic Sans MS)";`);
		});

		it('should override manual fallback usage for non-exempted tokens', () => {
			const actual = transform({
				shouldForceAutoFallback: true,
				forceAutoFallbackExemptions: ['color'],
			})`
				import { token } from '@atlaskit/tokens';
				token('font.heading.xlarge', 'Comic Sans MS');
			`;

			expect(actual).toEqual(
				`"var(--ds-font-heading-xlarge, \\"normal 500 35px/40px ui-sans-serif, -apple-system, BlinkMacSystemFont, \\"Segoe UI\\", Ubuntu, system-ui, \\"Helvetica Neue\\", sans-serif\\")";`,
			);
		});
	});

	describe('Non-color themes (spacing, typography, shape)', () => {
		it('converts 1-argument usage correctly when shouldUseAutoFallback set to false', () => {
			const actual = transform({})`
      import { token } from '@atlaskit/tokens';
      token('space.075');
    `;

			expect(actual).toEqual(`"var(--ds-space-075)";`);
		});

		it('converts 1-argument usage correctly when shouldUseAutoFallback set to true', () => {
			const actual = transform({
				shouldUseAutoFallback: true,
				transformTemplateLiterals: false,
				defaultTheme: 'light',
			})`
        import { token } from '@atlaskit/tokens';
        token('space.075');
        token('space.100');
        token('radius.xsmall');
        token('font.heading.xlarge');
      `;

			expect(actual).toEqual(`"var(--ds-space-075, 6px)";
"var(--ds-space-100, 8px)";
"var(--ds-radius-xsmall, 2px)";
"var(--ds-font-heading-xlarge, \\"normal 500 35px/40px ui-sans-serif, -apple-system, BlinkMacSystemFont, \\"Segoe UI\\", Ubuntu, system-ui, \\"Helvetica Neue\\", sans-serif\\")";`);
		});
	});

	describe('Motion tokens', () => {
		it('converts motion token 1-argument usage correctly when shouldUseAutoFallback set to false', () => {
			const actual = transform({})`
      import { token } from '@atlaskit/tokens';
      token('motion.avatar.enter');
    `;

			expect(actual).toEqual(`"var(--ds-motion-avatar-enter)";`);
		});

		it('converts motion token with 1-argument usage correctly when shouldUseAutoFallback set to true', () => {
			const actual = transform({
				shouldUseAutoFallback: true,
				transformTemplateLiterals: false,
				defaultTheme: 'light',
			})`
        import { token } from '@atlaskit/tokens';
        token('motion.avatar.enter');
        token('motion.avatar.exit');
      `;

			expect(actual)
				.toEqual(`"var(--ds-motion-avatar-enter, 150ms cubic-bezier(0.6, 0, 0.8, 0.6) ScaleIn80, 150ms cubic-bezier(0.6, 0, 0.8, 0.6) FadeIn)";
"var(--ds-motion-avatar-exit, 100ms cubic-bezier(0.32, 0, 0.67, 0) ScaleOut80, 100ms cubic-bezier(0.32, 0, 0.67, 0) FadeOut)";`);
		});

		it('converts motion token with StringLiteral second argument', () => {
			const actual = transform({})`
        import { token } from '@atlaskit/tokens';
        token('motion.avatar.enter', '150ms ease-out');
      `;

			expect(actual).toEqual(`"var(--ds-motion-avatar-enter, 150ms ease-out)";`);
		});

		it('converts motion token with expression second argument', () => {
			const actual = transform({})`
        import { token } from '@atlaskit/tokens';
        token('motion.avatar.enter', customDuration);
      `;

			expect(actual).toEqual(`\`var(--ds-motion-avatar-enter, \${customDuration})\`;`);
		});
	});

	describe('default option values', () => {
		it('shouldUseAutoFallback: defaults to true when not specified', () => {
			// null means the option is not passed to the underlying plugin
			const actual = transform({ shouldUseAutoFallback: null })`
				import { token } from '@atlaskit/tokens';
				token('test-token');
			`;
			// shouldUseAutoFallback true means fallback is inserted
			expect(actual).toEqual(`"var(--test-token, #ffffff)";`);
		});

		it('shouldForceAutoFallback: defaults to true when not specified', () => {
			// null means the option is not passed to the underlying plugin
			const actual = transform({ shouldForceAutoFallback: null })`
				import { token } from '@atlaskit/tokens';
				token('test-token', 'red');
			`;
			// shouldForceAutoFallback true means manual fallback is overridden
			expect(actual).toEqual(`"var(--test-token, #ffffff)";`);
		});
	});
});

describe('Tokens Babel Plugin with TOKENS_SKIP_BABEL=true', () => {
	let originalEnv: string | undefined;

	beforeEach(() => {
		originalEnv = process.env.TOKENS_SKIP_BABEL;
		process.env.TOKENS_SKIP_BABEL = 'true';
	});

	afterEach(() => {
		process.env.TOKENS_SKIP_BABEL = originalEnv;
	});

	it('skips transformation when TOKENS_SKIP_BABEL is true', () => {
		const actual = transform({})`
      import { token } from '@atlaskit/tokens';
      token('test-token');
    `;

		expect(actual).toEqual(`import { token } from '@atlaskit/tokens';
token('test-token');`);
	});
});
