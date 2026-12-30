/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useCallback, useMemo, useState } from 'react';

import { cssMap, jsx } from '@compiled/react';
import { useIntl } from 'react-intl';

import type { OnOpenChangeArgs } from '@atlaskit/dropdown-menu/types';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { messages } from '@atlaskit/editor-common/messages/table';
import { cellBackgroundColorPaletteNew } from '@atlaskit/editor-common/ui-color';
import ColorPalette from '@atlaskit/editor-common/ui-color/ColorPalette';
import cellBackgroundColorPalette from '@atlaskit/editor-common/ui-color/ColorPalette/cellBackgroundColorPalette';
import { backgroundPaletteTooltipMessages } from '@atlaskit/editor-common/ui-color/ColorPalette/paletteMessagesTokenModeNames';
import { getSelectedRowAndColumnFromPalette } from '@atlaskit/editor-common/ui-color/ColorPalette/utils';
import { ArrowKeyNavigationProvider } from '@atlaskit/editor-common/ui-menu/ArrowKeyNavigationProvider';
import { ArrowKeyNavigationType } from '@atlaskit/editor-common/ui-menu/ArrowKeyNavigationProvider/types';
import { hexToEditorBackgroundPaletteColor } from '@atlaskit/editor-palette/background';
import { NestedDropdownRightIcon } from '@atlaskit/editor-toolbar/nested-dropdown-right-icon';
import { PaintBucketIcon } from '@atlaskit/editor-toolbar/paint-bucket-icon';
import { ToolbarNestedDropdownMenu } from '@atlaskit/editor-toolbar/toolbar-nested-dropdown-menu';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';
import { token } from '@atlaskit/tokens';

import { closeActiveTableMenu, setFocusToCellMenu } from '../../../../pm-plugins/commands';
import { setColorWithAnalytics } from '../../../../pm-plugins/commands/commands-with-analytics';
import { getPluginState } from '../../../../pm-plugins/plugin-factory';
import { colorPaletteColumns, colorPalletteColumns } from '../../../../ui/consts';
import { useTableMenuContext } from '../TableMenuContext';
import type { TableMenuComponentsParams } from '../types';

const colorPaletteStyles = cssMap({
	container: {
		paddingBlock: token('space.100'),
	},
	elemAfter: {
		display: 'flex',
		alignItems: 'center',
		gap: token('space.050'),
	},
	colorPreview: {
		width: '14px',
		height: '14px',
		borderColor: token('color.border'),
		borderRadius: token('radius.small'),
		borderStyle: 'solid',
		borderWidth: token('border.width'),
		flexShrink: 0,
	},
});

// Enter and Space on the trigger dispatch a click with no pointer details.
const isKeyboardEvent = (event: OnOpenChangeArgs['event']): boolean =>
	!!event && (event.type === 'keydown' || ('detail' in event && event.detail === 0));

