import React, { useCallback, useId, useState } from 'react';

import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/default/button';
import { cssMap } from '@atlaskit/css';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import type { ExtractPresetAPI } from '@atlaskit/editor-common/preset/builder';
import { usePluginStateEffect } from '@atlaskit/editor-common/use-plugin-state-effect';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import { ChromelessEditor } from '@atlaskit/editor-core/appearance-editor-chromeless';
import { usePreset } from '@atlaskit/editor-core/use-preset';
import { highlightPlugin } from '@atlaskit/editor-plugin-highlight/highlightPlugin';
import { hyperlinkPlugin } from '@atlaskit/editor-plugin-hyperlink/hyperlinkPlugin';
import { listPlugin } from '@atlaskit/editor-plugin-list/list-plugin';
import { textColorPlugin } from '@atlaskit/editor-plugin-text-color/text-color-plugin';
import { textFormattingPlugin } from '@atlaskit/editor-plugin-text-formatting/text-formatting-plugin';
import { toolbarListsIndentationPlugin } from '@atlaskit/editor-plugin-toolbar-lists-indentation/toolbar-lists-indentation-plugin';
import { toolbarPlugin } from '@atlaskit/editor-plugin-toolbar/toolbar-plugin';
import { analyticsPlugin } from '@atlaskit/editor-plugins/analytics';
import { basePlugin } from '@atlaskit/editor-plugins/base';
import { blockTypePlugin } from '@atlaskit/editor-plugins/block-type';
import { contentInsertionPlugin } from '@atlaskit/editor-plugins/content-insertion';
import { copyButtonPlugin } from '@atlaskit/editor-plugins/copy-button';
import { decorationsPlugin } from '@atlaskit/editor-plugins/decorations';
import { editorDisabledPlugin } from '@atlaskit/editor-plugins/editor-disabled';
import { emojiPlugin } from '@atlaskit/editor-plugins/emoji';
import { expandPlugin } from '@atlaskit/editor-plugins/expand';
import { floatingToolbarPlugin } from '@atlaskit/editor-plugins/floating-toolbar';
import { guidelinePlugin } from '@atlaskit/editor-plugins/guideline';
import { mentionsPlugin } from '@atlaskit/editor-plugins/mentions';
import { quickInsertPlugin } from '@atlaskit/editor-plugins/quick-insert';
import { saveOnEnterPlugin } from '@atlaskit/editor-plugins/save-on-enter';
import { selectionPlugin } from '@atlaskit/editor-plugins/selection';
import { tablesPlugin } from '@atlaskit/editor-plugins/table';
import { typeAheadPlugin } from '@atlaskit/editor-plugins/type-ahead';
import { widthPlugin } from '@atlaskit/editor-plugins/width';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { storyContextIdentifierProviderFactory } from '@atlaskit/editor-test-helpers/context-identifier-provider';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import Toggle from '@atlaskit/toggle/toggle';
import { token } from '@atlaskit/tokens';
import { getEmojiProvider } from '@atlaskit/util-data-test/get-emoji-provider';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';

const styles = cssMap({
	container: {
		paddingTop: token('space.200'),
		paddingRight: token('space.200'),
		paddingBottom: token('space.200'),
		paddingLeft: token('space.200'),
		marginTop: token('space.200'),
		marginRight: token('space.200'),
		marginBottom: token('space.200'),
		marginLeft: token('space.200'),
		borderStyle: 'solid',
		borderWidth: token('border.width'),
		borderColor: token('color.border'),
		borderRadius: token('radius.small'),
	},
	toggle: {
		paddingBlock: token('space.100'),
		marginTop: token('space.200'),
		marginRight: token('space.200'),
		marginBottom: token('space.200'),
		marginLeft: token('space.200'),
	},
});

// Mentions and emojis need providers. These mock providers serve sample data.
const mentionProvider = Promise.resolve(mentionResourceProvider);
const emojiProvider = getEmojiProvider();
const contextIdentifierProvider = storyContextIdentifierProviderFactory();

type PresetOptions = {
	isSaveOnEnterEnabled: boolean;
	isToolbarEnabled: boolean;
	onSave: (editorView: EditorView) => void;
};

