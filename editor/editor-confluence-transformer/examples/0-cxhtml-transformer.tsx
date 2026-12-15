/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { memo, useCallback, useRef, useState } from 'react';

/* eslint-disable @typescript-eslint/consistent-type-imports */
import { css, jsx } from '@compiled/react';
import { pd } from 'pretty-data';

// eslint-disable-next-line  no-restricted-imports -- Legacy package outside of AFM lacks entry points
import { MockActivityResource } from '@atlaskit/activity/dist/es5/support';
import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/default/button';
import type { EditorActions } from '@atlaskit/editor-core/actions';
import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
import type { EditorProps } from '@atlaskit/editor-core/editor';
import { EditorContext } from '@atlaskit/editor-core/EditorContext';
import { useUniversalPreset } from '@atlaskit/editor-core/preset-universal/useUniversalPreset';
import { usePreset } from '@atlaskit/editor-core/use-preset';
import { WithEditorActions } from '@atlaskit/editor-core/WithEditorActions';
import { highlightPlugin } from '@atlaskit/editor-plugins/highlight';
import type { Node } from '@atlaskit/editor-prosemirror/model';
import { storyContextIdentifierProviderFactory } from '@atlaskit/editor-test-helpers/context-identifier-provider';
import { TitleInput } from '@atlaskit/editor-test-helpers/example-helpers/PageElements';
import { storyMediaProviderFactory } from '@atlaskit/editor-test-helpers/media-provider';
import { macroProvider } from '@atlaskit/editor-test-helpers/mock-macro-provider';
import Spinner from '@atlaskit/spinner/spinner';
import { token } from '@atlaskit/tokens';
import { getEmojiResource } from '@atlaskit/util-data-test/get-emoji-resource';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';
import { getMockTaskDecisionResource } from '@atlaskit/util-data-test/task-decision-story-data';

import {
	CODE_MACRO,
	JIRA_ISSUE,
	JIRA_ISSUES_LIST,
	PANEL_MACRO,
	INLINE_EXTENSION,
	EXTENSION,
	BODIED_EXTENSION,
	BODIED_NESTED_EXTENSION,
	DATE,
} from '../example-helpers/cxhtml-test-data';
import { ConfluenceTransformer } from '../src';
const content = css({
	paddingTop: 0,
	paddingRight: token('space.250'),
	paddingBottom: 0,
	paddingLeft: token('space.250'),
	height: '100%',
	background: '#fff',
	boxSizing: 'border-box',
});

const clickableSpan = css({
	cursor: 'pointer',
});

const fieldsetStyle = css({
	marginTop: token('space.250'),
	marginBottom: token('space.250'),
});

const textareaStyle = css({
	boxSizing: 'border-box',
	border: `${token('border.width')} solid lightgray`,
	fontFamily: 'monospace',
	paddingTop: token('space.150'),
	paddingRight: token('space.150'),
	paddingBottom: token('space.150'),
	paddingLeft: token('space.150'),
	width: '100%',
	height: '100px',
});

const preStyle = css({
	whiteSpace: 'pre-wrap',
	wordBreak: 'break-all',
});

const spinnerContainerStyle = css({
	paddingTop: token('space.250'),
	paddingRight: token('space.250'),
	paddingBottom: token('space.250'),
	paddingLeft: token('space.250'),
});

const SaveAndCancelButtons = (props: any) => (
	<ButtonGroup>
		<Button
			appearance="primary"
			onClick={() =>
				props.editorActions
					.getValue()
					// eslint-disable-next-line no-console
					.then((value: Node) => console.log(value.toJSON()))
			}
		>
			Publish
		</Button>
		<Button appearance="subtle" onClick={() => props.editorActions.clear()}>
			Close
		</Button>
	</ButtonGroup>
);

const providers = {
	emojiProvider: getEmojiResource({
		uploadSupported: true,
	}),
	mentionProvider: Promise.resolve(mentionResourceProvider),
	activityProvider: Promise.resolve(new MockActivityResource()),
	macroProvider: Promise.resolve(macroProvider),
	taskDecisionProvider: Promise.resolve(getMockTaskDecisionResource()),
	contextIdentifierProvider: storyContextIdentifierProviderFactory(),
};
const mediaProvider = storyMediaProviderFactory();

