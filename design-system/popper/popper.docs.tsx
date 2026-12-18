import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Popper',
			description: 'A component for positioning elements relative to other elements.',
			status: 'general-availability',
			references: {
				figmaUrl: 'https://go.atlassian.com/figma-library-ads-82088-103357',
			},
			import: {
				name: 'Popper',
				package: '@atlaskit/popper/main',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for positioning overlays and tooltips',
				'Consider positioning constraints',
				'Handle responsive positioning',
				'Use appropriate z-index management',
				'Under the platform-dst-top-layer feature flag, Popper renders into the browser top layer via @atlaskit/top-layer. The render-prop ref, style and arrowProps.style are inert (the browser owns positioning), and the modifiers and strategy props are ignored at runtime.',
				'Under the platform-dst-top-layer feature flag, the render-prop placement is the requested placement, not the side after a flip. Do not style, animate or test by it, and do not copy it to a data-placement attribute.',
			],
			contentGuidelines: [
				'Ensure positioned content is accessible',
				'Use appropriate positioning strategies',
				'Consider content visibility and readability',
			],
			accessibilityGuidelines: [
				'Ensure proper positioning and visibility',
				'Consider screen reader accessibility',
				'Use appropriate ARIA attributes',
				'Handle focus management',
			],
			examples: [
				{
					name: '00 Basic Positioning',
					description: '00 Basic Positioning example',
					source: `${__dirname}/examples/00-basic-positioning.vr.ap.tsx`,
				},
			],
			keywords: ['popper', 'positioning', 'tooltip', 'popup', 'overlay'],
			categories: ['utility'],
		},
	],
};

export default documentation;
