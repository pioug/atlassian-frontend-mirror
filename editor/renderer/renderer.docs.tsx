/**
 * Testing structured MCP docs for review — ignore this file.
 * Contact #dst-structured-content in Slack with questions.
 */

import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Renderer',
			description: 'Renderer component',
			status: 'general-availability',
			import: {
				name: 'ReactRenderer',
				package: '@atlaskit/renderer',
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use ReactRenderer with an ADF document; use a transformer (e.g. BitbucketTransformer) with ADFEncoder when your storage format is not ADF.',
				'Avoid unnecessary props changes: extract static objects to constants, avoid passing new objects or anonymous functions on every render, use useMemo/useCallback for props and callbacks to prevent performance degradation.',
				'Ensure only one version of Renderer sub-dependencies (adf-schema, editor-common, prosemirror-model, etc.) in your bundles; use deduplication or resolutions. Use correct peer dependency versions.',
				'Use the truncated prop with maxHeight/fadeOutHeight when you need to cap rendered content with a fade; add polyfills for fetch and ES6/ES7 when targeting older browsers.',
			],
			contentGuidelines: [],
			accessibilityGuidelines: [],
			keywords: ['editor', 'renderer', 'atlaskit'],
			categories: ['editor'],
			examples: [
				{
					name: 'Basic',
					description: 'Basic ReactRenderer with ADF document.',
					source: `${packagePath}/examples/0-basic.tsx`,
				},
				{
					name: 'Full page',
					description: 'Full-page renderer with full ADF.',
					source: `${packagePath}/examples/0-full-page.tsx`,
				},
				{
					name: 'With providers',
					description: 'Renderer with media and other providers.',
					source: `${packagePath}/examples/1-with-providers.tsx`,
				},
				{
					name: 'Full page with media caption',
					description: 'Renderer with media and captions.',
					source: `${packagePath}/examples/0-full-page-with-media-caption.tsx`,
				},
				{
					name: 'Column layout',
					description: 'Renderer with column layout.',
					source: `${packagePath}/examples/10-column-layout.tsx`,
				},
			],
		},
		{
			name: 'MermaidCodeBlock',
			description:
				'Display Mermaid code blocks as SVG images and let readers switch to the source.',
			status: 'release-candidate',
			import: {
				name: 'MermaidCodeBlock',
				package: '@atlaskit/renderer/mermaid',
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Pass MermaidCodeBlock to ReactRenderer nodeComponents for both codeBlock and windowedCodeBlock when opting in.',
				'Import @atlaskit/renderer/mermaid lazily to load Mermaid only when a diagram appears. The default renderer does not import it.',
				'Readers see the source during server rendering, while the diagram loads and if rendering fails.',
			],
			contentGuidelines: [],
			accessibilityGuidelines: [
				'Rendered diagrams include descriptive alt text (surfacing Mermaid accTitle when provided) pointing to the Source toggle so keyboard and screen-reader users can inspect the underlying text.',
			],
			keywords: ['editor', 'renderer', 'mermaid', 'diagram', 'codeBlock'],
			categories: ['editor'],
			examples: [
				{
					name: 'Mermaid code block',
					description:
						'Renders Mermaid diagrams alongside syntax error fallback and stock code blocks.',
					source: `${packagePath}/examples/mermaid-code-block.tsx`,
				},
			],
		},
	],
};

export default documentation;
