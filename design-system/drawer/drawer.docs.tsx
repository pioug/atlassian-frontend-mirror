import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Drawer',
			description:
				'A drawer is a panel that slides in from the left side of the screen for navigation or additional content.',
			status: 'intent-to-deprecate',
			import: {
				name: 'Drawer',
				package: '@atlaskit/drawer/drawer',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for navigation or secondary content',
				'Provide clear open/close mechanisms',
				'Consider screen size and drawer width',
				'Use appropriate backdrop behavior',
				'Do not open a layer inside the drawer at the same time as the drawer (for example, a drawer that opens with its DropdownMenu, Popup or Select menu already open). Open the inner layer on a user action, after the drawer has opened. Exception: a layer that shows state, such as a field error.',
				'Consider alternative patterns like Modal for better UX',
				'Follow the Layering foundation guideline for the rules that every layer shares: stacking order, focus, Escape, position in the document and close timing.',
			],
			contentGuidelines: [
				'Organize content logically within the drawer',
				'Use clear navigation labels',
				'Provide appropriate close actions',
				'Consider content hierarchy and grouping',
			],
			accessibilityGuidelines: [
				'Drawer manages focus when it opens and closes. Do not add a focus trap or call focus() for this.',
				'Provide keyboard navigation support',
				'Use appropriate ARIA attributes for drawer state',
				'Ensure content is accessible when drawer is open',
				'Provide clear close mechanisms',
			],
			examples: [
				{
					name: 'Drawer',
					description: 'Drawer example',
					source: `${__dirname}/examples/ai/drawer.tsx`,
				},
			],
			keywords: ['drawer', 'panel', 'slide', 'overlay', 'navigation', 'sidebar'],
			categories: ['overlays-and-layering'],
		},
		{
			name: 'DrawerContent',
			description: 'The main content area of a drawer panel.',
			status: 'intent-to-deprecate',
			import: {
				name: 'DrawerContent',
				package: '@atlaskit/drawer/drawer-content',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use as the main content container within a drawer',
				'Place primary content and actions here',
				'Ensure proper scrolling behavior for long content',
			],
			contentGuidelines: [
				'Organize content logically',
				'Use appropriate spacing and layout',
				'Consider content hierarchy',
			],
			examples: [
				{
					name: 'Drawer Content',
					description: 'Drawer Content example',
					source: `${__dirname}/examples/ai/drawer-content.tsx`,
				},
			],
			keywords: ['drawer', 'content', 'panel', 'body'],
			categories: ['overlays-and-layering'],
		},
		{
			name: 'DrawerSidebar',
			description: 'A sidebar component within a drawer for navigation or secondary content.',
			status: 'intent-to-deprecate',
			import: {
				name: 'DrawerSidebar',
				package: '@atlaskit/drawer/drawer-sidebar',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for navigation or secondary content in a drawer',
				'Keep sidebar content focused and organized',
				'Consider responsive behavior',
			],
			contentGuidelines: [
				'Use clear navigation labels',
				'Organize content hierarchically',
				'Keep sidebar content concise',
			],
			examples: [
				{
					name: 'Drawer Sidebar',
					description: 'Drawer Sidebar example',
					source: `${__dirname}/examples/ai/drawer-sidebar.tsx`,
				},
			],
			keywords: ['drawer', 'sidebar', 'navigation', 'panel'],
			categories: ['overlays-and-layering'],
		},
		{
			name: 'DrawerCloseButton',
			description: 'A close button specifically designed for drawer components.',
			status: 'intent-to-deprecate',
			import: {
				name: 'DrawerCloseButton',
				package: '@atlaskit/drawer/drawer-close-button',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use to provide clear close functionality for drawers',
				'Position prominently for easy access',
				'Ensure keyboard accessibility',
			],
			contentGuidelines: [
				'Use clear close icon or text',
				'Ensure button is easily discoverable',
				'Provide appropriate hover/focus states',
			],
			examples: [
				{
					name: 'Drawer Close Button',
					description: 'Drawer Close Button example',
					source: `${__dirname}/examples/ai/drawer-close-button.tsx`,
				},
			],
			keywords: ['drawer', 'close', 'button', 'action'],
			categories: ['overlays-and-layering'],
		},
	],
};

export default documentation;
