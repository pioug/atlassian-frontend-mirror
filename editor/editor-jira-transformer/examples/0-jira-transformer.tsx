/* eslint-disable no-console */
/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { useEffect, useRef, useState } from 'react';

import { css, jsx } from '@compiled/react';

import Editor from '@atlaskit/editor-core/editor';
import { EditorContext } from '@atlaskit/editor-core/EditorContext';
import { WithEditorActions } from '@atlaskit/editor-core/WithEditorActions';
import { token } from '@atlaskit/tokens';
import { getEmojiResource } from '@atlaskit/util-data-test/get-emoji-resource';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';
import { getMockTaskDecisionResource } from '@atlaskit/util-data-test/task-decision-story-data';

import { JIRATransformer } from '../src';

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

const emojiProvider = getEmojiResource();
const mentionProvider = Promise.resolve(mentionResourceProvider);
const mentionEncoder = (userId: string) => `/secure/ViewProfile?name=${userId}`;

type Props = { actions: any };
type State = { output: string; source: string };
function TransformerPanels({ actions }: Props) {
	const [state, setState] = useState<State>({ source: '', output: '' });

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
			/>
			<div id="editor">
				<Editor
					appearance="comment"
					allowRule={true}
					allowTables={true}
					emojiProvider={emojiProvider}
					mentionProvider={mentionProvider}
					contentTransformerProvider={(schema) =>
						new JIRATransformer(schema, { mention: mentionEncoder })
					}
					onChange={handleChangeInTheEditor}
					taskDecisionProvider={Promise.resolve(getMockTaskDecisionResource())}
				/>
			</div>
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
