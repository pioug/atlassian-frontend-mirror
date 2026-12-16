/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useRef, useState } from 'react';

import { css, jsx } from '@compiled/react';
import type { IntlShape } from 'react-intl';

import { hexToEditorBorderPaletteColor } from '@atlaskit/editor-palette/border';
import BorderIcon from '@atlaskit/icon/core/border';
import ChevronDownIcon from '@atlaskit/icon/core/chevron-down';
import StrokeWeightLargeIcon from '@atlaskit/icon/core/stroke-weight-large';
import StrokeWeightMediumIcon from '@atlaskit/icon/core/stroke-weight-medium';
import StrokeWeightSmallIcon from '@atlaskit/icon/core/stroke-weight-small';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';

import { imageBorderMessages as messages } from '../media/messages/imageBorder';
import ColorPalette from '../ui-color/ColorPalette';
import borderColorPalette from '../ui-color/ColorPalette/Palettes/borderColorPalette';
import { borderPaletteTooltipMessages } from '../ui-color/ColorPalette/Palettes/paletteMessagesTokenModeNames';
import Popup from '../ui/Popup/TopLayerPopup';
import { DropdownMenuItem } from './DropdownMenu';
import BorderSubmenu from './DropdownMenu/BorderSubmenu';
import TopLayerDropdownMenu from './DropdownMenu/TopLayerDropdownMenu';
import type { MenuItem } from './DropdownMenu/types';
import ToolbarButton from './ToolbarButton/TopLayerToolbarButton';

/* eslint-disable @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- IconButton has no styling API for the editor's joined border controls. */
const toolbar = css({
	display: 'flex',
	'& button': {
		borderRadius: token('radius.medium'),
	},
	'& button:not([aria-expanded])': {
		borderTopRightRadius: 0,
		borderBottomRightRadius: 0,
	},
	'& button[aria-expanded]': {
		width: '16px',
		marginLeft: token('space.025'),
		borderTopLeftRadius: 0,
		borderBottomLeftRadius: 0,
	},
	'& button::after': {
		border: 'none',
	},
});

const toolbarHover = css({
	'&:hover button:not([aria-expanded="true"])': {
		backgroundColor: token('color.background.neutral.subtle.hovered'),
		'&:hover': {
			backgroundColor: token('color.background.neutral.hovered'),
		},
	},
});

/* eslint-enable @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors */

const contextualMenuArrow = css({
	display: 'flex',
	'&::after': {
		content: "'›'",
		marginLeft: token('space.050'),
		color: token('color.icon'),
	},
});

const buttonStyleBase = css({
	height: '26px',
	width: '26px',
	padding: 0,
	borderRadius: token('radius.small'),
	backgroundColor: token('color.background.neutral'),
	border: `${token('border.width')} solid ${token('color.border')}`,
	cursor: 'pointer',
	display: 'block',
});

const selectedStyle = css({ backgroundColor: token('color.text') });

const buttonWrapperStyle = css({
	borderColor: 'transparent',
	borderStyle: 'solid',
	borderWidth: token('border.width'),
	marginTop: token('space.025'),
	marginRight: token('space.075'),
	marginBottom: token('space.025'),
	marginLeft: token('space.025'),
	overflow: 'hidden',
	display: 'flex',
	alignItems: 'center',
	paddingTop: token('space.025'),
	paddingRight: token('space.025'),
	paddingBottom: token('space.025'),
	paddingLeft: token('space.025'),
	borderRadius: token('radius.medium'),
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'&:focus-within, &:focus, &:hover': {
		borderColor: token('color.border'),
	},
});

const dropdownOptionButton = css({
	backgroundColor: 'transparent',
	borderWidth: token('border.width.selected'),
	borderStyle: 'solid',
	borderColor: 'transparent',
	display: 'flex',
	width: '100%',
	alignItems: 'center',
	justifyContent: 'space-between',
	padding: 0,
	'&:focus': {
		backgroundColor: token('color.background.neutral.subtle.hovered'),
		borderColor: token('color.border.focused'),
	},
});

type Props = {
	intl: IntlShape;
	borderColor?: string;
	borderSize?: number;
	colorLabel: string;
	sizeLabel: string;
	testIdPrefix: string;
	setBorderColor: (color: string) => void;
	setBorderSize: (size: number) => void;
	toggleBorder: () => void;
};

type Submenu = 'color' | 'size';

const sizes = [
	{ value: 1, label: messages.borderSizeSubtle, Icon: StrokeWeightSmallIcon },
	{ value: 2, label: messages.borderSizeMedium, Icon: StrokeWeightMediumIcon },
	{ value: 3, label: messages.borderSizeBold, Icon: StrokeWeightLargeIcon },
];

const paletteOptions = {
	palette: borderColorPalette,
	paletteColorTooltipMessages: borderPaletteTooltipMessages,
	hexToPaletteColor: hexToEditorBorderPaletteColor,
};

function opensSubmenu(key: string): boolean {
	return key === 'Enter' || key === ' ' || key === 'ArrowRight';
}

