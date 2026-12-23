import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'VisuallyHidden',
			description:
				'Content hidden from sight but available to screen readers. Use when meaning is clear visually but not to assistive technology.',
			status: 'general-availability',
			import: {
				name: 'VisuallyHidden',
				package: '@atlaskit/visually-hidden/visually-hidden',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use when meaning is clear visually but not to assistive technology',
				'Avoid clutter—verbose screen-reader-only text can be more harmful than helpful',
				'Use the role prop for semantic meaning when needed',
			],
			contentGuidelines: [
				'Use clear, descriptive hidden content',
				'Ensure content adds value for screen readers',
				'Keep content concise but meaningful',
			],
			accessibilityGuidelines: [
				'Use for screen reader only content when visual context is insufficient for AT',
				'Use role prop for semantic meaning when appropriate',
				'Balance clarity with brevity—avoid overwhelming screen reader users',
				'When context already distinguishes links visually, append the missing context to the accessible name. Keep the visible link text at the start of the name.',
			],
			examples: [
				{
					name: 'Distinguish links with repeated text',
					description:
						'Adds the topic to each link’s accessible name when the visible link text is the same and the surrounding text supplies context.',
					source: `${__dirname}/examples/ai/link-context.tsx`,
				},
			],
			keywords: ['hidden', 'accessibility', 'screen-reader', 'aria', 'utility'],
			categories: ['utility'],
		},
	],
};

export default documentation;