const createPreset = (
	builder: Parameters<Parameters<typeof usePreset>[0]>[0],
	{ isToolbarEnabled, isSaveOnEnterEnabled, onSave }: PresetOptions,
) =>
	builder
		.add(basePlugin)
		// IMPORTANT: Toolbar plugin must be declared first.
		.add([
			toolbarPlugin,
			{
				// when isToolbarEnabled is false, default to 'always-pinned' for chromeless editor this will just hide all toolbars
				contextualFormattingEnabled: isToolbarEnabled ? 'always-inline' : 'always-pinned',
			},
		])
		.add(textColorPlugin)
		.add(highlightPlugin)
		.add(listPlugin)
		.add([
			toolbarListsIndentationPlugin,
			{ showIndentationButtons: false, allowHeadingAndParagraphIndentation: false },
		])
		.add(hyperlinkPlugin)
		.add(editorDisabledPlugin)
		.add([analyticsPlugin, {}])
		.add(blockTypePlugin)
		.add(copyButtonPlugin)
		.add(decorationsPlugin)
		.add(floatingToolbarPlugin)
		.add(typeAheadPlugin)
		.add(quickInsertPlugin)
		.add(selectionPlugin)
		.add(widthPlugin)
		.add(contentInsertionPlugin)
		.add(guidelinePlugin)
		.add(tablesPlugin)
		.add(textFormattingPlugin)
		.add(mentionsPlugin)
		.add([emojiPlugin, { emojiProvider }])
		.add([
			expandPlugin,
			{
				allowInsertion: true,
				allowInteractiveExpand: true,
				appearance: 'chromeless',
				__livePage: false,
			},
		])
		// Enter calls onSave, and Shift+Enter adds a new line.
		.maybeAdd([saveOnEnterPlugin, onSave], isSaveOnEnterEnabled);

type EditorApi = ExtractPresetAPI<ReturnType<typeof createPreset>>;

function logPluginState({
	textFormattingState,
	hyperlinkState,
}: {
	hyperlinkState: unknown;
	textFormattingState: unknown;
}): void {
	// eslint-disable-next-line no-console
	console.log('Plugin state changed', { textFormattingState, hyperlinkState });
}

/**
 * A toolbar outside the editor. It reads plugin state to show which marks and
 * lists are active, and runs editor commands through the editor API.
 */
function CustomToolbar({ editorApi }: { editorApi: EditorApi | undefined }) {
	const {
		strongActive,
		strongDisabled,
		emActive,
		emDisabled,
		bulletListActive,
		bulletListDisabled,
		orderedListActive,
		orderedListDisabled,
		activeLinkMark,
		editorDisabled,
	} = useSharedPluginStateWithSelector(
		editorApi,
		['textFormatting', 'list', 'hyperlink', 'editorDisabled'],
		(states) => ({
			strongActive: states.textFormattingState?.strongActive,
			strongDisabled: states.textFormattingState?.strongDisabled,
			emActive: states.textFormattingState?.emActive,
			emDisabled: states.textFormattingState?.emDisabled,
			bulletListActive: states.listState?.bulletListActive,
			bulletListDisabled: states.listState?.bulletListDisabled,
			orderedListActive: states.listState?.orderedListActive,
			orderedListDisabled: states.listState?.orderedListDisabled,
			activeLinkMark: states.hyperlinkState?.activeLinkMark,
			// Commands still change the document of a disabled editor, so the toolbar must stop them.
			editorDisabled: states.editorDisabledState?.editorDisabled,
		}),
	);

	// Run side effects when plugin state changes, for example analytics or network requests.
	usePluginStateEffect(editorApi, ['textFormatting', 'hyperlink'], logPluginState);

	const execute = editorApi?.core?.actions.execute;

	return (
		<ButtonGroup label="Custom toolbar">
			<Button
				isDisabled={editorDisabled || strongDisabled}
				isSelected={strongActive}
				onClick={() =>
					execute?.(editorApi?.textFormatting?.commands.toggleStrong(INPUT_METHOD.TOOLBAR))
				}
			>
				Bold
			</Button>
			<Button
				isDisabled={editorDisabled || emDisabled}
				isSelected={emActive}
				onClick={() =>
					execute?.(editorApi?.textFormatting?.commands.toggleEm(INPUT_METHOD.TOOLBAR))
				}
			>
				Italic
			</Button>
			<Button
				isDisabled={editorDisabled || bulletListDisabled}
				isSelected={bulletListActive}
				onClick={() => execute?.(editorApi?.list?.commands.toggleBulletList(INPUT_METHOD.TOOLBAR))}
			>
				Bullet list
			</Button>
			<Button
				isDisabled={editorDisabled || orderedListDisabled}
				isSelected={orderedListActive}
				onClick={() => execute?.(editorApi?.list?.commands.toggleOrderedList(INPUT_METHOD.TOOLBAR))}
			>
				Ordered list
			</Button>
			<Button
				isDisabled={editorDisabled || activeLinkMark !== undefined}
				onClick={() =>
					execute?.(editorApi?.hyperlink?.commands.showLinkToolbar(INPUT_METHOD.TOOLBAR))
				}
			>
				{activeLinkMark ? 'Active link' : 'Insert link'}
			</Button>
			<Button
				isDisabled={editorDisabled}
				onClick={() => execute?.(({ tr }) => tr.insertText('Knowing where your towel is.'))}
			>
				Insert text
			</Button>
			<Button onClick={() => editorApi?.core?.actions.blur()}>Blur</Button>
			<Button onClick={() => editorApi?.core?.actions.focus()}>Focus</Button>
		</ButtonGroup>
	);
}

