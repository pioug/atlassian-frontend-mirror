/* eslint-disable jsdoc/check-tag-names */
/**
 * @jsxRuntime classic
 * @jsx jsx
 */
/* eslint-enable jsdoc/check-tag-names */

import React, { useEffect, useRef, useState } from 'react';

import { jsx, css } from '@compiled/react';

import type { EditorActions } from '@atlaskit/editor-core/actions';
import Editor from '@atlaskit/editor-core/editor';
import { EditorContext } from '@atlaskit/editor-core/EditorContext';
import { WithEditorActions } from '@atlaskit/editor-core/WithEditorActions';
import { MarkdownTransformer } from '@atlaskit/editor-markdown-transformer';
import { token } from '@atlaskit/tokens';
import { getMockTaskDecisionResource } from '@atlaskit/util-data-test/task-decision-story-data';

import exampleMarkdown from '../example-helpers/exampleMarkdown';

const container = css({
	display: 'grid',
	gridTemplateColumns: '50% 50%',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'#source': {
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
		fontSize: 'xx-small',
		'&:focus': {
			outline: 'none',
		},
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
		'&:empty:not(:focus)::before': {
			content: 'attr(data-placeholder)',
			fontSize: '14px',
		},
	},
});

type Props = { actions: EditorActions };
type State = { source: string };

function Example({ actions }: Props) {
	const [state, setState] = useState<State>({ source: exampleMarkdown });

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

	return (
		<div css={container}>
			<div
				id="source"
				contentEditable={true}
				data-placeholder="Enter Markdown to convert"
				onInput={handleUpdateToSource}
			>
				{exampleMarkdown}
			</div>
			<Editor
				appearance="comment"
				allowRule={true}
				allowTables={true}
				media={{
					allowMediaSingle: true,
				}}
				contentTransformerProvider={(schema) => new MarkdownTransformer(schema)}
				taskDecisionProvider={Promise.resolve(getMockTaskDecisionResource())}
			/>
		</div>
	);
}

export default (): JSX.Element => (
	<EditorContext>
		<WithEditorActions render={(actions) => <Example actions={actions} />} />
	</EditorContext>
);
