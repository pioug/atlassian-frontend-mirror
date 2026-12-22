import React, { cloneElement, forwardRef, isValidElement, useCallback } from 'react';
import type { ReactNode, Ref } from 'react';

import { cssMap, cx } from '@atlaskit/css';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import type { DropdownItemProps } from '@atlaskit/dropdown-menu/types';
import type { CustomItemComponentProps } from '@atlaskit/menu/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Anchor } from '@atlaskit/primitives/compiled/anchor';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { token } from '@atlaskit/tokens';

import type { DataAttributes } from '../types';
import { getShortcutKeys } from './get-shortcut-keys';
import { useToolbarDropdownMenu } from './ToolbarDropdownMenuContext';
import { ToolbarKeyboardShortcutHint } from './ToolbarKeyboardShortcutHint';

type TextStyle =
	| 'normal'
	| 'heading1'
	| 'heading2'
	| 'heading3'
	| 'heading4'
	| 'heading5'
	| 'heading6';

const styles = cssMap({
	toolbarDropdownItem: {
		display: 'flex',
		position: 'relative',
		backgroundColor: token('color.background.neutral.subtle'),
		width: '100%',
		minHeight: '32px',
		minWidth: '225px',
		paddingInline: token('space.150'),
		paddingBlock: token('space.050'),
		color: token('color.text.subtle'),
		font: token('font.body'),
		'&:focus-visible': {
			outlineOffset: token('space.negative.025'),
			borderRadius: token('radius.small'),
		},
	},
	anchor: {
		textDecoration: 'none',
		'&:hover': {
			color: token('color.text.subtle'),
			textDecoration: 'none',
		},
		'&:visited': {
			color: token('color.text.subtle'),
		},
	},
	enabled: {
		'&:hover': {
			backgroundColor: token('color.background.neutral.subtle.hovered'),
		},
		'&:active': {
			backgroundColor: token('color.background.neutral.subtle.pressed'),
		},
	},
	disabled: {
		color: token('color.text.disabled'),
		cursor: 'not-allowed',
	},
	selected: {
		backgroundColor: token('color.background.selected'),
		color: token('color.text.selected'),
		'&:hover': {
			backgroundColor: token('color.background.selected.hovered'),
		},
		'&:active': {
			backgroundColor: token('color.background.selected.pressed'),
		},
	},
	// color.text.selected on color.background.selected.hovered is 3.91:1, below the 4.5:1 minimum.
	// ADS menu items switch to color.text.accent.blue on hover for the same reason.
	selectedHoverContrast: {
		'&:hover': {
			color: token('color.text.accent.blue'),
		},
	},
	elemAfterText: {
		marginLeft: token('space.075'),
	},
});

export type ToolbarDropdownItemInteractionProps = {
	onBlur?: React.FocusEventHandler;
	onFocus?: React.FocusEventHandler;
	onMouseEnter?: React.MouseEventHandler;
	onMouseLeave?: React.MouseEventHandler;
};

export type ToolbarDropdownItemRole = 'menuitem' | 'menuitemcheckbox' | 'menuitemradio';

export type CustomDropdownMenuItemButtonProps = CustomItemComponentProps &
	ToolbarDropdownItemInteractionProps & {
		'aria-controls'?: string;
		'aria-disabled'?: boolean;
		'aria-haspopup'?: React.AriaAttributes['aria-haspopup'];
		'aria-keyshortcuts'?: string;
		'aria-pressed'?: boolean;
		'data-extension-item-key'?: string;
		id?: string;
		itemRole?: ToolbarDropdownItemRole;
		title?: string;
	};

const CustomDropdownMenuItemButton = forwardRef<
	HTMLButtonElement,
	CustomDropdownMenuItemButtonProps
