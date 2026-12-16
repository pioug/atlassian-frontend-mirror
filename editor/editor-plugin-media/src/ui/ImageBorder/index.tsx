/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type MouseEvent,
	type MutableRefObject,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled, @typescript-eslint/consistent-type-imports
import { css, jsx } from '@emotion/react';
import type { IntlShape } from 'react-intl';

import type { BorderMarkAttributes } from '@atlaskit/adf-schema/border';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import type { CustomTriggerProps, OnOpenChangeArgs } from '@atlaskit/dropdown-menu/types';
import { imageBorderMessages as messages } from '@atlaskit/editor-common/media/imageBorder';
import Popup from '@atlaskit/editor-common/Popup';
import { DropdownMenuSharedCssClassName } from '@atlaskit/editor-common/styles/dropdown-menu';
import TopLayerBorderPicker from '@atlaskit/editor-common/TopLayerBorderPicker';
import ColorPalette from '@atlaskit/editor-common/ui-color/ColorPalette';
import borderColorPalette from '@atlaskit/editor-common/ui-color/ColorPalette/borderColorPalette';
import { borderPaletteTooltipMessages } from '@atlaskit/editor-common/ui-color/ColorPalette/paletteMessagesTokenModeNames';
import { getSelectedRowAndColumnFromPalette } from '@atlaskit/editor-common/ui-color/ColorPalette/utils';
import { ArrowKeyNavigationProvider } from '@atlaskit/editor-common/ui-menu/ArrowKeyNavigationProvider';
import { ArrowKeyNavigationType } from '@atlaskit/editor-common/ui-menu/ArrowKeyNavigationProvider/types';
import EditorDropdownMenu from '@atlaskit/editor-common/ui-menu/DropdownMenu';
import type { MenuItem } from '@atlaskit/editor-common/ui-menu/DropdownMenu/types';
import ToolbarButton from '@atlaskit/editor-common/ui-menu/ToolbarButton';
import { hexToEditorBorderPaletteColor } from '@atlaskit/editor-palette/border';
import BorderIcon from '@atlaskit/icon/core/border';
import ChevronDownIcon from '@atlaskit/icon/core/chevron-down';
import StrokeWeightLargeIcon from '@atlaskit/icon/core/stroke-weight-large';
import StrokeWeightMediumIcon from '@atlaskit/icon/core/stroke-weight-medium';
import StrokeWeightSmallIcon from '@atlaskit/icon/core/stroke-weight-small';
import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Text } from '@atlaskit/primitives/compiled/text';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

import {
	buttonStyle,
	buttonWrapperStyle,
	contextualMenuArrow,
	contextualSubMenu,
	dropdownWrapper,
	itemSpacing,
	menuItemDimensions,
	toolbarButtonWrapper,
} from './styles';

export interface ImageBorderProps {
	borderMark?: BorderMarkAttributes;
	intl: IntlShape;
	setBorder: (attrs: Partial<BorderMarkAttributes>) => void;
	toggleBorder: () => void;
}

const borderSizeOptions = [
	{ message: messages.borderSizeSubtle, value: 1, icon: StrokeWeightSmallIcon },
	{ message: messages.borderSizeMedium, value: 2, icon: StrokeWeightMediumIcon },
	{ message: messages.borderSizeBold, value: 3, icon: StrokeWeightLargeIcon },
];

const borderPaletteOptions = {
	palette: borderColorPalette,
	paletteColorTooltipMessages: borderPaletteTooltipMessages,
	hexToPaletteColor: hexToEditorBorderPaletteColor,
};

const BorderToggleButton = ({
	borderMark,
	intl,
	toggleBorder,
}: Pick<ImageBorderProps, 'borderMark' | 'intl' | 'toggleBorder'>) => {
	const label = intl.formatMessage(borderMark ? messages.removeBorder : messages.addBorder);
	return (
		<ToolbarButton
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop, @atlaskit/design-system/no-unsafe-style-overrides -- Used by the existing split button styles
			className="image-border-toolbar-btn"
			selected={Boolean(borderMark)}
			onClick={toggleBorder}
			spacing="compact"
			aria-label={label}
			iconBefore={<BorderIcon color="currentColor" label="" spacing="spacious" />}
			title={label}
		/>
	);
};