type ExampleProps = {
	onChange: Function;
};

type ExampleState = {
	input: string;
	output: string;
};

const ComposableEditorWrapper = (props: EditorProps) => {
	const universalPreset = useUniversalPreset({ props });
	const { preset } = usePreset(() => {
		return universalPreset.add(highlightPlugin);
	}, [universalPreset]);
	return (
		<ComposableEditor
			preset={preset}
			appearance={props.appearance}
			contentMode={props.contentMode}
			contentComponents={props.contentComponents}
			primaryToolbarIconBefore={props.primaryToolbarIconBefore}
			secondaryToolbarComponents={props.secondaryToolbarComponents}
			persistScrollGutter={props.persistScrollGutter}
			quickInsert={props.quickInsert}
			shouldFocus={props.shouldFocus}
			disabled={props.disabled}
			contextPanel={props.contextPanel}
			errorReporterHandler={props.errorReporterHandler}
			contentTransformerProvider={props.contentTransformerProvider}
			maxHeight={props.maxHeight}
			minHeight={props.minHeight}
			defaultValue={props.defaultValue}
			assistiveLabel={props.assistiveLabel}
			assistiveDescribedBy={props.assistiveDescribedBy}
			popupsMountPoint={props.popupsMountPoint}
			popupsBoundariesElement={props.popupsBoundariesElement}
			popupsScrollableElement={props.popupsScrollableElement}
			editorActions={props.editorActions}
			onEditorReady={props.onEditorReady}
			onDestroy={props.onDestroy}
			onChange={props.onChange}
			onCancel={props.onCancel}
			extensionProviders={props.extensionProviders}
			UNSAFE_useAnalyticsContext={props.UNSAFE_useAnalyticsContext}
			useStickyToolbar={props.useStickyToolbar}
			featureFlags={props.featureFlags}
			onSave={props.onSave}
			sanitizePrivateContent={props.sanitizePrivateContent}
			media={props.media}
			collabEdit={props.collabEdit}
			primaryToolbarComponents={props.primaryToolbarComponents}
			allowUndoRedoButtons={props.allowUndoRedoButtons}
			linking={props.linking}
			activityProvider={props.activityProvider}
			searchProvider={props.searchProvider}
			annotationProviders={props.annotationProviders}
			collabEditProvider={props.collabEditProvider}
			presenceProvider={props.presenceProvider}
			emojiProvider={props.emojiProvider}
			taskDecisionProvider={props.taskDecisionProvider}
			legacyImageUploadProvider={props.legacyImageUploadProvider}
			mentionProvider={props.mentionProvider}
			autoformattingProvider={props.autoformattingProvider}
			macroProvider={props.macroProvider}
			contextIdentifierProvider={props.contextIdentifierProvider}
			onSSRMeasure={props.onSSRMeasure}
			__livePage={props.__livePage}
			skipValidation={props.skipValidation}
			syncedBlockProvider={props.syncedBlockProvider}
		/>
	);
};

