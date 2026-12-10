import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'AtlassianIcon',
			description: 'A component for displaying the Atlassian icon.',
			status: 'general-availability',
			import: {
				name: 'AtlassianIcon',
				package: '@atlaskit/logo/atlassian-icon',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for Atlassian brand representation',
				'Choose appropriate icon variants',
				'Consider icon sizing and placement',
				'Maintain brand consistency',
			],
			accessibilityGuidelines: [
				'Provide appropriate alt text for the icon',
				'Ensure icon visibility and contrast',
				'Consider icon sizing and placement',
				'Use appropriate icon variants',
			],
			examples: [
				{
					name: 'Atlassian Icon',
					description: 'Atlassian Icon example',
					source: `${__dirname}/examples/ai/atlassian-icon.tsx`,
				},
			],
			keywords: ['logo', 'brand', 'atlassian', 'identity', 'header'],
			categories: ['brand'],
		},
	],
	utilities: [
		{
			kind: 'function',
			name: 'getIconLoader',
			description:
				'Returns a function that dynamically imports the Atlassian app icon for a canonical kebab-case slug, or null when the slug is unknown.',
			status: 'early-access',
			import: {
				name: 'getIconLoader',
				package: '@atlaskit/logo/app-icon-loaders',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			signature: 'getIconLoader(name: string): LogoImporter | null',
			usageGuidelines: [
				'Use only when the app icon is known at runtime; use the static per-icon entry points when it is known at build time.',
				'Pass canonical kebab-case slugs from iconNames and handle the null result for unknown slugs.',
			],
			keywords: ['logo', 'app', 'icon', 'loader', 'dynamic', 'lazy', 'runtime'],
			categories: ['images', 'icons'],
		},
		{
			kind: 'constant',
			name: 'iconNames',
			description:
				'The canonical kebab-case slugs of the Atlassian app icons that getIconLoader can resolve.',
			status: 'early-access',
			import: {
				name: 'iconNames',
				package: '@atlaskit/logo/app-icon-loaders',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			type: 'readonly string[]',
			keywords: ['logo', 'app', 'icon', 'names', 'slugs', 'registry'],
			categories: ['images', 'icons'],
		},
	],
};

export default documentation;
