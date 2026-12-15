import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'LoadableIcon',
			description:
				'Renders an @atlaskit/icon or @atlaskit/icon-lab icon when its name is known only at runtime, loading each icon in its own chunk.',
			status: 'early-access',
			import: {
				name: 'LoadableIcon',
				package: '@atlaskit/icon-loader/loadable-icon',
				type: 'named',
				packagePath: __dirname,
				packageJson,
			},
			usageGuidelines: [
				'Use this only when a backend response, agent or other runtime data determines the icon identity.',
				'Use a static per-icon entry point when the identity is known at build time.',
				'Normalize product-specific aliases to canonical kebab-case icon names at the data boundary.',
				'Pass set="core" where names must keep resolving, such as agent output; Icon Lab icons can change or be removed quickly.',
				'Use LoadableCoreIcon instead when only core names are rendered, so the Icon Lab registry is not bundled.',
				'Use getIcon when another rendering system needs the icon component rather than rendered output.',
				'Use a product-specific fallback when an unknown or unavailable icon needs a visible treatment.',
				'Products using the react-loosely-lazy transform can render a runtime icon in the initial SSR response when its name is known on the server.',
			],
			accessibilityGuidelines: [
				'Resolved icons keep the accessible semantics of their static entry points.',
				'Pass label="" only when adjacent visible text already says what the icon means.',
				'While loading and when the icon cannot be shown, the default placeholder is announced with the label, or hidden from assistive technologies when the label is empty.',
			],
			examples: [
				{
					name: 'Runtime icon loading',
					description: 'Loads core and Icon Lab icons from runtime names.',
					source: `${__dirname}/examples/basic.tsx`,
				},
			],
			keywords: ['icon', 'icon lab', 'dynamic', 'lazy', 'runtime', 'loader'],
			categories: ['images', 'icons'],
		},
		{
			name: 'LoadableCoreIcon',
			description:
				'Renders an @atlaskit/icon icon when its name is known only at runtime, without referencing @atlaskit/icon-lab.',
			status: 'early-access',
			import: {
				name: 'LoadableCoreIcon',
				package: '@atlaskit/icon-loader/loadable-core-icon',
				type: 'named',
				packagePath: __dirname,
				packageJson,
			},
			usageGuidelines: [
				'Use it instead of LoadableIcon with set="core" when only @atlaskit/icon names are rendered, so the Icon Lab registry is not bundled.',
				'It takes the same props as LoadableIcon, except set.',
			],
			accessibilityGuidelines: [
				'Resolved icons keep the accessible semantics of their static entry points.',
				'While loading and when the icon cannot be shown, the default placeholder is announced with the label, or hidden from assistive technologies when the label is empty.',
			],
			examples: [
				{
					name: 'Runtime icon loading',
					description: 'Loads core and Icon Lab icons from runtime names.',
					source: `${__dirname}/examples/basic.tsx`,
				},
			],
			keywords: ['icon', 'dynamic', 'lazy', 'runtime', 'loader', 'core'],
			categories: ['images', 'icons'],
		},
		{
			name: 'IconSkeleton',
			description:
				'A visible pending state with the same dimensions as an @atlaskit/icon core icon.',
			status: 'early-access',
			import: {
				name: 'IconSkeleton',
				package: '@atlaskit/icon-loader/icon-skeleton',
				type: 'named',
				packagePath: __dirname,
				packageJson,
			},
			usageGuidelines: [
				'Use it as a custom fallback while a runtime icon loads so the layout does not shift.',
				'Match the size prop to the size of the icon it stands in for.',
			],
			accessibilityGuidelines: [
				'Pass the same label as the icon so assistive technologies announce it while it loads; without a label the skeleton is decorative.',
			],
			examples: [
				{
					name: 'Skeleton as loading fallback',
					description: 'Uses IconSkeleton as the loading fallback of a runtime icon.',
					source: `${__dirname}/examples/basic.tsx`,
				},
			],
			keywords: ['icon', 'skeleton', 'loading', 'placeholder'],
			categories: ['images', 'icons'],
		},
	],
	utilities: [
		{
			kind: 'function',
			name: 'getIcon',
			description:
				'Loads the component for an @atlaskit/icon or @atlaskit/icon-lab icon name selected at runtime, or resolves to null when the name is not in the requested set.',
			status: 'early-access',
			import: {
				name: 'getIcon',
				package: '@atlaskit/icon-loader/get-icon',
				type: 'named',
				packagePath: __dirname,
				packageJson,
			},
			signature:
				"getIcon(name: string, options?: { set?: 'core' | 'lab' | 'both' }): Promise<IconComponent | null>",
			usageGuidelines: [
				'Prefer a static icon import when the icon identity is known at build time.',
				'Use it when another rendering system needs the icon component rather than rendered output.',
			],
			keywords: ['icon', 'loader', 'dynamic', 'runtime'],
			categories: ['images', 'icons'],
		},
	],
};

export default documentation;
