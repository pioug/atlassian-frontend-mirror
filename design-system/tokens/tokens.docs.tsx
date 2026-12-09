import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	utilities: [
		{
			kind: 'function',
			name: 'token',
			description:
				'Design tokens provide consistent, semantic values for colors, spacing, typography, motion, and other design properties across the Atlassian Design System. Use tokens instead of hardcoded values to ensure consistency and proper theming.',
			status: 'general-availability',
			import: {
				name: 'token',
				package: '@atlaskit/tokens',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'AVOID hardcoding any CSS values where a token exists for that type; in many cases you may be forced to use a token',
				'Use the `token()` function with CSS-in-JS',
				'Use semantic token names for better maintainability',
			],
			accessibilityGuidelines: [
				'Use color tokens to ensure proper contrast ratios',
				'Test color combinations for accessibility compliance',
				'Use semantic color names (success, warning, danger) for better meaning',
			],
			examples: [
				{
					name: 'Apply design tokens in Compiled styles',
					description:
						'Apply surface, border, text, typography, and spacing tokens together in one style definition.',
					source: `${__dirname}/examples/ai/basic.tsx`,
				},
			],
			keywords: [
				'token',
				'design',
				'system',
				'color',
				'motion',
				'spacing',
				'typography',
				'radius',
				'theme',
				'css',
				'style',
				'variable',
			],
			categories: ['tokens'],
		},
	],
};

export default documentation;