const ImageBorderDropdownTrigger = ({
	enabled,
	focusRef,
	label,
	triggerProps,
}: {
	enabled: boolean;
	focusRef: MutableRefObject<HTMLElement | null>;
	label: string;
	triggerProps: CustomTriggerProps<HTMLElement>;
}) => {
	const {
		triggerRef: adsRef,
		isSelected,
		onClick,
		onFocus,
		onBlur,
		'aria-expanded': ariaExpanded,
		'aria-controls': ariaControls,
		'aria-haspopup': ariaHasPopup,
	} = triggerProps;

	const setTriggerRef = useCallback(
		(element: HTMLElement | null) => {
			focusRef.current = element;
			if (typeof adsRef === 'function') {
				adsRef(element);
			} else if (adsRef) {
				(adsRef as MutableRefObject<HTMLElement | null>).current = element;
			}
		},
		[adsRef, focusRef],
	);

	const handleClick = useCallback(
		(event: MouseEvent<HTMLElement>) => {
			// The floating toolbar can prevent mouse down from moving focus to the trigger.
			event.currentTarget.focus({ preventScroll: true });
			onClick?.(event);
		},
		[onClick],
	);

	return (
		<ToolbarButton
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop, @atlaskit/design-system/no-unsafe-style-overrides -- Used by the existing split button styles
			className="image-border-toolbar-dropdown"
			ref={setTriggerRef}
			selected={enabled || isSelected}
			aria-label={label}
			aria-expanded={ariaExpanded}
			aria-controls={ariaControls}
			aria-haspopup={ariaHasPopup}
			title={label}
			spacing="compact"
			iconBefore={<ChevronDownIcon color="currentColor" spacing="spacious" label="" size="small" />}
			onFocus={onFocus}
			onBlur={onBlur}
			onClick={handleClick}
		/>
	);
};

