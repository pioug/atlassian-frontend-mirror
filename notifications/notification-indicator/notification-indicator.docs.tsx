import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'NotificationIndicator',
			description:
				'A component that displays a badge indicating the number of unread notifications.',
			status: 'general-availability',
			import: {
				name: 'NotificationIndicator',
				package: '@atlaskit/notification-indicator',
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use NotificationIndicator to alert users to new or unread notifications.',
				'Typically placed within a navigation bar or header.',
				'Pass your application’s notification log provider as a promise when mounting the indicator. It uses the resolved provider to load the unread count.',
			],
			examples: [
				{
					name: 'Basic',
					description: 'Shows a badge with five unread notifications from a mock provider.',
					source: `${packagePath}/examples/00-basic.tsx`,
				},
			],
			keywords: ['notification', 'indicator', 'badge', 'unread', 'alerts'],
			categories: ['interaction', 'data-display'],
		},
	],
};

export default documentation;
