import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'PageHeader',
			description: 'A component for page headers.',
			status: 'general-availability',
			references: {
				figmaUrl: 'https://go.atlassian.com/figma-library-ads-82097-75325',
			},
			import: {
				name: 'PageHeader',
				package: '@atlaskit/page-header/page-header',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for consistent page header layout',
				'Include breadcrumbs for navigation context',
				'Provide relevant page actions',
				'Use appropriate header hierarchy',
				'For the compact Strategy Collection layout used by Focus, use the default export from @atlassian/strategy-collection-header instead.',
			],
			contentGuidelines: [
				'Use clear, descriptive page titles',
				'Provide meaningful breadcrumb labels',
				'Use action-oriented button text',
				'Keep header content focused',
			],
			accessibilityGuidelines: [
				'Provide clear page titles',
				'Use appropriate heading hierarchy',
				'Ensure breadcrumb navigation is accessible',
				'Provide clear action labels',
			],
			examples: [
				{
					name: 'Page Header',
					description: 'Page Header example',
					source: `${__dirname}/examples/ai/page-header.tsx`,
				},
			],
			keywords: ['page', 'header', 'title', 'breadcrumbs', 'actions'],
			categories: ['layout'],
		},
	],
};

export default documentation;