const ImageBorderWithADSDropdown = (props: ImageBorderProps): jsx.JSX.Element => {
	const { intl, borderMark, setBorder, toggleBorder } = props;
	const { formatMessage } = intl;
	const [isOpen, setIsOpen] = useState(false);
	const [isColorOpenByKeyboard, setIsColorOpenByKeyboard] = useState(false);
	const triggerRef = useRef<HTMLElement | null>(null);
	const shouldRestoreTriggerFocus = useRef(false);
	const enabled = Boolean(borderMark);
	const color = borderMark?.color ?? null;
	const optionsLabel = formatMessage(messages.borderOptions);
	const colorLabel = formatMessage(messages.borderColor);
	const sizeLabel = formatMessage(messages.borderSize);
	const { selectedRowIndex, selectedColumnIndex } = getSelectedRowAndColumnFromPalette(
		borderColorPalette,
		color,
	);

	const handleOpenChange = useCallback(({ isOpen }: OnOpenChangeArgs) => setIsOpen(isOpen), []);

	const handleColorOpenChange = useCallback(({ isOpen, event }: OnOpenChangeArgs) => {
		setIsColorOpenByKeyboard(
			isOpen &&
				(event?.type === 'keydown' ||
					(event?.type === 'click' && 'detail' in event && event.detail === 0)),
		);
	}, []);

	const selectBorder = useCallback(
		(attrs: Partial<BorderMarkAttributes>) => {
			setBorder(attrs);
			shouldRestoreTriggerFocus.current = true;
			setIsOpen(false);
			setIsColorOpenByKeyboard(false);
		},
		[setBorder],
	);

	const handleMenuRef = useCallback((menu: HTMLElement | null) => {
		if (menu || !shouldRestoreTriggerFocus.current) {
			return;
		}
		shouldRestoreTriggerFocus.current = false;
		// The ref detaches before the focused menu item is removed.
		queueMicrotask(() => {
			const trigger = triggerRef.current;
			if (trigger && trigger.ownerDocument.activeElement === trigger.ownerDocument.body) {
				trigger.focus({ preventScroll: true });
			}
		});
	}, []);

	const selectColor = useCallback((color: string) => selectBorder({ color }), [selectBorder]);

	const renderTrigger = useCallback(
		(triggerProps: CustomTriggerProps<HTMLElement>) => (
			<ImageBorderDropdownTrigger
				enabled={enabled}
				focusRef={triggerRef}
				label={optionsLabel}
				triggerProps={triggerProps}
			/>
		),
		[enabled, optionsLabel],
	);

	return (
		<div>
			<div
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Preserve the existing split button styles
				css={toolbarButtonWrapper({ enabled, isOpen })}
			>
				<BorderToggleButton borderMark={borderMark} intl={intl} toggleBorder={toggleBorder} />
				<div data-keyboard-navigation-independent={isOpen ? '' : undefined}>
					<DropdownMenu
						isOpen={isOpen}
						onOpenChange={handleOpenChange}
						trigger={renderTrigger}
						menuLabel={optionsLabel}
						shouldPreventEscapePropagation
						shouldRenderToParent
						strategy="absolute"
					>
						<DropdownItemGroup ref={handleMenuRef}>
							<DropdownMenu
								placement="right-start"
								menuLabel={formatMessage(messages.borderColorRadioGroupAriaLabel)}
								onOpenChange={handleColorOpenChange}
								shouldPreventEscapePropagation
								zIndex={600}
								// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- ADS invokes this to render the Color submenu trigger
								trigger={({ triggerRef, ...triggerProps }) => (
									// eslint-disable-next-line react/jsx-props-no-spreading -- Forward ADS trigger behavior to the ADS menu item
									<DropdownItem {...triggerProps} ref={triggerRef} testId="dropdown-item__Color">
										{colorLabel}
									</DropdownItem>
								)}
							>
								<DropdownItemGroup>
									<ArrowKeyNavigationProvider
										type={ArrowKeyNavigationType.COLOR}
										selectedRowIndex={selectedRowIndex}
										selectedColumnIndex={selectedColumnIndex}
										isOpenedByKeyboard={isColorOpenByKeyboard}
										isPopupPositioned
										listenOnPalette
										ignoreEscapeKey
									>
										<ColorPalette
											isMenuPalette
											onClick={selectColor}
											selectedColor={color}
											paletteOptions={borderPaletteOptions}
										/>
									</ArrowKeyNavigationProvider>
								</DropdownItemGroup>
							</DropdownMenu>
							<DropdownMenu
								placement="right-start"
								menuLabel={formatMessage(messages.borderSizeRadioGroupAriaLabel)}
								shouldPreventEscapePropagation
								zIndex={600}
								// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- ADS invokes this to render the Size submenu trigger
								trigger={({ triggerRef, ...triggerProps }) => (
									// eslint-disable-next-line react/jsx-props-no-spreading -- Forward ADS trigger behavior to the ADS menu item
									<DropdownItem {...triggerProps} ref={triggerRef} testId="dropdown-item__Size">
										{sizeLabel}
									</DropdownItem>
								)}
							>
								<DropdownItemGroup>
									{borderSizeOptions.map(({ message, value, icon: ButtonIcon }) => (
										<DropdownItem
											key={value}
											role="menuitemradio"
											aria-checked={value === borderMark?.size}
											isSelected={value === borderMark?.size}
											elemBefore={<ButtonIcon color="currentColor" label="" />}
											// eslint-disable-next-line @atlassian/perf-linting/detect-unnecessary-rerenders, @atlassian/perf-linting/no-unstable-inline-props -- Capture the weight for this menu item
											onClick={() => selectBorder({ size: value })}
										>
											{formatMessage(message)}
										</DropdownItem>
									))}
								</DropdownItemGroup>
							</DropdownMenu>
						</DropdownItemGroup>
					</DropdownMenu>
				</div>
			</div>
		</div>
	);
};

