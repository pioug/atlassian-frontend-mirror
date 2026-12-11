/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import {
	Children,
	cloneElement,
	type Context,
	createContext,
	isValidElement,
	type ReactNode,
	useContext,
	useRef,
} from 'react';

import { css, cssMap, jsx } from '@compiled/react';
import { FormattedMessage, useIntl } from 'react-intl';

import { Box } from '@atlaskit/primitives/compiled/box';
import { Text } from '@atlaskit/primitives/compiled/text';
import { components } from '@atlaskit/react-select/components';
import type { MenuListComponentProps } from '@atlaskit/select/types';
import Skeleton from '@atlaskit/skeleton';
import { token } from '@atlaskit/tokens';

import {
	limitUnselectedOptions,
	ReorderableMenuList,
	SELECT_ITEMS_MAXIMUM_THRESHOLD,
} from '../concatenated-menu-list';
import { columnPickerMessages } from '../messages';
import type { ColumnPickerOption } from '../types';
import { useUnselectedDropTarget } from '../use-unselected-drop-target';

type ColumnOptions = ReadonlyMap<ColumnPickerOption, ColumnPickerOption> | undefined;

export const ColumnOptionsContext: Context<ColumnOptions> = createContext<ColumnOptions>(undefined);

const messageStyles = css({
	color: token('color.text.subtle'),
	font: token('font.body.small'),
	fontWeight: token('font.weight.regular'),
});

const maximumLimitReachedMessageStyles = css({
	height: 'auto',
	paddingBlock: token('space.050'),
	paddingInline: token('space.200'),
});

const separatorStyles = cssMap({
	selectedOptions: {
		borderBlockStartColor: token('color.border.bold'),
		borderBlockStartStyle: 'dashed',
		borderBlockStartWidth: token('border.width'),
		marginBlock: token('space.100'),
	},
});

const reorderHintStyles = css({
	paddingBlockEnd: token('space.150'),
	paddingBlockStart: token('space.0'),
	paddingInline: token('space.200'),
});

const nestedAttributesGroupStyles = css({
	backgroundColor: token('elevation.surface.sunken'),
	borderRadius: token('radius.small'),
	boxSizing: 'border-box',
	contain: 'inline-size',
	marginBlock: token('space.050'),
	marginInline: token('space.100'),
	maxWidth: '100%',
	minWidth: 0,
	overflow: 'hidden',
	paddingBlockEnd: token('space.050'),
	paddingBlockStart: token('space.100'),
});

const nestedAttributesGroupLabelStyles = css({
	color: token('color.text.subtle'),
	font: token('font.body.small'),
	paddingBlockEnd: token('space.050'),
	paddingInline: token('space.200'),
});

const nestedAttributesGroupObjectTypeStyles = css({ overflowWrap: 'anywhere' });

const nestedAttributesLoadingStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: token('space.150'),
	paddingBlockEnd: token('space.200'),
	paddingBlockStart: token('space.100'),
	paddingInline: token('space.200'),
});

const NestedAttributesGroupLabel = ({ objectType }: { objectType?: string }) => {
	const intl = useIntl();

	return (
		<div css={nestedAttributesGroupLabelStyles}>
			<span>{intl.formatMessage(columnPickerMessages.nestedAttributesGroupLabel)} </span>
			<span css={nestedAttributesGroupObjectTypeStyles}>
				{intl.formatMessage(columnPickerMessages.nestedAttributesGroupObjectType, { objectType })}
			</span>
		</div>
	);
};
const getOptionData = (child: ReactNode): ColumnPickerOption | undefined =>
	isValidElement<{ data?: ColumnPickerOption }>(child) ? child.props.data : undefined;

const isSelectedOption = (child: ReactNode): boolean =>
	Boolean(getOptionData(child)?.isSelectedGroup);

const isNestedOption = (child: ReactNode): boolean => Boolean(getOptionData(child)?.isNested);

const getNestedParentKey = (child: ReactNode): string | undefined =>
	getOptionData(child)?.column.parentKey;

const getNestedObjectTypeName = (child: ReactNode): string | undefined =>
	getOptionData(child)?.nestedObjectTypeName;

