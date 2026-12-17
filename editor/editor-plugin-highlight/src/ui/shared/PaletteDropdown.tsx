import React, { useMemo } from 'react';

import { useIntl } from 'react-intl';

import { highlightMessages } from '@atlaskit/editor-common/messages/highlight';
import TopLayerDropdown from '@atlaskit/editor-common/TopLayerDropdown';
import { highlightColorPaletteNew } from '@atlaskit/editor-common/ui-color';
import ColorPalette from '@atlaskit/editor-common/ui-color/ColorPalette';
import {
	REMOVE_HIGHLIGHT_COLOR,
	highlightColorPalette,
} from '@atlaskit/editor-common/ui-color/ColorPalette/highlightColorPalette';
import { getSelectedRowAndColumnFromPalette } from '@atlaskit/editor-common/ui-color/ColorPalette/utils';
import { ArrowKeyNavigationProvider } from '@atlaskit/editor-common/ui-menu/ArrowKeyNavigationProvider';
import { ArrowKeyNavigationType } from '@atlaskit/editor-common/ui-menu/ArrowKeyNavigationProvider/types';
import { DropdownContainer } from '@atlaskit/editor-common/ui-menu/DropdownContainer';
import { hexToEditorTextBackgroundPaletteColor } from '@atlaskit/editor-palette/text-background-color';
import { akEditorMenuZIndex } from '@atlaskit/editor-shared-styles/constants';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

type PaletteDropdownProps = {
	activeColor: string | null;
	handleClickOutside: () => void;
	handleEscapeKeydown: () => void;
	isOpen: boolean;
	isOpenedByKeyboard: boolean;
	onColorChange: (color: string) => void;
	popupsBoundariesElement?: HTMLElement;
	popupsMountPoint?: HTMLElement;
	popupsScrollableElement?: HTMLElement;
	trigger: React.ReactElement;
};

const HIGHLIGHT_COLOR_PICKER_COLUMNS = 8;
const HIGHLIGHT_COLOR_PICKER_COLUMNS_NEW = 10;

export const PaletteDropdown = (props: PaletteDropdownProps): React.JSX.Element => {
	const { formatMessage } = useIntl();
	const {
		popupsMountPoint,
		popupsBoundariesElement,
		popupsScrollableElement,
		isOpen,
		activeColor,
		trigger,
		onColorChange,
		isOpenedByKeyboard,
		handleClickOutside: closePalette,
		handleEscapeKeydown,
	} = props;

	const isNewColorPaletteEnabled = expValEquals(
		'platform_editor_lovability_text_bg_color',
		'isEnabled',
		true,
	);

	const highlightPalette = useMemo(() => {
		if (isNewColorPaletteEnabled) {
			return highlightColorPaletteNew.filter((color) => {
				return color.value !== REMOVE_HIGHLIGHT_COLOR;
			});
		}
		return highlightColorPalette;
	}, [isNewColorPaletteEnabled]);

	const colorPickerColumns = isNewColorPaletteEnabled
		? HIGHLIGHT_COLOR_PICKER_COLUMNS_NEW
		: HIGHLIGHT_COLOR_PICKER_COLUMNS;

	// pixels, used to determine where to horizontally position the dropdown when space is limited
	// this should reflect the width of the dropdown when fully populated with colors, including translations due to layering
	const fitWidth = isNewColorPaletteEnabled ? 338 : 274;
	// 8 cols: 272 = (32 * 8) + (8 + 8)
	// 10 cols: 336 = (32 * 10) + (8 + 8)
	// Not sure where the extra 2px comes from

	const selectedColor = activeColor || (isNewColorPaletteEnabled ? REMOVE_HIGHLIGHT_COLOR : null);

	const { selectedRowIndex, selectedColumnIndex } = getSelectedRowAndColumnFromPalette(
		highlightPalette,
		selectedColor,
		colorPickerColumns,
	);

	const navigation = {
		type: ArrowKeyNavigationType.COLOR as const,
		selectedRowIndex,
		selectedColumnIndex,
		isOpenedByKeyboard,
		isPopupPositioned: true,
	};

	const palette = (
		<div data-testid="highlight-color-palette">
			<ColorPalette
				ariaLabel={
					isExperimentEnabled('platform_editor_lovability_colors_a11y_fixes')
						? formatMessage(highlightMessages.highlight)
						: undefined
				}
				isMenuPalette={fg('platform-dst-top-layer')}
				cols={colorPickerColumns}
				onClick={onColorChange}
				selectedColor={selectedColor}
				// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
				paletteOptions={{
					palette: highlightPalette,
					hexToPaletteColor: hexToEditorTextBackgroundPaletteColor,
				}}
			/>
		</div>
	);

	if (fg('platform-dst-top-layer')) {
		return (
			<TopLayerDropdown
				alignX="left"
				role="menu"
				ariaLabel={formatMessage(highlightMessages.highlight)}
				isOpen={isOpen}
				trigger={trigger}
				handleClickOutside={closePalette}
				handleEscapeKeydown={closePalette}
				arrowKeyNavigationProviderOptions={navigation}
			>
				<ArrowKeyNavigationProvider
					type={ArrowKeyNavigationType.COLOR}
					selectedRowIndex={selectedRowIndex}
					selectedColumnIndex={selectedColumnIndex}
					isOpenedByKeyboard={false}
					isPopupPositioned
					listenOnPalette
					ignoreEscapeKey
					closeOnTab
					handleClose={closePalette}
				>
					{palette}
				</ArrowKeyNavigationProvider>
			</TopLayerDropdown>
		);
	}

	return (
		<DropdownContainer
			mountTo={popupsMountPoint}
			boundariesElement={popupsBoundariesElement}
			scrollableElement={popupsScrollableElement}
			isOpen={isOpen}
			handleClickOutside={closePalette}
			handleEscapeKeydown={handleEscapeKeydown}
			zIndex={akEditorMenuZIndex}
			fitWidth={fitWidth}
			closeOnTab={true}
			arrowKeyNavigationProviderOptions={navigation}
			trigger={trigger}
		>
			{palette}
		</DropdownContainer>
	);
};
