import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Flag',
			description: 'A component for displaying brief messages.',
			status: 'general-availability',
			references: {
				figmaUrl: 'https://go.atlassian.com/figma-library-ads-13544-55615',
			},
			import: {
				name: 'Flag',
				package: '@atlaskit/flag/flag',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for confirmations and alerts needing minimal interaction',
				'Position at bottom left; overlays content',
				'Default: dismissible, event-driven (e.g. avatar update). Bold: not dismissible, severity (success/loading/warning/error), collapsed/expanded',
				'Use Banner for critical/system messages; Inline message when action is required; Modal for immediate action',
				'Follow the Layering foundation guideline for the rules that every layer shares: stacking order, focus, Escape, position in the document and close timing.',
			],
			contentGuidelines: [
				'Be clear about what went wrong for errors',
				'Provide specific steps to resolve issues',
				'Use a helpful, non-threatening tone',
				'Clearly state potential consequences for warnings',
				'Confirm outcome then get out of the way for success messages',
				'Information: inform, no action needed',
				'Warning: before action, empathy, offer alternative',
				'Error: explain what went wrong and next step; use "we" not "you"',
				'Success: confirm outcome, then get out of the way; option to view details',
				'Be clear and concise; use a helpful, non-threatening tone',
			],
			accessibilityGuidelines: [
				'Keep copy concise for zoom and long words',
				'Use h2 for title via `headingLevel` prop; maintain heading hierarchy',
				'Do not stack dismissible and non-dismissible flags',
				'Do not rely on color alone for severity',
				'Avoid dead ends—always indicate how to proceed',
				'Do not use auto-dismiss for critical messages',
				'Use descriptive link text that describes the destination',
				'Ensure flag content is announced by screen readers',
				'Consider screen reader announcement conflicts',
			],
			examples: [
				{
					name: 'Flag',
					description: 'Flag example',
					source: `${__dirname}/examples/ai/flag.tsx`,
				},
			],
			keywords: ['flag', 'message', 'success', 'notification', 'alert', 'toast'],
			categories: ['feedback'],
		},
	],
};

export default documentation;