const isLoadingExpandedReference = (child: ReactNode): boolean => {
	const { isExpanded, isLoading, isNested } = getOptionData(child) || {};
	return Boolean(isExpanded && isLoading && !isNested);
};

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

const withSelectedOptionsSeparator = (options: ReactNode[]): ReactNode[] => {
	const firstDirectOption = options.find((option) => !isNestedOption(option));
	if (!isSelectedOption(firstDirectOption)) {
		return options;
	}

	const reorderHint = (
		<div
			css={reorderHintStyles}
			key="column-picker-reorder-hint"
			data-testid="column-picker-reorder-hint"
		>
			<Text size="small">
				<FormattedMessage {...columnPickerMessages.reorderHint} />
			</Text>
		</div>
	);

	const firstUnselectedIndex = options.findIndex(
		(option) => !isNestedOption(option) && !isSelectedOption(option),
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

export const ConcatenatedMenuList = ({
	children,
	showSelectedSeparator = false,
	...props
}: MenuListComponentProps<ColumnPickerOption, true> & {
	showSelectedSeparator?: boolean;
}): JSX.Element => {
	const intl = useIntl();
	const currentOptions = useContext(ColumnOptionsContext);

	if (!children || !Array.isArray(children)) {
		return <components.MenuList {...props}>{children}</components.MenuList>;
	}

	const optionsInRange = showSelectedSeparator
		? limitUnselectedOptions(children, (child) => {
				const option = getOptionData(child);
				return Boolean(option && (currentOptions?.get(option) ?? option).isSelectedGroup);
			})
		: children.slice(0, SELECT_ITEMS_MAXIMUM_THRESHOLD);
	const childrenInRange = Children.toArray(optionsInRange);
	const visibleChildren = currentOptions
		? childrenInRange.map((child) => {
				if (!isValidElement<{ data?: ColumnPickerOption }>(child) || !child.props.data) {
					return child;
				}
				const row = currentOptions.get(child.props.data);
				return row && row !== child.props.data ? cloneElement(child, { data: row }) : child;
			})
		: childrenInRange;
	const childArray = showSelectedSeparator
		? withSelectedOptionsSeparator(visibleChildren)
		: visibleChildren;

	const groupedChildren: ReactNode[] = [];
	for (let index = 0; index < childArray.length; index++) {
		const child = childArray[index];
		const isNested = isNestedOption(child);
		if (!isNested) {
			groupedChildren.push(child);
		}

		const parentKey = isNested ? getNestedParentKey(child) : getOptionData(child)?.column.key;
		const nestedChildren = isNested ? [child] : [];
		while (
			isNestedOption(childArray[index + 1]) &&
			getNestedParentKey(childArray[index + 1]) === parentKey
		) {
			index += 1;
			nestedChildren.push(childArray[index]);
		}

		const isLoading =
			isLoadingExpandedReference(child) && (showSelectedSeparator || !nestedChildren.length);
		if (nestedChildren.length || isLoading) {
			groupedChildren.push(
				<div css={nestedAttributesGroupStyles} key={`nested-group-${parentKey}`}>
					<NestedAttributesGroupLabel objectType={getNestedObjectTypeName(child)} />
					{nestedChildren}
					{isLoading && (
						<div
							aria-label={intl.formatMessage(columnPickerMessages.loadingNestedAttributes)}
							css={nestedAttributesLoadingStyles}
							role="status"
						>
							<Skeleton height="16px" isShimmering width="72%" />
							<Skeleton height="16px" isShimmering width="60%" />
							<Skeleton height="16px" isShimmering width="68%" />
						</div>
					)}
				</div>,
			);
		}
	}

	if (optionsInRange.length < children.length) {
		groupedChildren.push(
			<div css={[messageStyles, maximumLimitReachedMessageStyles]} key="limit">
				<FormattedMessage tagName="div" {...columnPickerMessages.maximumItemsShownLine1} />
				<FormattedMessage tagName="div" {...columnPickerMessages.maximumItemsShownLine2} />
			</div>,
		);
	}
	return showSelectedSeparator ? (
		<ReorderableMenuList {...props} visibleOptions={visibleChildren}>
			{groupedChildren}
		</ReorderableMenuList>
	) : (
		<components.MenuList {...props}>{groupedChildren}</components.MenuList>
	);
};
