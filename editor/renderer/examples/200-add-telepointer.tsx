import React, { useState } from 'react';

import { Renderer } from '@atlaskit/renderer/default';

type Document = {
	content: {
		content?: {
			text: string;
			type: string;
		}[];
		type: string;
	}[];
	type: string;
	version: number;
};

type Step = [string, Document];

export default function AddTelepointerExample(): React.JSX.Element {
	const [updateStep, setUpdateStep] = useState(0);

	function updatedRendererValue() {
		setUpdateStep(updateStep + 1);
	}

	const step = docAdfUpdateSteps[updateStep];

	if (!step) {
		return <p>Reached final step</p>;
	}

	// @ts-expect-error TS2488 (FUN-1770 migration; preserve existing behavior)
	const [stepTitle, stepDoc] = docAdfUpdateSteps[updateStep];

	return (
		<>
			<button data-testid="add-telepointer" onClick={updatedRendererValue}>
				update renderer
			</button>
			<div data-testid="example">
				<br />
				Step title: <span>{stepTitle}</span>
				<br />
				<Renderer
					data-testid="stepTitle"
					appearance="full-width"
					// @ts-ignore
					document={stepDoc}
					addTelepointer={true}
				/>
			</div>
		</>
	);
}

const docAdfUpdateSteps: Step[] = [
	[
		'empty doc',
		{
			type: 'doc',
			version: 1,
			content: [
				{
					type: 'paragraph',
					content: [],
				},
			],
		},
	],
	[
		'add paragraph',
		{
			type: 'doc',
			version: 1,
			content: [
				{
					type: 'paragraph',
					content: [
						{
							type: 'text',
							text: 'This is some text',
						},
					],
				},
			],
		},
	],
	[
		'add paragraph 2',
		{
			type: 'doc',
			version: 1,
			content: [
				{
					type: 'paragraph',
					content: [
						{
							type: 'text',
							text: 'This is some more text',
						},
					],
				},
			],
		},
	],
];
