/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, type FC, type ForwardRefExoticComponent, type RefAttributes } from 'react';

import { css, jsx } from '@compiled/react';

import ButtonItem from '@atlaskit/menu/button-item';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import type {
	CustomItemWrapperProps,
	ItemContentWrapperProps,
	ItemIconWrapperProps,
	SelectableButtonItemProps,
	SelectionFrameWrapperProps,
} from './ListItemWrappersTypes';

const itemIcon = css({
	width: token('space.500'),
	height: token('space.500'),
	overflow: 'hidden',
	border: `${token('border.width')} solid ${token('color.border')}` /* N60 at 50% */,
	borderRadius: token('radius.small', '3px'),
	boxSizing: 'border-box',

	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',

	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	div: {
		width: token('space.500'),
		height: token('space.500'),
	},
});

const itemIconSizeUpdated = css({
	width: token('space.400'),
	height: token('space.400'),

	// AI icons may contain div as container of the icon
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	div: {
		width: token('space.400'),
		height: token('space.400'),
	},
});

const itemBody = css({
	display: 'flex',
	flexDirection: 'row',
	flexWrap: 'nowrap',
	justifyContent: 'space-between',
});

const itemText = css({
	whiteSpace: 'initial',
	color: token('color.text'),
});
const itemTitle = css({
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
	lineHeight: '1.4',
});
const itemTitleOverride = css({
	font: token('font.body'),
});

const itemDescription = css({
	color: token('color.text.subtle'),
});
// Applied instead of `itemDescriptionOverride` (not alongside it), because Compiled
// sorts the `font` shorthand before `fontSize` regardless of source order.
const itemDescriptionLegacy = css({
	// 12px relative to a 16px base. Inlined from `relativeFontSizeToBase16(12)`
	// because Compiled can't resolve imported style values.
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
	fontSize: '0.75rem',
	marginTop: token('space.050'),
});
const itemDescriptionOverride = css({
	font: token('font.body.small'),
	marginTop: 0,
});

const itemAfter = css({
	flex: '0 0 auto',
});

/**
 * Local equivalent of the deprecated emotion `shortcutStyle` from
 * `@atlaskit/editor-shared-styles/shortcut/main`. Its `max-width: 0px` media query
 * (`akEditorMobileMaxWidth` is 0) never matches, so it is omitted.
 */
const shortcutStyle = css({
	backgroundColor: token('color.background.neutral'),
	color: token('color.text.subtle'),
	borderRadius: token('radius.small', '3px'),
	paddingTop: token('space.050'),
	paddingRight: token('space.050'),
	paddingBottom: token('space.050'),
	paddingLeft: token('space.050'),
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
	lineHeight: '12px',
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
	fontSize: '0.729375rem',
	alignSelf: 'flex-end',
});

const customRenderItemDivStyle = css({
	overflow: 'hidden',
	'&:focus': {
		boxShadow: `inset 2px 0px 0px ${token('color.border.focused')}`,
		backgroundColor: token('color.background.neutral.subtle.hovered'),
		outline: 'none',
	},
});

/**
 * This CSS emulates the desired behaviour with :focus-visible for firefox.
 * Firefox unfortunately does not register keyboard focus if user mouseDown and drag a typeahead item
 * resulting in focus-visible style not drawn.
 */
const selectionFrame = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& > button:focus': {
		boxShadow: `inset 2px 0px 0px ${token('color.border.focused')}`,
		backgroundColor: token('color.background.neutral.subtle.hovered'),
		outline: 'none',
		'&:active': {
			boxShadow: 'none',
		},
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& > button:hover': {
		backgroundColor: 'inherit',
		outline: 'none',
	},
});

const selectedStyle = css({
	backgroundColor: token('color.background.neutral.subtle.hovered'),
	boxShadow: `inset 2px 0px 0px ${token('color.border.focused')}`,
});

// Applied to the ADS `ButtonItem` instead of `selectedStyle`. `backgroundColor` is intentionally omitted:
// with emotion, ADS's own selected background (`color.background.selected`) took precedence over ours,
// so only the left-edge `boxShadow` ever applied. As an atomic Compiled class the grey would now win,
// so leave it out to keep the rendering identical.
const selectedButtonStyle = css({
	boxShadow: `inset 2px 0px 0px ${token('color.border.focused')}`,
});

const selectedCustomItemStyle = css({
	backgroundColor: token('color.background.neutral.subtle.hovered'),
	boxShadow: `inset 2px 0px 0px ${token('color.border.selected')}`,
	// Arrow-key navigation focuses the selected option; keep its selection indicator.
	'&:focus': {
		boxShadow: `inset 2px 0px 0px ${token('color.border.selected')}`,
	},
});

const disabledStyle = css({
	color: token('color.text.disabled'),
});

const titleWithLozengeStyle = css({
	display: 'flex',
	alignItems: 'center',
	gap: token('space.050'),
});

const lozengeWrapperStyle = css({
	flexShrink: 0,
});