>(
	(
		{
			children,
			'data-testid': testId,
			'aria-haspopup': ariaHasPopup,
			'aria-disabled': ariaDisabled,
			'aria-pressed': ariaPressed,
			'aria-keyshortcuts': ariaKeyshortcuts,
			onClick,
			onBlur,
			onFocus,
			onMouseEnter,
			onMouseLeave,
			tabIndex,
			title,
			'data-extension-item-key': dataExtensionItemKey,
			itemRole,
			...dataAttributes
		},
		ref,
	) => (
		<Pressable
			// eslint-disable-next-line react/jsx-props-no-spreading -- Forward the native trigger relationship and data attributes.
			{...dataAttributes}
			role={itemRole || 'menuitem'}
			testId={testId as string}
			xcss={cx(
				styles.toolbarDropdownItem,
				ariaDisabled ? styles.disabled : ariaPressed ? styles.selected : styles.enabled,
				!ariaDisabled &&
					ariaPressed &&
					isExperimentEnabled('platform_editor_toolbar_selected_item_contrast') &&
					styles.selectedHoverContrast,
			)}
			onClick={onClick}
			onBlur={onBlur}
			onFocus={onFocus}
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			tabIndex={tabIndex}
			aria-haspopup={ariaHasPopup}
			aria-expanded={ariaHasPopup ? (ariaPressed ? true : false) : undefined}
			aria-checked={
				itemRole === 'menuitemradio' || itemRole === 'menuitemcheckbox' ? ariaPressed : undefined
			}
			aria-disabled={ariaDisabled}
			aria-keyshortcuts={ariaKeyshortcuts}
			data-toolbar-component="menu-item"
			ref={ref}
			title={title}
			data-extension-item-key={dataExtensionItemKey}
		>
			{children}
		</Pressable>
	),
);

type ToolbarDropdownItemProps = ToolbarDropdownItemInteractionProps & {
	appearance?: DropdownItemProps['appearance'];
	'aria-controls'?: string;
	/** Accessible relationship for items that open a nested popup. */
	'aria-haspopup'?: React.AriaAttributes['aria-haspopup'];
	ariaKeyshortcuts?: string;
	children?: React.ReactNode;
	elemAfter?: ReactNode;
	elemAfterText?: ReactNode;
	elemBefore?: ReactNode;
	hasNestedDropdownMenu?: boolean;
	href?: string;
	id?: string;
	isDisabled?: boolean;
	isSelected?: boolean;
	onClick?: (e: React.MouseEvent | React.KeyboardEvent) => void;
	rel?: string;
	role?: ToolbarDropdownItemRole;
	shouldTitleWrap?: boolean;
	target?: string;
	testId?: string;
	textStyle?: TextStyle;
	title?: string;
	triggerRef?: Ref<HTMLButtonElement>;
} & DataAttributes;

type CustomDropdownMenuItemAnchorProps = CustomItemComponentProps &
	ToolbarDropdownItemInteractionProps & {
		'aria-controls'?: string;
		'aria-disabled'?: boolean;
		'aria-haspopup'?: React.AriaAttributes['aria-haspopup'];
		'aria-keyshortcuts'?: string;
		'aria-pressed'?: boolean;
		href: string;
		id?: string;
		itemRole?: ToolbarDropdownItemRole;
		rel?: string;
		target?: string;
		title?: string;
	} & DataAttributes;

const CustomDropdownMenuItemAnchor = forwardRef<
	HTMLAnchorElement,
	CustomDropdownMenuItemAnchorProps
>(
	(
		{
			children,
			'data-testid': testId,
			'aria-haspopup': ariaHasPopup,
			'aria-disabled': ariaDisabled,
			'aria-pressed': ariaPressed,
			'aria-keyshortcuts': ariaKeyshortcuts,
			onClick,
			onBlur,
			onFocus,
			onMouseEnter,
			onMouseLeave,
			tabIndex,
			href,
			target,
			rel,
			title,
			itemRole,
			...dataAttributes
		},
		ref,
	) => (
		<Anchor
			role={itemRole || 'menuitem'}
			testId={testId as string}
			xcss={cx(
				styles.toolbarDropdownItem,
				styles.anchor,
				ariaDisabled ? styles.disabled : ariaPressed ? styles.selected : styles.enabled,
				!ariaDisabled &&
					ariaPressed &&
					isExperimentEnabled('platform_editor_toolbar_selected_item_contrast') &&
					styles.selectedHoverContrast,
			)}
			onClick={onClick}
			onBlur={onBlur}
			onFocus={onFocus}
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			tabIndex={tabIndex}
			aria-haspopup={ariaHasPopup}
			aria-expanded={ariaHasPopup ? (ariaPressed ? true : false) : undefined}
			aria-checked={
				itemRole === 'menuitemradio' || itemRole === 'menuitemcheckbox' ? ariaPressed : undefined
			}
			aria-disabled={ariaDisabled}
			aria-keyshortcuts={ariaKeyshortcuts}
			data-toolbar-component="menu-item"
			ref={ref}
			href={href}
			target={target}
			rel={rel}
			title={title}
			// eslint-disable-next-line react/jsx-props-no-spreading
			{...dataAttributes}
		>
			{children}
		</Anchor>
	),
);

