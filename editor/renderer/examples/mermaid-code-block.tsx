import React from 'react';

import { IntlProvider } from 'react-intl';

import type { DocNode } from '@atlaskit/adf-schema/doc';

import { MermaidCodeBlock } from '../src/react/nodes/codeBlock/mermaid/mermaidCodeBlock';
import ReactRenderer from '../src/ui/Renderer';

const mermaidExampleDocument: DocNode = {
	version: 1,
	type: 'doc',
	content: [
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Mermaid flowchart' }],
		},
		{
			type: 'codeBlock',
			attrs: { language: 'mermaid' },
			content: [
				{
					type: 'text',
					text: [
						'graph LR',
						'  A[Markdown in DB] --> B[Core HTML]',
						'  B --> C[ADF codeBlock]',
						'  C --> D[MermaidCodeBlock]',
					].join('\n'),
				},
			],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Sequence diagram' }],
		},
		{
			type: 'codeBlock',
			attrs: { language: 'mermaid' },
			content: [
				{
					type: 'text',
					text: [
						'sequenceDiagram',
						'  participant PR as Pull Request',
						'  participant Renderer as ReactRenderer',
						'  PR->>Renderer: codeBlock(mermaid)',
						'  Renderer-->>PR: Isolated SVG img',
					].join('\n'),
				},
			],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'State diagram' }],
		},
		{
			type: 'codeBlock',
			attrs: { language: 'mermaid' },
			content: [
				{
					type: 'text',
					text: [
						'stateDiagram-v2',
						'  [*] --> Draft',
						'  Draft --> InReview',
						'  InReview --> Merged',
					].join('\n'),
				},
			],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Invalid Mermaid fallback' }],
		},
		{
			type: 'codeBlock',
			attrs: { language: 'mermaid' },
			content: [{ type: 'text', text: 'graph ??? invalid syntax' }],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Non-Mermaid code block' }],
		},
		{
			type: 'codeBlock',
			attrs: { language: 'typescript' },
			content: [{ type: 'text', text: 'export const answer = 42;' }],
		},
	],
};

const mermaidNodeComponents = {
	codeBlock: MermaidCodeBlock,
	windowedCodeBlock: MermaidCodeBlock,
};

/** Show how one renderer handles diagrams, invalid input and ordinary code together. */
export default function MermaidCodeBlockExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<ReactRenderer
				allowCopyToClipboard={true}
				allowWrapCodeBlock={true}
				appearance="full-page"
				document={mermaidExampleDocument}
				nodeComponents={mermaidNodeComponents}
			/>
		</IntlProvider>
	);
}
