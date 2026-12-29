/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { useState } from 'react';

import { css, jsx } from '@compiled/react';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { JIRATransformer } from '@atlaskit/editor-jira-transformer';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import { token } from '@atlaskit/tokens';

const container = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'#source, #output': {
		boxSizing: 'border-box',
		marginTop: token('space.100'),
		marginRight: token('space.100'),
		marginBottom: token('space.100'),
		marginLeft: token('space.100'),
		paddingTop: token('space.100'),
		paddingRight: token('space.100'),
		paddingBottom: token('space.100'),
		paddingLeft: token('space.100'),
		whiteSpace: 'pre-wrap',
		width: '100%',
		'&:focus': {
			outline: 'none',
		},
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'#source': {
		height: '80px',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'#output': {
		border: `${token('border.width')} solid`,
		minHeight: '480px',
	},
});

const jiraTransformer = new JIRATransformer(defaultSchema);
const adfTransformer = new JSONTransformer();

function getADF(html: string) {
	const pmNode = jiraTransformer.parse(html);
	return adfTransformer.encode(pmNode);
}

export interface State {
	source: string;
}

function Example() {
	const [source, setSource] = useState<State['source']>('');

	const handleChange = (evt: React.FormEvent<HTMLTextAreaElement>) => {
		setSource(evt.currentTarget.value);
	};

	return (
		<div css={container}>
			{/* eslint-disable-next-line @atlaskit/design-system/no-html-textarea */}
			<textarea id="source" onChange={handleChange} />
			<pre id="output">{JSON.stringify(getADF(source), null, 2)}</pre>
		</div>
	);
}

export default (): React.JSX.Element => <Example />;