export const BackgroundColorItem = ({
	api,
}: TableMenuComponentsParams): React.JSX.Element | null => {
	const { editorView, hideBackgroundColor, submenuRef } = useTableMenuContext() ?? {};
	const { formatMessage } = useIntl();
	const { selectedColor, selectedColorRaw } = useMemo(() => {
		if (!editorView) {
			return {
				selectedColor: '#ffffff',
				selectedColorRaw: '#ffffff',
			};
		}

		const { targetCellPosition } = getPluginState(editorView.state);
		const node = targetCellPosition ? editorView.state.doc.nodeAt(targetCellPosition) : null;

		return {
			selectedColor: hexToEditorBackgroundPaletteColor(node?.attrs?.background || '#ffffff'),
			selectedColorRaw: node?.attrs?.background || '#ffffff',
		};
	}, [editorView]);

	const [isPaletteOpen, setIsPaletteOpen] = useState(false);
	const [isPaletteOpenedByKeyboard, setIsPaletteOpenedByKeyboard] = useState(false);

	const onPaletteOpenChange = useCallback(({ isOpen, event }: OnOpenChangeArgs) => {
		setIsPaletteOpen(isOpen);
		setIsPaletteOpenedByKeyboard(isOpen && isKeyboardEvent(event));
	}, []);

	const onPaletteKeyDown = useCallback((event: React.KeyboardEvent) => {
		if (
			// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
			event.key === 'Escape' &&
			fg('platform-dst-top-layer') &&
			isExperimentEnabled('platform_editor_table_menu_fixes')
		) {
			// The top layer gives Escape to the newest layer, such as a swatch tooltip, and skips
			// cancelled events, so cancel it to keep the cell menu open while the palette closes.
			event.preventDefault();
			setIsPaletteOpen(false);
		}
	}, []);

	const onClick = useCallback(
		(color: string) => {
			if (!editorView) {
				return;
			}

			setColorWithAnalytics(api?.analytics?.actions)(
				INPUT_METHOD.TABLE_CONTEXT_MENU,
				color,
				editorView,
			)(editorView.state, editorView.dispatch);
			// The floating contextual button reopens the cell menu while this flag is set.
			if (
				getPluginState(editorView.state).isCellMenuOpenByKeyboard &&
				isExperimentEnabled('platform_editor_table_menu_fixes')
			) {
				setFocusToCellMenu(false)(editorView.state, editorView.dispatch);
			}
			api?.core.actions.execute(closeActiveTableMenu(api));
			api?.core.actions.focus();
		},
		[api, editorView],
	);
	const colorPreviewStyle = useMemo(() => ({ backgroundColor: selectedColor }), [selectedColor]);

	const isMoreColorsEnabled = expValEquals(
		'platform_editor_lovability_text_bg_color',
		'isEnabled',
		true,
	);

	const activePalette = isMoreColorsEnabled
		? cellBackgroundColorPaletteNew
		: cellBackgroundColorPalette;
	const activeCols = isMoreColorsEnabled ? colorPaletteColumns : colorPalletteColumns;

	const paletteOptions = useMemo(() => {
		return {
			palette: activePalette,
			paletteColorTooltipMessages: backgroundPaletteTooltipMessages,
			hexToPaletteColor: hexToEditorBackgroundPaletteColor,
		};
	}, [activePalette]);

	if (isExperimentEnabled('platform_editor_table_hide_background_color') && hideBackgroundColor) {
		return null;
	}

	const colorPalette = (
		<ColorPalette
			ariaLabel={
				isExperimentEnabled('platform_editor_lovability_colors_a11y_fixes')
					? formatMessage(messages.backgroundColor)
					: undefined
			}
			cols={activeCols}
			onClick={onClick}
			selectedColor={selectedColorRaw}
			paletteOptions={paletteOptions}
		/>
	);

	const { selectedRowIndex, selectedColumnIndex } = getSelectedRowAndColumnFromPalette(
		activePalette,
		selectedColorRaw,
		activeCols,
	);

	return (
		<ToolbarNestedDropdownMenu
			isOpen={isExperimentEnabled('platform_editor_table_menu_fixes') ? isPaletteOpen : undefined}
			onOpenChange={
				isExperimentEnabled('platform_editor_table_menu_fixes') ? onPaletteOpenChange : undefined
			}
			elemBefore={<PaintBucketIcon color="currentColor" label="" size="small" />}
			elemAfter={
				<Box xcss={colorPaletteStyles.elemAfter}>
					{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop */}
					<div css={colorPaletteStyles.colorPreview} style={colorPreviewStyle} />
					<NestedDropdownRightIcon label="" size="small" />
				</Box>
			}
			text={formatMessage(messages.backgroundColor)}
		>
			<Box ref={submenuRef} xcss={colorPaletteStyles.container} onKeyDown={onPaletteKeyDown}>
				{/* The top layer menu already moves focus into the palette and handles its arrow keys. */}
				{isExperimentEnabled('platform_editor_table_menu_fixes') &&
				!fg('platform-dst-top-layer') &&
				fg('platform-dst-new-menu') ? (
					<ArrowKeyNavigationProvider
						type={ArrowKeyNavigationType.COLOR}
						listenOnPalette
						selectedRowIndex={selectedRowIndex}
						selectedColumnIndex={selectedColumnIndex}
						isOpenedByKeyboard={isPaletteOpenedByKeyboard}
						isPopupPositioned
						// The dropdown closes the palette on Escape and returns focus to its trigger.
						ignoreEscapeKey
					>
						{colorPalette}
					</ArrowKeyNavigationProvider>
				) : (
					colorPalette
				)}
			</Box>
		</ToolbarNestedDropdownMenu>
	);
};
