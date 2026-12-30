import React, { useEffect, useState } from 'react';

import { CollapsedEditor } from '@atlaskit/editor-core/CollapsedEditor';
import { EditorContext } from '@atlaskit/editor-core/EditorContext';
import { JIRATransformer } from '@atlaskit/editor-jira-transformer';
import { token } from '@atlaskit/tokens';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';
import Editor from '@atlassian/editor-standalone/editor';

import type { RenderEditorProps } from '../example-helpers/ToolsDrawer';
import ToolsDrawer from '../example-helpers/ToolsDrawer';

const SAVE_ACTION = () => console.log('Save');
const CANCEL_ACTION = () => console.log('Cancel');
const EXPAND_ACTION = () => console.log('Expand');

export type Props = {};
export type State = {
	hasJquery?: boolean;
	isExpanded?: boolean;
};

declare global {
	interface Window {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		ATL_JQ_PAGE_PROPS: any;
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		jQuery: any;
	}
}

/**
 * Comment editor that loads jQuery first and shows the Jira HTML output.
 */
export default function EditorWithFeedback(): React.JSX.Element {
	const [state, setState] = useState<State>({
		hasJquery: false,
		isExpanded: false,
	});

	useEffect(() => {
		delete window.jQuery;

		const scriptElem = document.createElement('script');
		scriptElem.type = 'text/javascript';
		scriptElem.src = 'https://ajax.googleapis.com/ajax/libs/jquery/3.4.1/jquery.min.js';

		scriptElem.onload = () => {
			setState((prevState) => ({
				...prevState,
				hasJquery: true,
			}));
		};

		document.body.appendChild(scriptElem);
	}, []);

	const onFocus = (): void =>
		setState((prevState) => ({ ...prevState, isExpanded: !prevState.isExpanded }));

	if (!state.hasJquery) {
		return <h3>Please wait, loading jQuery ...</h3>;
	}

	return (
		<EditorContext>
			<div>
				<ToolsDrawer
					renderEditor={({ onChange, disabled }: RenderEditorProps) => (
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						<div style={{ padding: token('space.250') }}>
							<CollapsedEditor
								placeholder="What do you want to say?"
								isExpanded={state.isExpanded}
								onFocus={onFocus}
								onExpand={EXPAND_ACTION}
							>
								<Editor
									appearance="comment"
									placeholder="What do you want to say?"
									shouldFocus={true}
									allowRule={true}
									disabled={disabled}
									mentionProvider={Promise.resolve(mentionResourceProvider)}
									onChange={onChange}
									onSave={SAVE_ACTION}
									onCancel={CANCEL_ACTION}
									contentTransformerProvider={(schema) => new JIRATransformer(schema)}
								/>
							</CollapsedEditor>
						</div>
					)}
				/>
			</div>
		</EditorContext>
	);
}
