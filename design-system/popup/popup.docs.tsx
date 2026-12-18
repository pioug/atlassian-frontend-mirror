import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Popup',
			description: 'A component for displaying popup content relative to a trigger element.',
			status: 'general-availability',
			references: {
				figmaUrl: 'https://go.atlassian.com/figma-library-ads-82088-103357',
			},
			import: {
				name: 'Popup',
				package: '@atlaskit/popup/popup',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for contextual content that appears on demand',
				'Do not render the popup open (isOpen) inside another layer that opens at the same time (for example, a modal that opens with the popup already open). Open the popup on a user action, after its parent layer has opened. Exception: a popup that shows state, such as a field error.',
				'Position appropriately relative to trigger',
				'Do not read, style, query or test by data-placement. It is deprecated and will be removed after the platform-dst-top-layer rollout. With the flag on, the default container does not write it, and a custom popupComponent gets the requested placement, not the side after a flip. To find a popup in a test, use testId or its role.',
				'Consider dismissal behavior',
				'Use appropriate content sizing',
			],
			contentGuidelines: [
				'Keep popup content focused and relevant',
				'Use clear, concise content',
				'Provide appropriate actions when needed',
				'Consider content hierarchy',
			],
			accessibilityGuidelines: [
				'Provide appropriate focus management',
				'Use clear trigger labels',
				'Ensure keyboard navigation support',
				'Provide escape key dismissal',
				'Use DropdownMenu whenever possible. A Popup with role="menu" is not a blessed, production-ready menu pattern.',
				'When a complex interaction requires a Popup with role="menu", implement the menu behavior: give each action the appropriate menu-item role and move focus to a menu item when the menu opens.',
				'Support Arrow Up, Arrow Down, Home, and End navigation for a Popup with role="menu".',
				'Return focus to the trigger when an action or Escape closes a Popup with role="menu", while preserving each menu item\'s native Enter and Space activation behavior.',
				'Validate the complete menu interaction with the assistive technologies and browser environments that the product supports.',
				'Refer to the WAI-ARIA menu role (https://www.w3.org/TR/wai-aria-1.0/roles#menu) and ARIA Authoring Practices menu and menubar pattern (https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) for the complete role and interaction requirements.',
			],
			examples: [
				{
					name: 'Popup',
					description: 'Popup example',
					source: `${__dirname}/examples/ai/popup.tsx`,
				},
			],
			keywords: ['popup', 'overlay', 'floating', 'content', 'trigger'],
			categories: ['overlay'],
		},
	],
};

export default documentation;
