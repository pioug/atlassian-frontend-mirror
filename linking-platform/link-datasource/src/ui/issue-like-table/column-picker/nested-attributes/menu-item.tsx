/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { type MouseEvent, useEffect, useRef } from 'react';

import { css, cssMap as compiledCssMap, jsx } from '@compiled/react';
import { useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import ChevronDownIcon from '@atlaskit/icon/core/chevron-down';
import ChevronRightIcon from '@atlaskit/icon/core/chevron-right';
import { CheckboxOption } from '@atlaskit/select/checkbox-option';
import type { OptionProps } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

import { columnPickerMessages } from '../messages';
import type { ColumnPickerOption } from '../types';

// CheckboxOption keeps a transparent background and owns its hover, focus and pressed states,
// so these wrapper styles show through without overriding its internals.
const optionVisualStyles = compiledCssMap({
	selected: { backgroundColor: token('color.background.selected') },
	nested: { paddingInlineStart: token('space.100') },
});

const optionContentStyles = css({
	alignItems: 'center',
	display: 'flex',
	gap: token('space.050'),
	minWidth: 0,
	width: '100%',
});

const optionWrapperPositionStyles = css({ position: 'relative' });

const optionLabelStyles = css({ flex: '1 1 auto', minWidth: 0 });

const referenceExpanderStyles = css({
	insetInlineEnd: token('space.050'),
	position: 'absolute',
	top: '50%',
	transform: 'translateY(-50%)',
});

const listItemWithDragHandleStyles = css({ paddingInlineStart: token('space.500') });

export const MenuItem = ({
	children,
	withDragHandle = false,
	...props
}: OptionProps<ColumnPickerOption, true> & { withDragHandle?: boolean }): JSX.Element => {
	const { formatMessage } = useIntl();
	const { column, isExpanded, isNested, onExpansionToggle } = props.data;
	const isExpandable = Boolean(column.nestedPropertiesAvailable && onExpansionToggle);
	const isReferenceAttributePickerOption = Boolean(isNested || onExpansionToggle);

	const expansionLabel = isExpandable
		? formatMessage(
				isExpanded ? columnPickerMessages.collapseReference : columnPickerMessages.expandReference,
				{ field: column.title },
			)
		: undefined;
	const wrapperRef = useRef<HTMLDivElement>(null);
	const { isFocused } = props;

	const toggleExpansion = (element: HTMLElement | null) => {
		const menuList = element?.closest<HTMLElement>('[role="listbox"]');
		onExpansionToggle?.(menuList?.scrollTop ?? 0);
	};

	const handleExpansionToggle = (event: MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		toggleExpansion(event.currentTarget);
	};

	// The expander is a button, which is not allowed inside a listbox, so it is hidden from assistive
	// technology and removed from the tab order. Keyboard and screen reader users instead expand and
	// collapse the focused option with the arrow keys while the search field is empty.
	useEffect(() => {
		if (!isExpandable || !isFocused) {
			return;
		}

		const handleKeyDown = (event: KeyboardEvent) => {
			const shouldExpand = event.key === 'ArrowRight' && !isExpanded;
			const shouldCollapse = event.key === 'ArrowLeft' && isExpanded;
			const target = event.target;
			const listbox = wrapperRef.current?.closest('[role="listbox"]');
			const isSearchFieldEmpty =
				target instanceof HTMLInputElement &&
				target.value === '' &&
				Boolean(listbox?.id) &&
				target.getAttribute('aria-controls') === listbox?.id;
			if (!isSearchFieldEmpty || !(shouldExpand || shouldCollapse)) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();
			toggleExpansion(wrapperRef.current);
		};

		document.addEventListener('keydown', handleKeyDown, true);
		return () => document.removeEventListener('keydown', handleKeyDown, true);
	}, [isExpandable, isExpanded, isFocused, onExpansionToggle]);

	return (
		<div
			ref={wrapperRef}
			css={[
				optionWrapperPositionStyles,
				props.isSelected && optionVisualStyles.selected,
				isNested && optionVisualStyles.nested,
			]}
		>
			<CheckboxOption
				css={[withDragHandle && props.isSelected && listItemWithDragHandleStyles]}
				{...props}
				innerProps={
					isExpandable
						? {
								...props.innerProps,
								'aria-keyshortcuts': isExpanded ? 'ArrowLeft' : 'ArrowRight',
								'aria-description': expansionLabel,
							}
						: props.innerProps
				}
			>
				{isReferenceAttributePickerOption ? (
					<div css={optionContentStyles}>
						<span css={optionLabelStyles}>{children}</span>
					</div>
				) : (
					children
				)}
			</CheckboxOption>
			{isExpandable ? (
				<span aria-hidden="true" css={referenceExpanderStyles}>
					<IconButton
						appearance="subtle"
						icon={isExpanded ? ChevronDownIcon : ChevronRightIcon}
						label={expansionLabel ?? ''}
						onClick={handleExpansionToggle}
						spacing="compact"
						tabIndex={-1}
						testId={`reference-expander-${column.key}`}
					/>
				</span>
			) : null}
		</div>
	);
};
