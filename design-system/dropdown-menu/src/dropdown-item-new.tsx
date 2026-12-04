/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	forwardRef,
	type ForwardRefExoticComponent,
	Fragment,
	memo,
	type MemoExoticComponent,
	type Ref,
	type RefAttributes,
	useContext,
} from 'react';

import { cssMap, cx, jsx } from '@atlaskit/css';
import CheckMarkIcon from '@atlaskit/icon/core/check-mark';
import ChevronRightIcon from '@atlaskit/icon/core/chevron-right';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Anchor } from '@atlaskit/primitives/compiled/anchor';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

import KeyboardShortcut from './internal/components/keyboard-shortcut';
import { DropdownTriggerContext } from './internal/context/dropdown-trigger-context';
import { getAriaKeyShortcuts } from './internal/utils/get-aria-keyshortcuts';
import type { NewDropdownItemProps } from './types';

const styles = cssMap({
	focusedLink: {
		'&:focus': { textDecoration: 'none' },
	},
	root: {
		display: 'flex',
		flexDirection: 'row',
		columnGap: token('space.100'),
		alignItems: 'center',
		justifyContent: 'space-between',
		flexGrow: 1,
		border: 'none',
		outline: 0,
		textDecoration: 'none',
		backgroundColor: token('color.background.neutral.subtle'),
		margin: '0',
		paddingInlineStart: token('space.100'),
		paddingInlineEnd: token('space.075'),
		paddingBlock: token('space.075'),
		textAlign: 'start',
		borderRadius: token('radius.medium'),
		color: token('color.text.subtle'),
		width: '100%',
		position: 'relative',

		'&:focus': {
			outlineColor: token('color.border.focused'),
			outlineOffset: token('space.negative.025'),
			outlineStyle: 'solid',
			outlineWidth: token('border.width.focused'),
			color: token('color.text.subtle'),
		},
		'&:focus-visible': {
			outlineColor: token('color.border.focused'),
			outlineOffset: token('space.negative.025'),
			outlineStyle: 'solid',
			outlineWidth: token('border.width.focused'),
		},
		'&:hover': {
			backgroundColor: token('color.background.neutral.subtle.hovered'),
			textDecoration: 'none',
			color: token('color.text.subtle'),
		},
		'&:active': {
			backgroundColor: token('color.background.neutral.subtle.pressed'),
		},
	},
	beforeAfterElement: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		minWidth: '16px',
		minHeight: '16px',
		flexShrink: 0,
	},
	afterElement: {
		paddingInlineEnd: token('space.025'),
	},
	textContainer: {
		paddingInlineEnd: token('space.150'),
	},
	selected: {
		backgroundColor: token('color.background.selected'),
		color: token('color.text'),
		'&:hover': {
			backgroundColor: token('color.background.selected.hovered'),
			color: token('color.text'),
		},
		'&:focus': {
			color: token('color.text'),
		},
		'&:active': {
			backgroundColor: token('color.background.selected.pressed'),
		},
	},
	disabled: {
		cursor: 'not-allowed',
		color: token('color.text.disabled'),
		'&:hover': {
			/* @ts-expect-error Complaining about not using a hover token */
			backgroundColor: token('color.background.neutral.subtle'),
			color: token('color.text.disabled'),
		},
		'&:active': {
			/* @ts-expect-error Complaining about not using a pressed token */
			backgroundColor: token('color.background.neutral.subtle'),
		},
	},
	disabledAndSelected: {
		cursor: 'not-allowed',
		color: token('color.text.disabled'),
		backgroundColor: token('color.background.selected'),
		'&:hover': {
			/* @ts-expect-error Complaining about not using a hover token */
			backgroundColor: token('color.background.selected'),
			color: token('color.text.disabled'),
		},
		'&:active': {
			/* @ts-expect-error Complaining about not using a pressed token */
			backgroundColor: token('color.background.selected'),
		},
	},
	danger: {
		color: token('color.text.danger'),
		'&:hover': {
			color: token('color.text.danger'),
		},
		'&:focus': {
			color: token('color.text.danger'),
		},
	},
	motionUnselected: {
		transition: token('motion.listitem.hovered'),
		'&:hover': {
			transition: token('motion.listitem.hovered'),
		},
		'&:active': {
			transition: token('motion.listitem.pressed'),
		},
	},
	motionSelected: {
		transition: token('motion.listitem.selected'),
		'&:hover': {
			transition: token('motion.listitem.hovered'),
		},
	},
});

function getTitleColor({
	isLink,
	isDisabled,
	isSelected,
	isDanger,
}: {
	isLink?: boolean;
	isDisabled?: boolean;
	isSelected?: boolean;
	isDanger?: boolean;
}) {
	if (isLink) {
		return isSelected ? 'color.text' : 'color.text.subtle';
	}
	if (isDisabled) {
		return 'color.text.disabled';
	}
	if (isSelected) {
		return 'color.text';
	}
	if (isDanger) {
		return 'color.text.danger';
	}
	return 'color.text.subtle';
}

function getDescriptionColor({ isLink, isDisabled }: { isLink?: boolean; isDisabled?: boolean }) {
	if (isLink || !isDisabled) {
		return 'color.text.subtlest';
	}
	return 'color.text.disabled';
}

const NewDropdownItem: MemoExoticComponent<
	ForwardRefExoticComponent<
		NewDropdownItemProps & RefAttributes<HTMLButtonElement | HTMLAnchorElement>
	>
