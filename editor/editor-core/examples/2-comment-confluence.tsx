import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { DevTools } from '@af/editor-examples-helpers/utils/DevTools';
import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/default/button';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { HelpDialogPlugin } from '@atlaskit/editor-plugins/help-dialog';
import { highlightPlugin } from '@atlaskit/editor-plugins/highlight';
import { extensionHandlers } from '@atlaskit/editor-test-helpers/extensions';
import LockCircleIcon from '@atlaskit/icon/core/lock-locked';
import { token } from '@atlaskit/tokens';

import ToolsDrawer from '../example-helpers/ToolsDrawer';
import { name, version } from '../package.json';
import type { EditorProps } from '../src';
import { ComposableEditor } from '../src/composable-editor';
import { useUniversalPreset } from '../src/preset-universal';
import CollapsedEditor from '../src/ui/CollapsedEditor';
import EditorContext from '../src/ui/EditorContext';
import ToolbarHelp from '../src/ui/ToolbarHelp';
import WithEditorActions from '../src/ui/WithEditorActions';
import { usePreset } from '../src/use-preset';

const SAVE_ACTION = () => console.log('Save');
const CANCEL_ACTION = () => console.log('Cancel');
const EXPAND_ACTION = () => console.log('Expand');

const exampleDocument = {
	version: 1,
	type: 'doc',
	content: [
		{
			type: 'paragraph',
			content: [
				{ type: 'text', text: 'Some example document with emojis ' },
				{
					type: 'emoji',
					attrs: {
						shortName: ':catchemall:',
						id: 'atlassian-catchemall',
						text: ':catchemall:',
					},
				},
				{ type: 'text', text: ' and mentions ' },
				{
					type: 'mention',
					attrs: { id: '0', text: '@Carolyn', accessLevel: '' },
				},
				{ type: 'text', text: '. ' },
			],
		},
	],
};

type Props = {
	editorProps?: EditorProps;
	replacementDoc?: any;
};

type ConfluenceCommentEditorProps = {
	activityProvider: any;
	contextIdentifierProvider: any;
	disabled: boolean;
	editorProps?: EditorProps;
	emojiProvider: any;
	mediaProvider: any;
	mentionProvider: any;
	onChange: EditorProps['onChange'];
	taskDecisionProvider: any;
};

const initialPluginConfiguration = {
	insertBlockPlugin: {
		toolbarButtons: {
			insert: { enabled: true },
			media: { enabled: true },
			emoji: { enabled: true },
			codeBlock: { enabled: true },
		},
	},
};

// Help, panel and table options follow the Confluence comment preset.
const ConfluenceCommentEditor = ({
	activityProvider,
	contextIdentifierProvider,
	disabled,
	editorProps,
	emojiProvider,
	mediaProvider,
	mentionProvider,
	onChange,
	taskDecisionProvider,
}: ConfluenceCommentEditorProps): React.JSX.Element => {
	// The preset and the editor get the same props, so that the preset adds the media and grid plugins.
	const props: EditorProps = {
		appearance: 'comment',
		placeholder: 'What do you want to say?',
		allowAnalyticsGASV3: true,
		shouldFocus: true,
		quickInsert: true,
		allowTextColor: true,
		allowRule: true,
		allowTables: {
			advanced: true,
			allowTableAlignment: true,
			allowTableResizing: true,
		},
		allowPanel: {
			allowCustomPanel: true,
			allowCustomPanelEdit: true,
		},
		allowExpand: {
			allowInsertion: false,
		},
		allowHelpDialog: true,
		allowExtension: true,
		extensionHandlers,
		textFormatting: { responsiveToolbarMenu: true },
		disabled,
		activityProvider,
		mentionProvider,
		emojiProvider,
		media: {
			provider: mediaProvider,
			allowMediaSingle: true,
			allowResizing: true,
			allowResizingInTables: false,
		},
		taskDecisionProvider,
		contextIdentifierProvider,
		onChange,
		onSave: SAVE_ACTION,
		onCancel: CANCEL_ACTION,
		feedbackInfo: {
			product: 'confluence',
			packageVersion: version,
			packageName: name,
			labels: ['atlaskit-comment'],
		},
		...editorProps,
	};

	const universalPreset = useUniversalPreset({ props, initialPluginConfiguration });
	const { preset, editorApi } = usePreset(
		() => universalPreset.add(highlightPlugin),
		[universalPreset],
	);

	return (
		<ComposableEditor
			preset={preset}
			{...props}
			primaryToolbarComponents={
				<ToolbarHelp
					key="toolbar-help"
					editorApi={editorApi as ExtractInjectionAPI<HelpDialogPlugin>}
				/>
			}
			secondaryToolbarComponents={[<LockCircleIcon key="permission" label="Permissions" />]}
		/>
	);
};

const CommentEditorConfluence = ({ editorProps, replacementDoc }: Props): React.JSX.Element => {
	const [isExpanded, setIsExpanded] = useState(false);

	const onFocus = () => setIsExpanded(!isExpanded);

	return (
		<IntlProvider locale="en">
			<EditorContext>
				<WithEditorActions
					render={(actions) => (
						<ButtonGroup>
							<Button onClick={() => actions.replaceDocument(replacementDoc || exampleDocument)}>
								Load Document
							</Button>
							<Button onClick={() => actions.clear()}>Clear</Button>
						</ButtonGroup>
					)}
				/>
				<ToolsDrawer
					renderEditor={({
						mentionProvider,
						emojiProvider,
						mediaProvider,
						activityProvider,
						taskDecisionProvider,
						contextIdentifierProvider,
						onChange,
						disabled,
					}: any) => (
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						<div style={{ padding: token('space.250') }}>
							<CollapsedEditor
								placeholder="What do you want to say?"
								isExpanded={isExpanded}
								onFocus={onFocus}
								onExpand={EXPAND_ACTION}
							>
								<ConfluenceCommentEditor
									activityProvider={activityProvider}
									contextIdentifierProvider={contextIdentifierProvider}
									disabled={disabled}
									editorProps={editorProps}
									emojiProvider={emojiProvider}
									mediaProvider={mediaProvider}
									mentionProvider={mentionProvider}
									onChange={onChange}
									taskDecisionProvider={taskDecisionProvider}
								/>
							</CollapsedEditor>
						</div>
					)}
				/>

				<WithEditorActions
					render={(actions) => <DevTools editorView={actions._privateGetEditorView()} />}
				/>
			</EditorContext>
		</IntlProvider>
	);
};

export default CommentEditorConfluence;
