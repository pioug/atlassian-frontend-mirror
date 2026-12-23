import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'SpotlightCard',
			description:
				'A spotlight introduces users to points of interest, from focused messages to multi-step tours.',
			status: 'open-beta',
			import: {
				name: 'SpotlightCard',
				package: '@atlaskit/spotlight/card',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for onboarding, feature discovery, or highlighting UI',
				'Keep content to a single step when possible; max three steps for tours',
				'Always include a dismiss control as the first focusable element',
				'Use primary and secondary actions for buttons or links as needed',
			],
			accessibilityGuidelines: [
				'Dismiss control must be first focusable element',
				'Ensure spotlight content is understandable in seconds',
			],
			examples: [
				{
					name: 'Spotlight Card',
					description:
						'Opens a single-step spotlight from its target button and closes it with Done or the dismiss control.',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'onboarding', 'tour', 'feature', 'discovery', 'card'],
			categories: ['navigation'],
		},
		{
			name: 'SpotlightHeader',
			description: 'Header section of a spotlight card. Contains the headline and controls.',
			status: 'open-beta',
			import: {
				name: 'SpotlightHeader',
				package: '@atlaskit/spotlight/header',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: ['Contains the headline and dismiss/control area'],
			examples: [
				{
					name: 'Spotlight Header',
					description: 'SpotlightHeader example',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'header'],
			categories: ['navigation'],
		},
		{
			name: 'SpotlightBody',
			description: 'Main content area of a spotlight card.',
			status: 'open-beta',
			import: {
				name: 'SpotlightBody',
				package: '@atlaskit/spotlight/body',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			examples: [
				{
					name: 'Spotlight Body',
					description: 'SpotlightBody example',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'body', 'content'],
			categories: ['navigation'],
		},
		{
			name: 'SpotlightFooter',
			description: 'Footer section of a spotlight card. Contains action buttons or links.',
			status: 'open-beta',
			import: {
				name: 'SpotlightFooter',
				package: '@atlaskit/spotlight/footer',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: ['Contains primary and secondary action buttons or links'],
			examples: [
				{
					name: 'Spotlight Footer',
					description: 'SpotlightFooter example',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'footer', 'actions'],
			categories: ['navigation'],
		},
		{
			name: 'PopoverProvider',
			description:
				'Context provider for positioning spotlight content. Wrap with PopoverTarget and PopoverContent.',
			status: 'open-beta',
			import: {
				name: 'PopoverProvider',
				package: '@atlaskit/spotlight/popover-provider',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: ['Wraps the target element and spotlight content for positioning'],
			examples: [
				{
					name: 'Popover Provider',
					description: 'PopoverProvider example',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'popover', 'provider', 'positioning'],
			categories: ['navigation'],
		},
		{
			name: 'PopoverContent',
			description:
				'Renders the spotlight card content. Use with PopoverProvider and PopoverTarget.',
			status: 'open-beta',
			import: {
				name: 'PopoverContent',
				package: '@atlaskit/spotlight/popover-content',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Control visibility with isVisible and update that same state in dismiss so Escape, outside clicks, and the dismiss control can close the spotlight.',
				'Placement is static. Choose a placement that avoids overflow.',
				'Follow the Layering foundation guideline for the rules that every layer shares: stacking order, focus, Escape, position in the document and close timing.',
			],
			examples: [
				{
					name: 'Popover Content',
					description: 'Controls visibility through isVisible and closes through dismiss.',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'popover', 'content', 'positioning'],
			categories: ['navigation'],
		},
		{
			name: 'PopoverTarget',
			description:
				'The element the spotlight is positioned relative to. Use with PopoverProvider and PopoverContent.',
			status: 'open-beta',
			import: {
				name: 'PopoverTarget',
				package: '@atlaskit/spotlight/popover-target',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: ['Wrap the UI element the spotlight points to'],
			examples: [
				{
					name: 'Popover Target',
					description: 'PopoverTarget example',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'popover', 'target', 'positioning'],
			categories: ['navigation'],
		},
		{
			name: 'SpotlightDismissControl',
			description:
				'Required close/dismiss button for spotlight cards. Must be the first focusable element.',
			status: 'open-beta',
			import: {
				name: 'SpotlightDismissControl',
				package: '@atlaskit/spotlight/dismiss-control',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Required for all spotlights—must be the first focusable element for accessibility',
			],
			accessibilityGuidelines: ['Must be first focusable element for proper focus order'],
			examples: [
				{
					name: 'Spotlight Dismiss Control',
					description: 'Closes the spotlight through PopoverContent’s dismiss callback.',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'dismiss', 'close', 'control'],
			categories: ['navigation'],
		},
		{
			name: 'SpotlightHeadline',
			description: 'The headline/title of a spotlight card. Use within SpotlightHeader.',
			status: 'open-beta',
			import: {
				name: 'SpotlightHeadline',
				package: '@atlaskit/spotlight/headline',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: ['Keep headlines concise and understandable in seconds'],
			examples: [
				{
					name: 'Spotlight Headline',
					description: 'SpotlightHeadline example',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
			],
			keywords: ['spotlight', 'headline', 'title'],
			categories: ['navigation'],
		},
		{
			name: 'SpotlightActions',
			description: 'Container for spotlight footer action buttons or links.',
			status: 'open-beta',
			import: {
				name: 'SpotlightActions',
				package: '@atlaskit/spotlight/actions',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use SpotlightPrimaryAction or SpotlightSecondaryAction for callbacks such as completing or advancing a tour. Use SpotlightPrimaryLink or SpotlightSecondaryLink for navigation.',
			],
			examples: [
				{
					name: 'Spotlight Actions',
					description: 'Runs a completion callback from the Done button in the footer.',
					source: `${__dirname}/examples/constellation/single-step.tsx`,
				},
				{
					name: 'Action and link variants',
					description:
						'Preview of a primary action next to a secondary link. Use the single-step example for opening and dismissing the spotlight.',
					source: `${__dirname}/examples/constellation/actions.tsx`,
				},
			],
			keywords: ['spotlight', 'actions', 'footer', 'buttons'],
			categories: ['navigation'],
		},
	],
};

export default documentation;
