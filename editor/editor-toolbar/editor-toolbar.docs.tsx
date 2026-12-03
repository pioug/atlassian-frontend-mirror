import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Toolbar',
			description:
				'A common toolbar component for editor-like interfaces, providing a container for buttons, dropdowns, and other controls.',
			status: 'general-availability',
			import: {
				name: 'Toolbar',
				package: '@atlaskit/editor-toolbar/toolbar',
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use Toolbar to organize actions and controls for content editing.',
				'Supports grouping buttons and responsive behavior.',
				'Can be used as a primary toolbar or within specific sections of an interface.',
			],
			examples: [
				{
					name: 'Basic',
					description: 'Standard toolbar with basic buttons and groups.',
					source: `${packagePath}/examples/basic.tsx`,
				},
			],
			keywords: ['toolbar', 'editor', 'actions', 'controls', 'buttons'],
			categories: ['interaction', 'layout'],
		},
	],
	utilities: [
		{
			kind: 'constant',
			name: 'SuppressToolbarSectionSeparatorContext',
			description:
				'Controls whether the first visible editor dropdown section hides its top divider.',
			status: 'internal',
			import: {
				name: 'SuppressToolbarSectionSeparatorContext',
				package: '@atlaskit/editor-toolbar/toolbar-dropdown-item-section',
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Set the provider for each rendered component. Use true for the first visible section at each menu level and false for its siblings.',
			],
			keywords: ['editor', 'toolbar', 'dropdown', 'separator'],
			categories: ['interaction', 'layout'],
			type: 'React.Context<boolean>',
		},
	],
};

export default documentation;