> = memo(
	forwardRef<HTMLButtonElement | HTMLAnchorElement, NewDropdownItemProps>(
		(
			{
				title,
				description,
				elemBefore,
				elemAfter,
				shouldTitleWrap,
				shouldDescriptionWrap,
				isSelected,
				isDisabled: isDisabledProp,
				hasNestedMenu: hasNestedMenuProp,
				shortcut,
				appearance,
				shouldHideSelectionIndicator,
				href,
				onClick,
				onBlur,
				onFocus,
				onMouseEnter,
				onMouseLeave,
				target,
				rel,
				testId,
				id,
				role = 'menuitem',
				interactionName,
				'aria-checked': ariaChecked,
				'aria-keyshortcuts': explicitAriaKeyShortcuts,
				'aria-haspopup': ariaHasPopup,
				'aria-expanded': ariaExpanded,
			}: NewDropdownItemProps,
			ref,
		): JSX.Element => {
			const isDropdownTrigger = useContext(DropdownTriggerContext);
			const hasNestedMenu = hasNestedMenuProp ?? isDropdownTrigger;
			// A selected submenu button opens another menu, so announcing it as the current item would mislead.
			const isSelectedItem = isSelected && !hasNestedMenu && !isDropdownTrigger && !ariaHasPopup;

			const isLink = !!href;
			const isDisabled = !isLink && isDisabledProp;
			const isDanger = appearance === 'danger';
			const titleMaxLines = shouldTitleWrap ? undefined : 1;
			const descMaxLines = shouldDescriptionWrap ? undefined : 1;

			const titleColor = getTitleColor({ isLink, isDisabled, isSelected, isDanger });
			const descColor = getDescriptionColor({ isLink, isDisabled });

			const ariaKeyShortcuts = isDisabled
				? undefined
				: (explicitAriaKeyShortcuts ?? getAriaKeyShortcuts(shortcut));

			const menuItem = (
				<Fragment>
					{elemBefore && (
						<span css={styles.beforeAfterElement} data-testid={testId && `${testId}--elem-before`}>
							{elemBefore}
						</span>
					)}
					<Stack grow="fill" space="space.025" xcss={styles.textContainer}>
						<Text
							weight="medium"
							color={titleColor}
							maxLines={titleMaxLines}
							testId={testId && `${testId}--title`}
						>
							{title}
						</Text>
						{description && (
							<Text
								size="small"
								color={descColor}
								maxLines={descMaxLines}
								testId={testId && `${testId}--description`}
							>
								{description}
							</Text>
						)}
					</Stack>
					{shortcut && <KeyboardShortcut shortcut={shortcut} isAriaHidden={!!ariaKeyShortcuts} />}
					{elemAfter && (
						<span css={styles.beforeAfterElement} data-testid={testId && `${testId}--elem-after`}>
							{elemAfter}
						</span>
					)}
					{hasNestedMenu && (
						<span
							css={[styles.beforeAfterElement, styles.afterElement]}
							data-testid={testId && `${testId}--chevron`}
						>
							<ChevronRightIcon size="small" label="" />
						</span>
					)}
					{isSelectedItem && !shouldHideSelectionIndicator && (
						<span
							css={[styles.beforeAfterElement, styles.afterElement]}
							data-testid={testId && `${testId}--selected`}
						>
							<CheckMarkIcon label="" />
						</span>
					)}
				</Fragment>
			);

			if (href) {
				return (
					<Anchor
						href={href}
						target={target}
						rel={rel}
						onClick={onClick}
						onBlur={onBlur}
						onFocus={onFocus}
						onMouseEnter={onMouseEnter}
						onMouseLeave={onMouseLeave}
						xcss={cx(
							styles.root,
							fg('ads_prevent_underline_for_anchor') && styles.focusedLink,
							isSelected && styles.selected,
							isDanger && styles.danger,
						)}
						testId={testId}
						role={role}
						id={id}
						ref={ref as Ref<HTMLAnchorElement>}
						interactionName={interactionName}
						aria-current={isSelected && role === 'menuitem' && !ariaHasPopup ? 'page' : undefined}
						aria-checked={ariaChecked}
						aria-haspopup={ariaHasPopup}
						aria-expanded={ariaExpanded}
						aria-keyshortcuts={ariaKeyShortcuts}
					>
						{menuItem}
					</Anchor>
				);
			}
			return (
				<Pressable
					onClick={onClick}
					onBlur={onBlur}
					onFocus={onFocus}
					onMouseEnter={onMouseEnter}
					onMouseLeave={onMouseLeave}
					isDisabled={isDisabled}
					xcss={cx(
						styles.root,
						isSelected && styles.selected,
						isDisabled && styles.disabled,
						isSelected && isDisabled && styles.disabledAndSelected,
						isDanger && styles.danger,
						!isDisabled && isSelected && styles.motionSelected,
						!isDisabled && !isSelected && styles.motionUnselected,
					)}
					testId={testId}
					role={role}
					aria-current={isSelectedItem && role === 'menuitem' ? true : undefined}
					aria-checked={ariaChecked}
					aria-haspopup={ariaHasPopup}
					aria-expanded={ariaExpanded}
					aria-keyshortcuts={ariaKeyShortcuts}
					id={id}
					ref={ref as Ref<HTMLButtonElement>}
					interactionName={interactionName}
				>
					{menuItem}
				</Pressable>
			);
		},
	),
);

export default NewDropdownItem;
