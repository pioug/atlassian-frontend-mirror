/**
 *
 * PLEASE DO NOT REMOVE THIS EXAMPLE
 * it is used on developer.atlassian.com documentation
 *
 * this is the page where it is used; https://developer.atlassian.com/cloud/jira/platform/apis/document/playground/
 *
 */
/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { JSX } from 'react';
import React from 'react';

// Preserve the wrapper's 10px padding, which is outside the bounded @atlaskit/css API.
import { css, jsx } from '@compiled/react';

import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { HelpDialogPlugin } from '@atlaskit/editor-plugins/help-dialog';
import { storyMediaProviderFactory } from '@atlaskit/editor-test-helpers/media-provider';
import type { EmojiProvider } from '@atlaskit/emoji/types';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import TextArea from '@atlaskit/textarea/text-area';
import { currentUser, getEmojiProvider } from '@atlaskit/util-data-test/get-emoji-provider';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';
import { getMockTaskDecisionResource } from '@atlaskit/util-data-test/task-decision-story-data';

import type { EditorActions, EditorProps } from '../src';
import { ComposableEditor } from '../src/composable-editor';
import { useUniversalPreset } from '../src/preset-universal';
import EditorContext from '../src/ui/EditorContext';
import ToolbarHelp from '../src/ui/ToolbarHelp';
import WithEditorActions from '../src/ui/WithEditorActions';
import { usePreset } from '../src/use-preset';
import { describeJsonSyntaxError } from './utils/adf-validation/json-lines';
import { pathToLabel, validateAdf } from './utils/adf-validation/validate-adf';

interface AdfState {
	/** Problems with the current input. The editor keeps the last valid document while any exist. */
	problems: string[];
}

const ADF_PROBLEMS_ID = 'adf-viewer-problems';

const wrapper = css({
	display: 'flex',
	paddingTop: '10px',
	paddingRight: '10px',
	paddingBottom: '10px',
	paddingLeft: '10px',
	flexDirection: 'column',
});

export const providers: any = {
	emojiProvider: getEmojiProvider({
		uploadSupported: true,
		currentUser,
	}) as Promise<EmojiProvider>,
	taskDecisionProvider: Promise.resolve(getMockTaskDecisionResource()),
	mentionProvider: Promise.resolve(mentionResourceProvider),
};

// Ignored via go/ees005
// eslint-disable-next-line @repo/internal/react/no-class-components
export default class Example extends React.Component<{}, AdfState> {
	private editorActions?: EditorActions;
	private adfTextArea?: HTMLTextAreaElement;
	state: AdfState = {
		problems: [],
	};

	render(): JSX.Element {
		return (
			<EditorContext>
				<div css={wrapper}>
					<div>
						<WithEditorActions
							render={(actions) => {
								this.editorActions = actions;
								return (
									<ComposableEditorWrapper
										onChange={this.handleEditorChange}
										appearance="full-page"
										allowRule={true}
										allowTextColor={true}
										allowTables={{
											allowControls: true,
										}}
										allowPanel={true}
										allowHelpDialog={true}
										placeholder="We support markdown! Try **bold**, `inline code`, or ``` for code blocks."
										// Ignored via go/ees005
										// eslint-disable-next-line react/jsx-key
										primaryToolbarComponents={[<ToolbarHelp editorApi={undefined} />]}
										media={{
											provider: storyMediaProviderFactory(),
											allowMediaSingle: true,
										}}
										{...providers}
									/>
								);
							}}
						/>
					</div>
					<div>
						<h2>ADF</h2>
						<TextArea
							onChange={this.handleAdfChange}
							isInvalid={this.state.problems.length > 0}
							aria-describedby={ADF_PROBLEMS_ID}
							ref={(ref: any) => (this.adfTextArea = ref)}
							placeholder='{"version": 1...'
							isMonospaced={true}
							minimumRows={20}
						/>
						<div id={ADF_PROBLEMS_ID} aria-live="polite">
							{this.state.problems.length > 0 && (
								<Stack as="ul" space="space.050">
									{this.state.problems.map((problem) => (
										<li key={problem}>
											<Text color="color.text.danger">{problem}</Text>
										</li>
									))}
								</Stack>
							)}
						</div>
					</div>
				</div>
			</EditorContext>
		);
	}

	private handleAdfChange = (e: { target: { value: string } }) => {
		const source = e.target.value;
		let parsed: unknown;
		try {
			parsed = JSON.parse(source);
		} catch (error) {
			const { message, line, column } = describeJsonSyntaxError(source, error);
			this.setState({ problems: [`Invalid JSON: ${message} (line ${line}, column ${column})`] });
			return;
		}

		// stage0 keeps documents with stage-0 nodes and marks, which the editor renders, valid.
		const { valid, errors } = validateAdf(parsed, { stage0: true });
		if (!valid) {
			this.setState({
				problems: Array.from(
					new Set(errors.map((error) => `${pathToLabel(error.path)}: ${error.message}`)),
				),
			});
			return;
		}

		try {
			this.editorActions?.replaceDocument(source);
		} catch (error) {
			this.setState({
				problems: [`The editor could not load this document: ${String(error)}`],
			});
			return;
		}
		this.setState({ problems: [] });
	};

	private handleEditorChange = () => {
		this.updateFields();
	};

	private updateFields = () => {
		if (!this.editorActions) {
			return;
		}

		this.editorActions.getValue().then((value) => {
			if (this.adfTextArea) {
				this.adfTextArea.value = JSON.stringify(value, null, 2);
				this.setState({ problems: [] });
			}
		});
	};
}

const ComposableEditorWrapper = (props: EditorProps) => {
	const initialPluginConfiguration = {
		tasksAndDecisionsPlugin: {
			allowBlockTaskItem: true,
		},
	};
	const universalPreset = useUniversalPreset({ props, initialPluginConfiguration });
	const { preset, editorApi } = usePreset(() => universalPreset, [universalPreset]);

	return (
		<ComposableEditor
			preset={preset}
			{...props}
			primaryToolbarComponents={
				<ToolbarHelp
					key={1}
					titlePosition="top"
					title="Help"
					editorApi={
						props.allowHelpDialog ? (editorApi as ExtractInjectionAPI<HelpDialogPlugin>) : undefined
					}
				/>
			}
		/>
	);
};