const dropdownOptionButton = css({
	background: 'transparent',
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

const LegacyImageBorder = (props: ImageBorderProps): jsx.JSX.Element => {
	const { intl, borderMark, setBorder, toggleBorder } = props;
	const { formatMessage } = intl;
	const popupTarget = useRef<HTMLDivElement>(null);
	const dropDownColorOptionButton = useRef<HTMLButtonElement>(null);
	const dropDownSizeOptionButton = useRef<HTMLButtonElement>(null);
	const colorSubmenuRef = useRef<HTMLDivElement>(null);
	const sizeSubmenuRef = useRef<HTMLDivElement>(null);
	const openDropdownButtonRef = useRef<HTMLButtonElement>(null);
	const enabled = !!borderMark;
	const color = borderMark?.color;
	const size = borderMark?.size;
	const [isOpen, setIsOpen] = useState(false);
	const [isOpenByKeyboard, setIsOpenedByKeyboard] = useState(false);
	const [isColorSubmenuOpen, setIsColorSubmenuOpen] = useState(false);
	const [isSizeSubmenuOpen, setIsSizeSubmenuOpen] = useState(false);

	const handleColorSubmenuEsc = useCallback(() => {
		setIsOpenedByKeyboard(false);
		setIsColorSubmenuOpen(false);
		dropDownColorOptionButton?.current?.focus();
	}, []);

	const handleSizeSubmenuEsc = useCallback(() => {
		setIsOpenedByKeyboard(false);
		setIsSizeSubmenuOpen(false);
		dropDownSizeOptionButton?.current?.focus();
	}, []);

	const handleSubMenuRef = (ref: HTMLDivElement | null) => {
		if (!ref) {
			return;
		}
		const rect = ref.getBoundingClientRect();
		if (rect.left + rect.width > window.innerWidth) {
			ref.style.left = `-${rect.width}px`;
		}
	};

	const handleTriggerByKeyboard = (
		event: React.KeyboardEvent,
		allowedKeys: string[],
		callback: () => void,
	) => {
		if (!allowedKeys.includes(event.key)) {
			return;
		}
		event.preventDefault();
		callback();
		setIsOpenedByKeyboard(true);
	};

	const handleTriggerToolbarByKeyboard = (event: React.KeyboardEvent, callback: () => void) => {
		handleTriggerByKeyboard(event, ['Enter', ' '], callback);
	};

	const handleTriggerSubmenuByKeyboard = (event: React.KeyboardEvent, callback: () => void) => {
		const keys = expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)
			? ['Enter', 'ArrowRight']
			: ['Enter', ' '];
		handleTriggerByKeyboard(event, keys, callback);
	};

	useEffect(() => {
		const focusFirstOption = (submenuRef: React.RefObject<HTMLDivElement>, isOpen: boolean) => {
			if (!isOpenByKeyboard) {
				return;
			}
			if (isOpen && submenuRef.current) {
				const firstOption = submenuRef.current.querySelector('button');

				if (!firstOption) {
					return;
				}

				firstOption.focus();

				const keyboardEvent = new KeyboardEvent('keydown', {
					key: 'ArrowDown',
					bubbles: true,
				});

				firstOption.dispatchEvent(keyboardEvent);
			}
		};
		focusFirstOption(colorSubmenuRef, isColorSubmenuOpen);
		focusFirstOption(sizeSubmenuRef, isSizeSubmenuOpen);
	}, [isColorSubmenuOpen, isSizeSubmenuOpen, isOpenByKeyboard]);

	const items: MenuItem[] = [
		{
			content: (
				<div>
					<button
						ref={dropDownColorOptionButton}
						type="button"
						aria-label={formatMessage(messages.borderColorDropdownAriaLabel)}
						data-testid="image-border-dropdown-button-color"
						css={dropdownOptionButton}
						aria-expanded={isColorSubmenuOpen}
						onKeyDown={(e) =>
							handleTriggerSubmenuByKeyboard(e, () => {
								if (expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)) {
									setIsColorSubmenuOpen((prev) => {
										const next = !prev;
										if (next) {
											setIsSizeSubmenuOpen(false);
										}
										return next;
									});
								} else {
									setIsColorSubmenuOpen(!isColorSubmenuOpen);
								}
							})
						}
					>
						<Text>{formatMessage(messages.borderColor)}</Text>
						{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766 */}
						<div css={contextualMenuArrow} />
					</button>
					<div
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
						className={DropdownMenuSharedCssClassName.SUBMENU}
						ref={colorSubmenuRef}
					>
						{isColorSubmenuOpen && (
							// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
							<div css={contextualSubMenu(0)} ref={handleSubMenuRef}>
								<ArrowKeyNavigationProvider
									type={ArrowKeyNavigationType.MENU}
									// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
									handleClose={(e) => {
										e.preventDefault();
										e.stopPropagation();
										handleColorSubmenuEsc();
									}}
									disableCloseOnArrowClick={true}
								>
									<ColorPalette
										ariaLabel={formatMessage(messages.borderColorRadioGroupAriaLabel)}
										// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
										onClick={(color: string) => {
											setBorder({ color });
											setIsOpen(!isOpen);
										}}
										// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
										onKeyDown={(color, _, event) => {
											if (event.key === 'Enter' || event.key === ' ') {
												setBorder({ color });
												setIsOpen(!isOpen);
												setIsColorSubmenuOpen(false);
												setIsSizeSubmenuOpen(false);
												openDropdownButtonRef.current?.focus();
											}
										}}
										selectedColor={color ?? null}
										paletteOptions={borderPaletteOptions}
									/>
								</ArrowKeyNavigationProvider>
							</div>
						)}
					</div>
				</div>
			),
			'data-testid': 'dropdown-item__Color',
			key: 'dropdown-menu-image-border-color-button',
			value: { name: 'color' },
			'aria-label': '',
			wrapperTabIndex: null,
		},
		{
			content: (
				<div>
					<button
						type="button"
						aria-label={formatMessage(messages.borderSizeDropdownAriaLabel)}
						data-testid="image-border-dropdown-button-size"
						css={dropdownOptionButton}
						aria-expanded={isSizeSubmenuOpen}
						ref={dropDownSizeOptionButton}
						onKeyDown={(e) =>
							handleTriggerSubmenuByKeyboard(e, () => {
								if (expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)) {
									setIsSizeSubmenuOpen((prev) => {
										const next = !prev;
										if (next) {
											setIsColorSubmenuOpen(false);
										}
										return next;
									});
								} else {
									setIsSizeSubmenuOpen(!isSizeSubmenuOpen);
								}
							})
						}
					>
						<Text>{formatMessage(messages.borderSize)}</Text>
						{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766 */}
						<div css={contextualMenuArrow} />
					</button>

					<div
						//eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
						className={DropdownMenuSharedCssClassName.SUBMENU}
						ref={sizeSubmenuRef}
					>
						{isSizeSubmenuOpen && (
							<ArrowKeyNavigationProvider
								type={ArrowKeyNavigationType.MENU}
								// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
								handleClose={(e) => {
									e.preventDefault();
									handleSizeSubmenuEsc();
								}}
								disableCloseOnArrowClick={true}
							>
								<div
									// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
									css={contextualSubMenu(1)}
									ref={handleSubMenuRef}
									role="radiogroup"
									aria-label={formatMessage(messages.borderSizeRadioGroupAriaLabel)}
								>
									{borderSizeOptions.map(({ message, value, icon: ButtonIcon }) => {
										const name = formatMessage(message);
										return (
											<Tooltip key={value} content={name}>
												{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766 */}
												<span css={buttonWrapperStyle}>
													<button
														type="button"
														/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766 */
														css={buttonStyle(value === size)}
														aria-label={name}
														role="radio"
														aria-checked={value === size}
														onClick={() => {
															setBorder({ size: value });
															setIsOpen(false);
														}}
														onKeyDown={(event) => {
															if (event.key === 'Enter' || event.key === ' ') {
																setBorder({ size: value });
																setIsOpen(false);
																setIsColorSubmenuOpen(false);
																setIsSizeSubmenuOpen(false);
																openDropdownButtonRef.current?.focus();
															}
														}}
														onMouseDown={(e) => {
															e.preventDefault();
														}}
													>
														<ButtonIcon
															color={value === size ? token('color.icon.inverse') : 'currentColor'}
															spacing="spacious"
															label=""
														/>
													</button>
												</span>
											</Tooltip>
										);
									})}
								</div>
							</ArrowKeyNavigationProvider>
						)}
					</div>
				</div>
			),
			'data-testid': 'dropdown-item__Size',
			key: 'dropdown-menu-image-border-size-button',
			value: { name: 'size' },
			'aria-label': '',
			wrapperTabIndex: null,
		},
	];

	/**
	 * We want to change direction of our dropdowns a bit early,
	 * not exactly when it hits the boundary.
	 */
	const fitTolerance = 10;
	const fitWidth = menuItemDimensions.width;
	const fitHeight = items.length * (menuItemDimensions.height + itemSpacing);

	const isAnySubMenuOpen = isSizeSubmenuOpen || isColorSubmenuOpen;

	return (
		<div>
			<div
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
				css={toolbarButtonWrapper({
					enabled,
					isOpen,
				})}
			>
				<BorderToggleButton borderMark={borderMark} intl={intl} toggleBorder={toggleBorder} />
				<div ref={popupTarget}>
					<ToolbarButton
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
						className="image-border-toolbar-dropdown"
						ref={openDropdownButtonRef}
						selected={enabled || isOpen}
						aria-expanded={isOpen}
						aria-label={formatMessage(messages.borderOptions)}
						title={formatMessage(messages.borderOptions)}
						spacing="compact"
						iconBefore={
							<ChevronDownIcon color="currentColor" spacing="spacious" label="" size="small" />
						}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						onClick={() => {
							setIsOpen(!isOpen);
							setIsOpenedByKeyboard(false);
						}}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						onKeyDown={(e) => handleTriggerToolbarByKeyboard(e, () => setIsOpen(!isOpen))}
					/>
				</div>
			</div>
			<Popup
				target={popupTarget.current ? popupTarget.current : undefined}
				fitWidth={fitWidth + fitTolerance}
				fitHeight={fitHeight + fitTolerance}
				forcePlacement={true}
				stick={true}
			>
				<div
					onMouseLeave={
						expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)
							? undefined
							: () => {
									setIsColorSubmenuOpen(false);
									setIsSizeSubmenuOpen(false);
								}
					}
					/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766 */
					css={dropdownWrapper}
				>
					<EditorDropdownMenu
						//This needs be removed when the a11y is completely handled
						//Disabling key navigation now as it works only partially
						//Same with packages/editor/editor-plugin-table/src/plugins/table/ui/FloatingContextualMenu/ContextualMenu.tsx
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						arrowKeyNavigationProviderOptions={{
							type: ArrowKeyNavigationType.MENU,
							disableArrowKeyNavigation: isAnySubMenuOpen,
						}}
						allowEnterDefaultBehavior={isAnySubMenuOpen}
						handleEscapeKeydown={
							isAnySubMenuOpen
								? () => {
										return;
									}
								: () => {
										openDropdownButtonRef.current?.focus();
									}
						}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						items={[{ items }]}
						isOpen={isOpen}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						shouldFocusFirstItem={() => isOpenByKeyboard}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						onOpenChange={() => {
							setIsOpen(false);
							setIsColorSubmenuOpen(false);
							setIsSizeSubmenuOpen(false);
							setIsOpenedByKeyboard(false);
						}}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						onItemActivated={({ item }) => {
							if (item.value.name === 'color') {
								if (expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)) {
									setIsColorSubmenuOpen((prev) => {
										const next = !prev;
										if (next) {
											setIsSizeSubmenuOpen(false);
										}
										return next;
									});
								} else {
									setIsColorSubmenuOpen(!isColorSubmenuOpen);
								}
							}
							if (item.value.name === 'size') {
								if (expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)) {
									setIsSizeSubmenuOpen((prev) => {
										const next = !prev;
										if (next) {
											setIsColorSubmenuOpen(false);
										}
										return next;
									});
								} else {
									setIsSizeSubmenuOpen(!isSizeSubmenuOpen);
								}
							}
						}}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						onMouseEnter={({ item }) => {
							if (!expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)) {
								if (item.value.name === 'color') {
									setIsColorSubmenuOpen(true);
									setIsOpenedByKeyboard(false);
								}
								if (item.value.name === 'size') {
									setIsSizeSubmenuOpen(true);
									setIsOpenedByKeyboard(false);
								}
							}
						}}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						onMouseLeave={({ item }) => {
							if (!expValEquals('platform_editor_toolbar_submenu_open_click', 'isEnabled', true)) {
								if (item.value.name === 'color') {
									setIsColorSubmenuOpen(false);
								}
								if (item.value.name === 'size') {
									setIsSizeSubmenuOpen(false);
								}
							}
						}}
						fitWidth={fitWidth + fitTolerance}
						fitHeight={fitHeight + fitTolerance}
					/>
				</div>
			</Popup>
		</div>
	);
};