function BorderMenuContent({ picker, onClose }: { picker: Props; onClose: () => void }) {
	const {
		intl: { formatMessage },
		testIdPrefix,
	} = picker;
	const [active, setActive] = useState<Submenu | null>(null);
	const colorRow = useRef<HTMLDivElement>(null);
	const sizeRow = useRef<HTMLDivElement>(null);

	function toggle(kind: Submenu) {
		setActive(active === kind ? null : kind);
	}

	function selectColor(color: string) {
		picker.setBorderColor(color);
		onClose();
	}

	function selectSize(size: number) {
		picker.setBorderSize(size);
		onClose();
	}

	function skipHandledKeys(event: KeyboardEvent) {
		// The parent menu owns Tab even when the submenu handles the other keys.
		if (active) {
			return event.key !== 'Tab';
		}
		return event.key === 'Escape' || opensSubmenu(event.key);
	}

	const colorOptions = (
		<ColorPalette
			isMenuPalette
			selectedColor={picker.borderColor ?? null}
			paletteOptions={paletteOptions}
			onClick={selectColor}
		/>
	);
	const sizeOptions = sizes.map(({ value, label, Icon }) => {
		const name = formatMessage(label);
		const selected = value === picker.borderSize;
		return (
			<Tooltip key={value} content={name}>
				<span css={buttonWrapperStyle}>
					<button
						type="button"
						css={[buttonStyleBase, selected && selectedStyle]}
						aria-label={name}
						role="menuitemradio"
						aria-checked={selected}
						onClick={() => selectSize(value)}
						onMouseDown={(event) => event.preventDefault()}
					>
						<Icon
							color={selected ? token('color.icon.inverse') : 'currentColor'}
							spacing="spacious"
							label=""
						/>
					</button>
				</span>
			</Tooltip>
		);
	});

	function renderItem(kind: Submenu) {
		const isColor = kind === 'color';
		const rowRef = isColor ? colorRow : sizeRow;
		function closeSubmenu(event: KeyboardEvent) {
			event.preventDefault();
			event.stopPropagation();
			setActive(null);
			rowRef.current?.querySelector('button')?.focus();
		}

		const expanded = active === kind;
		const name = isColor ? 'Color' : 'Size';
		const item: MenuItem = {
			key: kind,
			value: { name: kind },
			'data-testid': 'dropdown-item__' + name,
			'aria-label': '',
			wrapperTabIndex: null,
			content: (
				<div>
					<button
						type="button"
						aria-label={formatMessage(
							isColor
								? messages.borderColorDropdownAriaLabel
								: messages.borderSizeDropdownAriaLabel,
						)}
						data-testid={testIdPrefix + '-dropdown-button-' + kind}
						css={dropdownOptionButton}
						aria-haspopup="menu"
						aria-expanded={expanded}
						onKeyDown={(event) => {
							if (opensSubmenu(event.key)) {
								event.preventDefault();
								toggle(kind);
							}
						}}
					>
						<Text>{formatMessage(isColor ? messages.borderColor : messages.borderSize)}</Text>
						<div css={contextualMenuArrow} />
					</button>
				</div>
			),
		};

		function activate() {
			toggle(kind);
		}

		return (
			<div ref={rowRef}>
				<DropdownMenuItem item={item} onItemActivated={activate} />
				<BorderSubmenu
					anchorRef={rowRef}
					isOpen={expanded}
					onClose={closeSubmenu}
					label={isColor ? picker.colorLabel : picker.sizeLabel}
				>
					{isColor ? colorOptions : sizeOptions}
				</BorderSubmenu>
			</div>
		);
	}

	return (
		<TopLayerDropdownMenu onClose={onClose} disableArrowKeyNavigation={skipHandledKeys}>
			{renderItem('color')}
			{renderItem('size')}
		</TopLayerDropdownMenu>
	);
}

export default function TopLayerBorderPicker(props: Props): React.JSX.Element {
	const {
		intl: { formatMessage },
		borderColor,
		toggleBorder,
	} = props;
	const target = useRef<HTMLDivElement>(null);
	const popoverRef = useRef<HTMLDivElement>(null);
	const [isOpen, setIsOpen] = useState(false);
	const close = () => setIsOpen(false);
	useManualLightDismiss({
		isOpen,
		popoverRef,
		onClose: close,
	});

	function handleClick() {
		setIsOpen(!isOpen);
	}

	const enabled = !!borderColor;
	const toggleLabel = formatMessage(enabled ? messages.removeBorder : messages.addBorder);
	const optionsLabel = formatMessage(messages.borderOptions);
	return (
		<div>
			<div css={[toolbar, !enabled && toolbarHover]}>
				<ToolbarButton
					selected={enabled}
					onClick={toggleBorder}
					spacing="compact"
					aria-label={toggleLabel}
					title={toggleLabel}
					iconBefore={<BorderIcon color="currentColor" label="" spacing="spacious" />}
				/>
				<div ref={target}>
					<ToolbarButton
						selected={enabled || isOpen}
						aria-haspopup="menu"
						aria-expanded={isOpen}
						aria-label={optionsLabel}
						title={optionsLabel}
						spacing="compact"
						iconBefore={
							<ChevronDownIcon color="currentColor" spacing="spacious" label="" size="small" />
						}
						onClick={handleClick}
					/>
				</div>
			</div>
			<Popup
				popoverRef={popoverRef}
				isOpen={isOpen}
				target={target.current ?? undefined}
				role="menu"
				ariaLabel={optionsLabel}
			>
				<BorderMenuContent picker={props} onClose={close} />
			</Popup>
		</div>
	);
}