function getLegacyShortcutLabel(hint: ReactNode): string | undefined {
	if (isValidElement<{ shortcut: string }>(hint) && hint.type === ToolbarKeyboardShortcutHint) {
		return hint.props.shortcut;
	}
}

export const ToolbarDropdownItem = ({
	'aria-haspopup': ariaHasPopup,
	appearance,
	onClick,
	onBlur,
	onFocus,
	onMouseEnter,
	onMouseLeave,
	elemBefore,
	elemAfter,
	elemAfterText,
	isSelected,
	children,
	isDisabled,
	hasNestedDropdownMenu,
	triggerRef,
	title,
	shouldTitleWrap = true,
	testId,
	ariaKeyshortcuts,
	href,
	target,
	rel,
	role,
	...legacyAttributes
}: ToolbarDropdownItemProps): React.JSX.Element => {
	const parentContext = useToolbarDropdownMenu();
	const handleClick = useCallback(
		(event: React.MouseEvent | React.KeyboardEvent) => {
			if (!hasNestedDropdownMenu) {
				parentContext?.closeMenu(event);
			}
			onClick?.(event);
		},
		[hasNestedDropdownMenu, onClick, parentContext],
	);

	const injectedElemAfter = (() => {
		if (!isValidElement(elemAfter)) {
			return elemAfter;
		}

		const elementProps = elemAfter.props as Record<string, unknown>;
		if ('isDisabled' in elementProps) {
			return elemAfter;
		}

		return cloneElement(elemAfter, {
			...elementProps,
			isDisabled,
		} as typeof elemAfter.props);
	})();

	const content = (
		<React.Fragment>
			{children}
			{elemAfterText ? (
				<Box as="span" xcss={styles.elemAfterText}>
					{elemAfterText}
				</Box>
			) : null}
		</React.Fragment>
	);

	if (fg('platform-dst-new-menu')) {
		const shortcutLabel = getLegacyShortcutLabel(elemAfter);
		const shortcut = getShortcutKeys(shortcutLabel);
		const hasPopup =
			ariaHasPopup === 'true' || ariaHasPopup === 'false'
				? ariaHasPopup === 'true'
				: (ariaHasPopup ?? hasNestedDropdownMenu);
		const isCheckable = role === 'menuitemradio' || role === 'menuitemcheckbox';

		return (
			<DropdownItem
				appearance={appearance}
				onClick={handleClick}
				onBlur={onBlur}
				onFocus={onFocus}
				onMouseEnter={onMouseEnter}
				onMouseLeave={onMouseLeave}
				elemBefore={elemBefore}
				elemAfter={shortcut ? undefined : injectedElemAfter}
				shortcut={shortcut}
				isSelected={isSelected}
				isDisabled={isDisabled}
				aria-haspopup={hasPopup}
				aria-expanded={hasPopup ? !!isSelected : undefined}
				aria-checked={isCheckable ? !!isSelected : undefined}
				aria-keyshortcuts={
					shortcut && shortcutLabel === ariaKeyshortcuts ? undefined : ariaKeyshortcuts
				}
				hasNestedMenu={hasNestedDropdownMenu ? !elemAfter && hasPopup !== 'dialog' : undefined}
				role={role}
				ref={triggerRef}
				href={href}
				target={target}
				rel={rel}
				testId={testId}
				id={legacyAttributes.id}
				shouldTitleWrap={shouldTitleWrap}
			>
				{content}
			</DropdownItem>
		);
	}

	return (
		<DropdownItem
			onClick={handleClick}
			onBlur={onBlur}
			onFocus={onFocus}
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			elemBefore={elemBefore}
			elemAfter={injectedElemAfter}
			isSelected={isSelected}
			isDisabled={isDisabled}
			aria-haspopup={ariaHasPopup ?? hasNestedDropdownMenu}
			aria-pressed={isSelected}
			aria-keyshortcuts={ariaKeyshortcuts}
			itemRole={role}
			ref={triggerRef}
			href={href}
			target={target}
			rel={rel}
			// @ts-ignore -- This `CustomDropdownMenuItemButton` has type conflicts with the `DropdownItem` component in a way that cannot be reconciled (ignored as it fails types in Jira and should in Platform)
			component={href ? CustomDropdownMenuItemAnchor : CustomDropdownMenuItemButton}
			testId={testId}
			data-toolbar-component="menu-item"
			title={title}
			shouldTitleWrap={shouldTitleWrap}
			// eslint-disable-next-line react/jsx-props-no-spreading
			{...legacyAttributes}
		>
			{content}
		</DropdownItem>
	);
};
