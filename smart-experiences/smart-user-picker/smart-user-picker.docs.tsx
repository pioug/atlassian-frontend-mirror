import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'SmartUserPicker',
			description:
				'A user picker component that provides ranked recommendations based on the current context.',
			status: 'general-availability',
			import: {
				name: 'SmartUserPicker',
				package: '@atlaskit/smart-user-picker/components',
				type: 'default',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use SmartUserPicker to allow users to select other users or teams.',
				'Pass the host tenant ID as siteId, its product key as productKey, and a fieldId that identifies the picker placement.',
				'For a controlled picker, store the selection from onChange and pass it back as value. Save the selected IDs separately when the host form submits.',
				'Use bootstrapOptions for already-resolved suggestions shown before the user types. Use defaultValue to initialize an uncontrolled selection.',
				'The Workbench fixture uses package-private endpoint mocks. Use the host application’s recommendation service context in production.',
			],
			examples: [
				{
					name: 'Basic',
					description:
						'Interactive local development fixture with package-local endpoint and UFO mocks.',
					source: `${packagePath}/examples/00-smart-user-picker.tsx`,
				},
			],
			keywords: ['user', 'picker', 'recommendations', 'search', 'teams'],
			categories: ['interaction'],
		},
	],
};

export default documentation;
