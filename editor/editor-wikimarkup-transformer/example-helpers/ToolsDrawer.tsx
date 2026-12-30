import React, { useState } from 'react';

import { MockActivityResource } from '@atlaskit/activity/dist/es5/support';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { MentionResource } from '@atlaskit/mention/mention-resource';
import { token } from '@atlaskit/tokens';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';

import { WikiMarkupTransformer } from '../src';

const rejectedPromise = Promise.reject(new Error('Simulated provider rejection'));
const pendingPromise = new Promise<never>(() => {});

interface Providers {
	activityProvider: Record<string, MockActivityResource | Promise<never> | undefined>;
	mentionProvider: Record<
		string,
		Promise<Awaited<typeof mentionResourceProvider> | MentionResource> | undefined
	>;
}

const providers: Providers = {
	mentionProvider: {
		resolved: Promise.resolve(mentionResourceProvider),
		'resolved 2': Promise.resolve(
			new MentionResource({
				url: 'https://pf-mentions-service.staging.atlassian.io/mentions/f7ebe2c0-0309-4687-b913-41d422f2110b',
				containerId: 'b0d035bd-9b98-4386-863b-07286c34dc14',
				productId: 'hipchat',
			}),
		),
		pending: pendingPromise,
		rejected: rejectedPromise,
		undefined: undefined,
	},
	activityProvider: {
		resolved: new MockActivityResource(),
		pending: pendingPromise,
		rejected: rejectedPromise,
		undefined: undefined,
	},
};
rejectedPromise.catch(() => {});

export interface State {
	activityProvider: string;
	document?: string;
	editorEnabled: boolean;
	mentionProvider: string;
	reloadEditor: boolean;
}

export interface RenderEditorProps {
	activityProvider?: string;
	disabled: boolean;
	mentionProvider?: string;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	onChange: (editorView: any) => void;
}

/**
 * Renders the editor passed in through `renderEditor` with the encoded output below it.
 */
// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ToolsDrawer(props: any): React.JSX.Element {
	const [state, setState] = useState<State>({
		reloadEditor: false,
		editorEnabled: true,
		mentionProvider: 'resolved',
		activityProvider: 'resolved',
		document: '',
	});

	const onChange = (editorView: EditorView) => {
		const { schema, doc } = editorView.state;
		const document = new WikiMarkupTransformer(schema).encode(doc);
		setState((prevState) => ({ ...prevState, document }));
	};

	const { mentionProvider, activityProvider, document, reloadEditor, editorEnabled } = state;
	return (
		<div>
			<div style={{ padding: `${token('space.075')} 0` }}>Editor</div>
			{reloadEditor
				? ''
				: props.renderEditor({
						disabled: !editorEnabled,
						mentionProvider: providers.mentionProvider[mentionProvider],
						activityProvider: providers.activityProvider[activityProvider],
						onChange,
					})}
			<legend>Output:</legend>
			<pre>{document}</pre>
		</div>
	);
}