// The class only re-rendered when its own state changed. `memo` gives the same result here because
// the wrapper passes a stable `onChange`.
const Example = memo(function Example({ onChange }: ExampleProps) {
	const [input, setInput] = useState<ExampleState['input']>('');

	const inputRef = useRef<HTMLTextAreaElement>(null);

	const handleImportClick = () => setInput(inputRef.current?.value ?? '');
	const handleInsertCodeClick = () => setInput(CODE_MACRO);
	const handleInsertJiraIssueClick = () => setInput(JIRA_ISSUE);
	const handleInsertJiraIssuesListClick = () => setInput(JIRA_ISSUES_LIST);
	const handleInsertPanelClick = () => setInput(PANEL_MACRO);
	const handleInsertInlineExtensionClick = () => setInput(INLINE_EXTENSION);
	const handleInsertExtensionClick = () => setInput(EXTENSION);
	const handleInsertBodiedExtensionClick = () => setInput(BODIED_EXTENSION);
	const handleInsertNestedMacroClick = () => setInput(BODIED_NESTED_EXTENSION);
	const handleInsertDateClick = () => setInput(DATE);

	return (
		<div>
			<fieldset css={fieldsetStyle}>
				<legend>Input</legend>
				{/* eslint-disable-next-line @atlaskit/design-system/no-html-textarea */}
				<textarea css={textareaStyle} ref={inputRef} />
				<button onClick={handleImportClick}>Import</button>
				<button onClick={handleInsertCodeClick}>Code</button>
				<button onClick={handleInsertPanelClick}>Panel</button>
				<button onClick={handleInsertJiraIssueClick}>JIRA Issue</button>
				<button onClick={handleInsertJiraIssuesListClick}>JIRA Issues List</button>
				<button onClick={handleInsertInlineExtensionClick}>Inline Extension</button>
				<button onClick={handleInsertExtensionClick}>Extension</button>
				<button onClick={handleInsertBodiedExtensionClick}>Bodied Extension</button>
				<button onClick={handleInsertNestedMacroClick}>Nested Extensions</button>
				<button onClick={handleInsertDateClick}>Date</button>
			</fieldset>
			<div css={content}>
				<EditorContext>
					<WithEditorActions
						render={(actions) => (
							<ComposableEditorWrapper
								appearance="full-page"
								allowTextColor={true}
								allowTables={{
									allowColumnResizing: true,
									allowMergeCells: true,
									allowBackgroundColor: true,
									allowNumberColumn: true,
								}}
								allowPanel={true}
								allowExtension={true}
								allowConfluenceInlineComment={true}
								allowDate={true}
								emojiProvider={providers.emojiProvider}
								mentionProvider={providers.mentionProvider}
								activityProvider={providers.activityProvider}
								macroProvider={providers.macroProvider}
								taskDecisionProvider={providers.taskDecisionProvider}
								contextIdentifierProvider={providers.contextIdentifierProvider}
								media={{ provider: mediaProvider, allowMediaSingle: true }}
								contentTransformerProvider={(schema) => new ConfluenceTransformer(schema)}
								placeholder="Write something..."
								shouldFocus={false}
								onChange={() => onChange(actions)}
								defaultValue={input}
								key={input}
								contentComponents={
									<TitleInput innerRef={(ref?: HTMLElement) => ref && ref.focus()} />
								}
								primaryToolbarComponents={
									<WithEditorActions
										render={(actions) => <SaveAndCancelButtons editorActions={actions} />}
									/>
								}
							/>
						)}
					/>
				</EditorContext>
			</div>
		</div>
	);
});

export type ExampleWrapperProps = {};
export type ExampleWrapperState = {
	cxhtml?: string;
	isMediaReady?: boolean;
	prettify?: boolean;
	story?: any;
};

/**
 * Confluence editor with the CXHTML it encodes to shown below.
 */
export default function ExampleWrapper(_props: ExampleWrapperProps): JSX.Element {
	const [state, setState] = useState<ExampleWrapperState>({
		cxhtml: '',
		prettify: true,
		isMediaReady: true,
	});

	const handleChange = useCallback((editorActions: EditorActions): void => {
		setState((prevState) => ({ ...prevState, isMediaReady: false }));

		// eslint-disable-next-line no-console
		console.log('Change');

		editorActions.getValue().then((value) => {
			// eslint-disable-next-line no-console
			console.log('Value has been resolved', value);
			setState((prevState) => ({
				...prevState,
				isMediaReady: true,
				cxhtml: value,
			}));
		});
	}, []);

	const togglePrettify = (): void => {
		setState((prevState) => ({ ...prevState, prettify: !prevState.prettify }));
	};

	const xml = state.prettify ? pd.xml(state.cxhtml || '') : state.cxhtml || '';

	return (
		<div>
			<Example onChange={handleChange} />
			<fieldset css={fieldsetStyle}>
				<legend>
					CXHTML output ({/* eslint-disable-next-line @atlaskit/design-system/no-html-checkbox */}
					<input type="checkbox" checked={state.prettify} onChange={togglePrettify} />
					<span
						onClick={togglePrettify}
						onKeyDown={togglePrettify}
						css={clickableSpan}
						role="button"
						tabIndex={0}
					>
						{' '}
						prettify
					</span>
					)
				</legend>
				{state.isMediaReady ? (
					<pre css={preStyle}>{xml}</pre>
				) : (
					<div css={spinnerContainerStyle}>
						<Spinner size="large" />
					</div>
				)}
			</fieldset>
		</div>
	);
}
