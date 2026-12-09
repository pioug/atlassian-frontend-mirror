/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	forwardRef,
	type FC,
	type ForwardRefExoticComponent,
	type RefAttributes,
	useMemo,
} from 'react';

/* eslint-disable @atlaskit/ui-styling-standard/use-compiled, @typescript-eslint/consistent-type-imports, @atlaskit/design-system/no-unsafe-style-overrides */
import { css, jsx } from '@emotion/react';

import { relativeFontSizeToBase16 } from '@atlaskit/editor-shared-styles/constants';
import { shortcutStyle } from '@atlaskit/editor-shared-styles/shortcut/main';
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

// eslint-disable-next-line @atlaskit/design-system/no-css-tagged-template-expression, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
const itemBody = css`
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	justify-content: space-between;
`;

const itemText = css({
	whiteSpace: 'initial',
	color: `${token('color.text')}`,
});
const itemTitle = css({
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
	lineHeight: '1.4',
});
const itemTitleOverride = css({
	font: token('font.body'),
});

const itemDescription = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/design-system/use-tokens-typography
	fontSize: `${relativeFontSizeToBase16(12)};`,
	color: `${token('color.text.subtle')};`,
	marginTop: `${token('space.050')};`,
});
const itemDescriptionOverride = css({
	font: token('font.body.small'),
	marginTop: 0,
});

// eslint-disable-next-line @atlaskit/design-system/no-css-tagged-template-expression, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
const itemAfter = css`
	flex: 0 0 auto;
`;

// eslint-disable-next-line @atlaskit/design-system/no-css-tagged-template-expression -- Ignored via go/DSP-18766
const customRenderItemDivStyle = css`
	overflow: hidden;
	&:focus {
		box-shadow: inset 2px 0px 0px ${token('color.border.focused')};
		background-color: ${token('color.background.neutral.subtle.hovered')};
		outline: none;
	}
`;

/**
 * This CSS emulates the desired behaviour with :focus-visible for firefox.
 * Firefox unfortunately does not register keyboard focus if user mouseDown and drag a typeahead item
 * resulting in focus-visible style not drawn.
 */
const selectionFrame = {
	'& > button:focus': {
		boxShadow: `inset 2px 0px 0px ${token('color.border.focused')};`,
		backgroundColor: `${token('color.background.neutral.subtle.hovered')}`,
		outline: 'none',
		'&:active': {
			boxShadow: 'none',
		},
	},
	'& > button:hover': {
		backgroundColor: 'inherit',
		outline: 'none',
	},
};

// eslint-disable-next-line @atlaskit/design-system/no-css-tagged-template-expression -- Ignored via go/DSP-18766
const selectedStyle = css`
	background-color: ${token('color.background.neutral.subtle.hovered')};
	box-shadow: inset 2px 0px 0px ${token('color.border.focused')};
`;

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
	gap: `${token('space.050')}`,
});

const lozengeWrapperStyle = css({
	flexShrink: 0,
});

export const ItemIconWrapperEmotion: FC<ItemIconWrapperProps> = ({
	children,
	moreElementsInQuickInsertViewEnabled,
}: ItemIconWrapperProps): jsx.JSX.Element => (
	<div css={[itemIcon, moreElementsInQuickInsertViewEnabled && itemIconSizeUpdated]}>
		{children}
	</div>
);

export const SelectionFrameWrapperEmotion: FC<SelectionFrameWrapperProps> = ({
	children,
	isSelected,
	itemIsDisabled,
}: SelectionFrameWrapperProps): jsx.JSX.Element => {
	const listItemClasses = useMemo(() => {
		return [selectionFrame, isSelected && !itemIsDisabled && selectedStyle];
	}, [isSelected, itemIsDisabled]);
	// eslint-disable-next-line @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
	return <span css={listItemClasses}>{children}</span>;
};

export const CustomItemWrapperEmotion: ForwardRefExoticComponent<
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
		const listItemClasses = useMemo(() => {
			return [
				customRenderItemDivStyle,
				fg('platform-dst-tokens-finesse')
					? isSelected && !itemIsDisabled && selectedCustomItemStyle
					: isSelected && !itemIsDisabled && selectedStyle,
				itemIsDisabled && disabledStyle,
			];
		}, [isSelected, itemIsDisabled]);

		return (
			<div
				aria-label={ariaLabel}
				aria-posinset={ariaPosInSet}
				aria-selected={ariaSelected}
				aria-setsize={ariaSetSize}
				role={role}
				tabIndex={tabIndex}
				// eslint-disable-next-line @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
				css={listItemClasses}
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

export const SelectableButtonItemEmotion: ForwardRefExoticComponent<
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
	) => {
		const listItemClasses = useMemo(() => {
			return [selectionFrame, isSelected && !isDisabled && selectedStyle];
		}, [isSelected, isDisabled]);

		return (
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
				css={listItemClasses}
			>
				{children}
			</ButtonItem>
		);
	},
);

export const ItemContentWrapperEmotion: FC<ItemContentWrapperProps> = ({
	title,
	lozenge,
	keyshortcut,
	description,
	itemIsDisabled,
	moreElementsInQuickInsertViewEnabled,
}: ItemContentWrapperProps): jsx.JSX.Element => (
	<div aria-hidden={true}>
		<div css={[itemText]}>
			<div css={itemBody}>
				<div
					css={[
						itemTitle,
						moreElementsInQuickInsertViewEnabled && itemTitleOverride,
						itemIsDisabled && disabledStyle,
						lozenge && titleWithLozengeStyle,
					]}
				>
					{title}
					{lozenge && <span css={lozengeWrapperStyle}>{lozenge}</span>}
				</div>
				<div css={itemAfter}>
					{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766 */}
					{keyshortcut && <div css={shortcutStyle}>{keyshortcut}</div>}
				</div>
			</div>
			<div
				css={[
					itemDescription,
					moreElementsInQuickInsertViewEnabled && itemDescriptionOverride,
					itemIsDisabled && disabledStyle,
				]}
			>
				{description}
			</div>
		</div>
	</div>
);

ItemIconWrapperEmotion.displayName = 'ItemIconWrapperEmotion';

SelectionFrameWrapperEmotion.displayName = 'SelectionFrameWrapperEmotion';

CustomItemWrapperEmotion.displayName = 'CustomItemWrapperEmotion';

SelectableButtonItemEmotion.displayName = 'SelectableButtonItemEmotion';

ItemContentWrapperEmotion.displayName = 'ItemContentWrapperEmotion';
