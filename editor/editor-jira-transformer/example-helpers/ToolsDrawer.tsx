import React, { useState } from 'react';

// eslint-disable-next-line no-restricted-imports -- Legacy package outside of AFM lacks entry points
import { MockActivityResource } from '@atlaskit/activity/dist/es5/support';
import { MentionResource } from '@atlaskit/mention/mention-resource';
import { token } from '@atlaskit/tokens';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';

import { JIRATransformer } from '../src';

const rejectedPromise = Promise.reject(new Error('Simulated provider rejection'));
// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pendingPromise = new Promise<any>(() => {});

interface Providers {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	activityProvider: any;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	mentionProvider: any;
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

export interface RenderEditorProps {
	activityProvider: string;
	disabled: boolean;
	mentionProvider: string;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	onChange: (editorView: any) => void;
}

export interface State {
	activityProvider: string;
	document?: string;
	editorEnabled: boolean;
	mentionProvider: string;
	reloadEditor: boolean;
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

	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const onChange = (editorView: any) => {
		const { schema, doc } = editorView.state;
		const document = new JIRATransformer(schema).encode(doc);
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
					} as RenderEditorProps)}
			<legend>Output:</legend>
			<pre>{document}</pre>
		</div>
	);
}
