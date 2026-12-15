import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'MediaImage',
			description:
				'A component for rendering media images with built-in support for authentication, error handling, and SSR.',
			status: 'general-availability',
			import: {
				name: 'MediaImageWithErrorBoundary',
				package: '@atlaskit/media-image/media-image-error-boundary',
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Pass the file identifier and your host’s authenticated mediaClientConfig. MediaImage reuses the Media client when the host already provides one.',
				'Use the children callback to render a loading state, an error fallback, or an image with data.src and alt text that describes the image.',
				'Keep the children callback pure. The error boundary prepares the fallback before an error occurs.',
			],
			examples: [
				{
					name: 'Basic',
					description:
						'Uses a seeded Media client to preview loading, failure, and image rendering when the file or dimensions change.',
					source: `${packagePath}/examples/0-basic.tsx`,
				},
			],
			keywords: ['media', 'image', 'picture', 'thumbnail'],
			categories: ['media'],
		},
	],
};

export default documentation;