export const ItemIconWrapperCompiled: FC<ItemIconWrapperProps> = ({
	children,
	moreElementsInQuickInsertViewEnabled,
}: ItemIconWrapperProps): React.JSX.Element => (
	<div css={[itemIcon, moreElementsInQuickInsertViewEnabled && itemIconSizeUpdated]}>
		{children}
	</div>
);

export const SelectionFrameWrapperCompiled: FC<SelectionFrameWrapperProps> = ({
	children,
	isSelected,
	itemIsDisabled,
}: SelectionFrameWrapperProps): React.JSX.Element => (
	<span css={[selectionFrame, isSelected && !itemIsDisabled && selectedStyle]}>{children}</span>
);

export const CustomItemWrapperCompiled: ForwardRefExoticComponent<
	CustomItemWrapperProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, CustomItemWrapperProps>(
	(
		{
			'aria-label': ariaLabel,
			'aria-posinset': ariaPosInSet,
			'aria-selected': ariaSelected,
			'aria-setsize': ariaSetSize,
			children,
			isSelected,
			itemIsDisabled,
			role,
			tabIndex,
		},
		ref,
	) => {
		const isFinesse = fg('platform-dst-tokens-finesse');
		return (
			<div
				aria-label={ariaLabel}
				aria-posinset={ariaPosInSet}
				aria-selected={ariaSelected}
				aria-setsize={ariaSetSize}
				role={role}
				tabIndex={tabIndex}
				css={[
					customRenderItemDivStyle,
					isSelected && !itemIsDisabled && isFinesse && selectedCustomItemStyle,
					isSelected && !itemIsDisabled && !isFinesse && selectedStyle,
					itemIsDisabled && disabledStyle,
				]}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className={`ak-typeahead-item ${isSelected ? 'typeahead-selected-item' : ''}`}
				//CSS classes added for test cases purpose
				ref={ref}
			>
				{children}
			</div>
		);
	},
);

export const SelectableButtonItemCompiled: ForwardRefExoticComponent<
	SelectableButtonItemProps & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, SelectableButtonItemProps>(
	(
		{
			'aria-current': ariaCurrent,
			'aria-describedby': ariaDescribedBy,
			'aria-label': ariaLabel,
			'aria-posinset': ariaPosInSet,
			'aria-selected': ariaSelected,
			'aria-setsize': ariaSetSize,
			children,
			iconBefore,
			isDisabled,
			isSelected,
			onClick,
			role,
			testId,
		},
		ref,
	) => (
		<ButtonItem
			aria-current={ariaCurrent}
			aria-describedby={ariaDescribedBy}
			aria-label={ariaLabel}
			aria-posinset={ariaPosInSet}
			aria-selected={ariaSelected}
			aria-setsize={ariaSetSize}
			iconBefore={iconBefore}
			onClick={onClick}
			role={role}
			testId={testId}
			isSelected={isSelected}
			isDisabled={isDisabled}
			ref={ref}
			// @ts-ignore
			// Compiled turns this `css` array into a className string at build time, so nothing unstable is passed at runtime.
			// eslint-disable-next-line @atlaskit/design-system/no-unsafe-style-overrides, @atlassian/perf-linting/no-unstable-inline-props -- no-unsafe-style-overrides: Ignored via go/DSP-18766; perf-linting: false positive for the Compiled css prop
			css={[selectionFrame, isSelected && !isDisabled && selectedButtonStyle]}
		>
			{children}
		</ButtonItem>
	),
);

export const ItemContentWrapperCompiled: FC<ItemContentWrapperProps> = ({
	title,
	lozenge,
	keyshortcut,
	description,
	itemIsDisabled,
	moreElementsInQuickInsertViewEnabled,
}: ItemContentWrapperProps): React.JSX.Element => (
	<div aria-hidden={true}>
		<div css={[itemText]}>
			<div css={itemBody}>
				<div
					css={[
						// Not layered like the emotion variant: `font` (override) already sets line-height, and Compiled
						// would sort `lineHeight` after the `font` shorthand, letting `itemTitle` wrongly win.
						moreElementsInQuickInsertViewEnabled ? itemTitleOverride : itemTitle,
						itemIsDisabled && disabledStyle,
						lozenge && titleWithLozengeStyle,
					]}
				>
					{title}
					{lozenge && <span css={lozengeWrapperStyle}>{lozenge}</span>}
				</div>
				<div css={itemAfter}>{keyshortcut && <div css={shortcutStyle}>{keyshortcut}</div>}</div>
			</div>
			<div
				css={[
					itemDescription,
					moreElementsInQuickInsertViewEnabled ? itemDescriptionOverride : itemDescriptionLegacy,
					itemIsDisabled && disabledStyle,
				]}
			>
				{description}
			</div>
		</div>
	</div>
);

ItemIconWrapperCompiled.displayName = 'ItemIconWrapperCompiled';

SelectionFrameWrapperCompiled.displayName = 'SelectionFrameWrapperCompiled';

CustomItemWrapperCompiled.displayName = 'CustomItemWrapperCompiled';

SelectableButtonItemCompiled.displayName = 'SelectableButtonItemCompiled';

ItemContentWrapperCompiled.displayName = 'ItemContentWrapperCompiled';