function ExampleToggle({
	label,
	isChecked,
	onChange,
}: {
	isChecked: boolean;
	label: string;
	onChange: () => void;
}) {
	// A generated id pairs each toggle with its own label, also when a page shows the example twice.
	const id = useId();

	return (
		<Inline space="space.100" alignBlock="center">
			<Toggle id={id} isChecked={isChecked} onChange={onChange} />
			<label htmlFor={id}>{label}</label>
		</Inline>
	);
}

/**
 * Chromeless editor with a custom toolbar, save on Enter and a disabled state.
 */
export default function Editor(): React.JSX.Element {
	const [isToolbarEnabled, setIsToolbarEnabled] = useState(true);
	const [isSaveOnEnterEnabled, setIsSaveOnEnterEnabled] = useState(true);
	const [isDisabled, setIsDisabled] = useState(false);
	const [lastSaved, setLastSaved] = useState<string>();

	const onSave = useCallback((editorView: EditorView) => {
		setLastSaved(`${new Date().toLocaleTimeString()}: ${editorView.state.doc.textContent}`);
	}, []);

	const { preset, editorApi } = usePreset(
		(builder) => createPreset(builder, { isToolbarEnabled, isSaveOnEnterEnabled, onSave }),
		[isToolbarEnabled, isSaveOnEnterEnabled, onSave],
	);

	return (
		<Stack space="space.200">
			<Box xcss={styles.toggle}>
				<Stack space="space.100">
					<ExampleToggle
						label="Enable Inline Toolbar"
						isChecked={isToolbarEnabled}
						onChange={() => setIsToolbarEnabled(!isToolbarEnabled)}
					/>
					<ExampleToggle
						label="Save on Enter"
						isChecked={isSaveOnEnterEnabled}
						onChange={() => setIsSaveOnEnterEnabled(!isSaveOnEnterEnabled)}
					/>
					<ExampleToggle
						label="Disabled"
						isChecked={isDisabled}
						onChange={() => setIsDisabled(!isDisabled)}
					/>
				</Stack>
			</Box>
			<Box xcss={styles.container}>
				<Stack space="space.100">
					<CustomToolbar editorApi={editorApi} />
					<ChromelessEditor
						preset={preset}
						disabled={isDisabled}
						mentionProvider={mentionProvider}
						contextIdentifierProvider={contextIdentifierProvider}
					/>
				</Stack>
			</Box>
			{lastSaved && (
				<Box xcss={styles.toggle}>
					<Text testId="chromeless-last-saved">Saved at {lastSaved}</Text>
				</Box>
			)}
		</Stack>
	);
}
