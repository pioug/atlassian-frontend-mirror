/**
 * See this example in action at
 * https://atlaskit.atlassian.com/examples/editor/editor-bitbucket-transformer/transformer-example
 */
/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { useEffect, useRef, useState } from 'react';

import { css, jsx } from '@compiled/react';

import type { EditorActions } from '@atlaskit/editor-core/actions';
import Editor from '@atlaskit/editor-core/editor';
import { EditorContext } from '@atlaskit/editor-core/EditorContext';
import { WithEditorActions } from '@atlaskit/editor-core/WithEditorActions';
import { ConfluenceCardClient } from '@atlaskit/editor-test-helpers/confluence-card-client';
import { ConfluenceCardProvider } from '@atlaskit/editor-test-helpers/confluence-card-provider';
import { imageUploadHandler } from '@atlaskit/editor-test-helpers/example-helpers/imageUpload';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { token } from '@atlaskit/tokens';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';
import { getMockTaskDecisionResource } from '@atlaskit/util-data-test/task-decision-story-data';

import { BitbucketTransformer } from '../src';
import exampleBitbucketHTML from './helpers/exampleHTML';

const container = css({
	display: 'grid',
	gridTemplateColumns: '33% 33% 33%',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'#source, #output': {
		border: `${token('border.width.selected')} solid`,
		marginTop: token('space.100'),
		marginRight: token('space.100'),
		marginBottom: token('space.100'),
		marginLeft: token('space.100'),
		paddingTop: token('space.100'),
		paddingRight: token('space.100'),
		paddingBottom: token('space.100'),
		paddingLeft: token('space.100'),
		whiteSpace: 'pre-wrap',
		'&:focus': {
			outline: 'none',
		},
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
		'&:empty:not(:focus)::before': {
			content: 'attr(data-placeholder)',
			fontSize: '14px',
		},
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'#source': {
		fontSize: 'xx-small',
	},
});

type Props = { actions: EditorActions };
type State = { output: string; source: string };

const smartCardClient = new ConfluenceCardClient('staging');

function TransformerPanels({ actions }: Props) {
	const [state, setState] = useState<State>({ source: exampleBitbucketHTML, output: '' });
	const [cardProviderPromise] = useState(() => Promise.resolve(new ConfluenceCardProvider('prod')));

	// Read at call time by the mount timeout, as `this.props` / `this.state` were.
	const latest = useRef({ actions, source: state.source });
	latest.current = { actions, source: state.source };

	useEffect(() => {
		window.setTimeout(() => {
			latest.current.actions.replaceDocument(latest.current.source);
		});
	}, []);

	const handleUpdateToSource = (e: React.FormEvent<HTMLDivElement>) => {
		const value = e.currentTarget.innerText;
		setState((prevState) => ({ ...prevState, source: value }));
		actions.replaceDocument(value);
	};

	const handleChangeInTheEditor = async () => {
		const value = await actions.getValue();
		setState((prevState) => ({ ...prevState, output: value }));
	};

	return (
		<div css={container}>
			<div
				id="source"
				contentEditable={true}
				data-placeholder="Enter HTML to convert"
				onInput={handleUpdateToSource}
			>
				{exampleBitbucketHTML}
			</div>
			<SmartCardProvider client={smartCardClient}>
				<div id="editor">
					<Editor
						appearance="comment"
						allowRule={true}
						mentionProvider={Promise.resolve(mentionResourceProvider)}
						allowTables={{ isHeaderRowRequired: true }}
						legacyImageUploadProvider={Promise.resolve(imageUploadHandler)}
						contentTransformerProvider={(schema) => new BitbucketTransformer(schema)}
						taskDecisionProvider={Promise.resolve(getMockTaskDecisionResource())}
						onChange={handleChangeInTheEditor}
						smartLinks={{
							provider: cardProviderPromise,
						}}
					/>
				</div>
			</SmartCardProvider>
			<div
				id="output"
				data-placeholder="This is an empty document (or something has gone really wrong)"
			>
				{state.output}
			</div>
		</div>
	);
}

export default (): React.JSX.Element => (
	<EditorContext>
		<WithEditorActions render={(actions) => <TransformerPanels actions={actions} />} />
	</EditorContext>
);
