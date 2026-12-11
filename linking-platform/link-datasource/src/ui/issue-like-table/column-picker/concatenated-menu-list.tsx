/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { isValidElement, type ReactNode, useRef } from 'react';

import { css, jsx } from '@compiled/react';
import { FormattedMessage } from 'react-intl';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Text } from '@atlaskit/primitives/compiled/text';
import { components } from '@atlaskit/react-select/components';
import type { MenuListComponentProps, OptionProps, OptionType } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

import { columnPickerMessages } from './messages';
import { useUnselectedDropTarget } from './use-unselected-drop-target';

export const SELECT_ITEMS_MAXIMUM_THRESHOLD = 200;

const messageStyles = css({
	color: token('color.text.subtle'),
	font: token('font.body.small'),
	fontWeight: token('font.weight.regular'),
});

const maximumLimitReachedMessageStyles = css({
	height: 'auto',
	paddingBlockEnd: token('space.050'),
	paddingBlockStart: token('space.050'),
	paddingInlineEnd: token('space.200'),
	paddingInlineStart: token('space.200'),
});

const separatorStyles = cssMap({
	selectedOptions: {
		borderBlockStartColor: token('color.border.bold'),
		borderBlockStartStyle: 'dashed',
		borderBlockStartWidth: token('border.width'),
		marginBlockEnd: token('space.100'),
		marginBlockStart: token('space.100'),
	},
});

const reorderHintStyles = cssMap({
	container: {
		paddingBlockEnd: token('space.150'),
		paddingBlockStart: token('space.0'),
		paddingInlineEnd: token('space.200'),
		paddingInlineStart: token('space.200'),
	},
});

const SelectedOptionsSeparator = (): JSX.Element => {
	const ref = useRef<HTMLDivElement>(null);
	useUnselectedDropTarget(ref);

	return (
		<Box
			ref={ref}
			aria-hidden
			xcss={separatorStyles.selectedOptions}
			testId="column-picker-selected-options-separator"
		/>
	);
};

const isSelectedOption = (child: ReactNode): boolean =>
	isValidElement<OptionProps<OptionType, true>>(child) && !!child.props.isSelected;

export function limitUnselectedOptions(
	options: ReactNode[],
	isSelectedGroup?: (option: ReactNode) => boolean,
): ReactNode[] {
	if (options.length <= SELECT_ITEMS_MAXIMUM_THRESHOLD) {
		return options;
	}

	let unselectedCount = 0;
	return options.filter((option) => {
		if (isSelectedOption(option) || isSelectedGroup?.(option)) {
			return true;
		}
		unselectedCount += 1;
		return unselectedCount <= SELECT_ITEMS_MAXIMUM_THRESHOLD;
	});
}

const withSelectedOptionsSeparator = (options: ReactNode[]): ReactNode[] => {
	const firstUnselectedIndex = options.findIndex((option) => !isSelectedOption(option));

	if (firstUnselectedIndex === 0) {
		return options;
	}

	const reorderHint = (
		<Box
			key="column-picker-reorder-hint"
			xcss={reorderHintStyles.container}
			testId="column-picker-reorder-hint"
		>
			<Text size="small">
				<FormattedMessage {...columnPickerMessages.reorderHint} />
			</Text>
		</Box>
	);

	if (firstUnselectedIndex === -1) {
		return [reorderHint, ...options];
	}

	return [
		reorderHint,
		...options.slice(0, firstUnselectedIndex),
		<SelectedOptionsSeparator key="column-picker-selected-options-separator" />,
		...options.slice(firstUnselectedIndex),
	];
};

export function ReorderableMenuList<Option>({
	children,
	visibleOptions,
	innerProps,
	...props
}: MenuListComponentProps<Option, true> & {
	visibleOptions: readonly ReactNode[];
}): JSX.Element {
	const optionIds = visibleOptions.flatMap((option) =>
		isValidElement<{ innerProps?: { id?: string } }>(option) && option.props.innerProps?.id
			? [option.props.innerProps.id]
			: [],
	);
	// The combobox owns the options. Their adjacent reorder buttons belong to the popup dialog.
	const scrollProps = {
		id: `${innerProps.id}-scroll`,
		'data-column-picker-list-id': innerProps.id,
	};
	return (
		<components.MenuList {...props} innerProps={scrollProps}>
			<div {...innerProps} aria-owns={optionIds.join(' ')} />
			{children}
		</components.MenuList>
	);
}

export const ConcatenatedMenuListWithSelectedSeparator = ({
	children,
	...props
}: MenuListComponentProps<OptionType, true>): JSX.Element => {
	if (!children || !Array.isArray(children)) {
		return <components.MenuList {...props}>{children}</components.MenuList>;
	}

	const visibleOptions = limitUnselectedOptions(children);
	return (
		<ReorderableMenuList {...props} visibleOptions={visibleOptions}>
			{withSelectedOptionsSeparator(visibleOptions)}
			{visibleOptions.length < children.length && (
				<div css={[messageStyles, maximumLimitReachedMessageStyles]}>
					<FormattedMessage tagName={'div'} {...columnPickerMessages.maximumItemsShownLine1} />
					<FormattedMessage tagName={'div'} {...columnPickerMessages.maximumItemsShownLine2} />
				</div>
			)}
		</ReorderableMenuList>
	);
};

export const ConcatenatedMenuList = ({
	children,
	...props
}: MenuListComponentProps<OptionType, true>): JSX.Element => {
	const shouldUseDefaultMenuList =
		!children || !Array.isArray(children) || children.length <= SELECT_ITEMS_MAXIMUM_THRESHOLD;

	if (shouldUseDefaultMenuList) {
		return <components.MenuList {...props}>{children}</components.MenuList>;
	}

	const maximumLimitReachedMessage = (
		<div css={[messageStyles, maximumLimitReachedMessageStyles]}>
			<FormattedMessage tagName={'div'} {...columnPickerMessages.maximumItemsShownLine1} />
			<FormattedMessage tagName={'div'} {...columnPickerMessages.maximumItemsShownLine2} />
		</div>
	);

	return (
		<components.MenuList {...props}>
			{children.slice(0, SELECT_ITEMS_MAXIMUM_THRESHOLD)}
			{maximumLimitReachedMessage}
		</components.MenuList>
	);
};