function TopLayerImageBorder({ intl, borderMark, setBorder, toggleBorder }: ImageBorderProps) {
	const setBorderColor = (color: string) => setBorder({ color });
	const setBorderSize = (size: number) => setBorder({ size });
	return (
		<TopLayerBorderPicker
			intl={intl}
			borderColor={borderMark?.color}
			borderSize={borderMark?.size}
			setBorderColor={setBorderColor}
			setBorderSize={setBorderSize}
			toggleBorder={toggleBorder}
			testIdPrefix="image-border"
			colorLabel={intl.formatMessage(messages.borderColorRadioGroupAriaLabel)}
			sizeLabel={intl.formatMessage(messages.borderSizeRadioGroupAriaLabel)}
		/>
	);
}

const ImageBorderWithTopLayer: React.ComponentType<ImageBorderProps> = componentWithFG(
	'platform-dst-top-layer',
	TopLayerImageBorder,
	LegacyImageBorder,
);

const ImageBorder = (props: ImageBorderProps): jsx.JSX.Element => {
	const { borderMark, intl, setBorder, toggleBorder } = props;
	const Border = fg('platform-dst-new-menu') ? ImageBorderWithADSDropdown : ImageBorderWithTopLayer;
	return (
		<Border borderMark={borderMark} intl={intl} setBorder={setBorder} toggleBorder={toggleBorder} />
	);
};

export default ImageBorder;
