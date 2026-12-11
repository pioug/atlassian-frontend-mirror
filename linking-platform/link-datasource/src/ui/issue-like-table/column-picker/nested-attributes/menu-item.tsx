/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { type MouseEvent, useContext, useEffect, useRef, useState } from 'react';

import { css, cssMap as compiledCssMap, jsx } from '@compiled/react';
import { useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import ChevronDownIcon from '@atlaskit/icon/core/chevron-down';
import ChevronRightIcon from '@atlaskit/icon/core/chevron-right';
import { CheckboxOption } from '@atlaskit/select/checkbox-option';
import type { OptionProps } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

import { AttributeTooltip } from '../../../assets-modal/attribute-tooltip';
import { messages } from '../../../assets-modal/attribute-tooltip/messages';
import { PickerDetails } from '../../../assets-modal/attribute-tooltip/picker-details';
import { ColumnPickerInstanceContext } from '../column-picker-instance';
import { getColumnPickerList } from '../get-column-picker-list';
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
const infoStyles = css({ opacity: 0, '@media (hover: none)': { opacity: 1 } });
const infoVisibleStyles = css({ opacity: 1 });
const optionPaddingStyles = css({ paddingInlineEnd: token('space.400') });
const expandablePaddingStyles = css({ paddingInlineEnd: token('space.800') });

const optionLabelStyles = css({ flex: '1 1 auto', minWidth: 0 });

const tooltipActionsStyles = css({ display: 'flex', alignItems: 'center' });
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
	const moveMenuEnabled = useContext(ColumnPickerInstanceContext)?.moveMenu.enabled;
	const intl = useIntl();
	const { formatMessage } = intl;
	const [hovered, setHovered] = useState(false);
	const { attributeDetails: details, column, isExpanded, isNested, onExpansionToggle } = props.data;
	const isExpandable = Boolean(column.nestedPropertiesAvailable && onExpansionToggle);
	const isReferenceAttributePickerOption = Boolean(isNested || onExpansionToggle);

	const expansionLabel = isExpandable
		? formatMessage(
				isExpanded ? columnPickerMessages.collapseReference : columnPickerMessages.expandReference,
				{ field: column.title },
			)
		: undefined;
	const detailsDescription = details && formatMessage(messages.pickerDescription, details);
	const wrapperRef = useRef<HTMLDivElement>(null);
	const { isFocused } = props;

	const toggleExpansion = (element: HTMLElement | null) => {
		const menuList = getColumnPickerList(element)?.scrollContainer;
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
			const listboxId = getColumnPickerList(wrapperRef.current)?.id;
			const isSearchFieldEmpty =
				target instanceof HTMLInputElement &&
				target.value === '' &&
				Boolean(listboxId) &&
				target.getAttribute('aria-controls') === listboxId;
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

	const shortcuts = [
		withDragHandle && moveMenuEnabled && !props.selectProps.inputValue && 'Shift+F10',
		details && 'F2',
		isExpandable && (isExpanded ? 'ArrowLeft' : 'ArrowRight'),
	]
		.filter(Boolean)
		.join(' ');

	return (
		<div
			ref={wrapperRef}
			onMouseEnter={details ? () => setHovered(true) : undefined}
			onMouseLeave={details ? () => setHovered(false) : undefined}
			onFocus={details ? () => setHovered(true) : undefined}
			onBlur={details ? () => setHovered(false) : undefined}
			css={[
				optionWrapperPositionStyles,
				(props.isSelected || withDragHandle) && optionVisualStyles.selected,
				isNested && optionVisualStyles.nested,
			]}
		>
			<CheckboxOption
				css={[
					Boolean(details) && isExpandable && expandablePaddingStyles,
					Boolean(details) && !isExpandable && optionPaddingStyles,
					withDragHandle && listItemWithDragHandleStyles,
				]}
				{...props}
				innerProps={{
					...props.innerProps,
					...(shortcuts && { 'aria-keyshortcuts': shortcuts }),
					...(props.data.searchLabel && { 'aria-label': props.data.searchLabel }),
					...(isExpandable && {
						'aria-description': expansionLabel,
					}),
					...(details && {
						'aria-description': expansionLabel
							? formatMessage(messages.expandablePickerDescription, {
									expansion: expansionLabel,
									details: detailsDescription,
								})
							: detailsDescription,
					}),
				}}
			>
				{isReferenceAttributePickerOption ? (
					<div css={optionContentStyles}>
						<span css={optionLabelStyles}>{children}</span>
					</div>
				) : (
					children
				)}
			</CheckboxOption>
			{(details || isExpandable) && (
				<span css={[referenceExpanderStyles, Boolean(details) && tooltipActionsStyles]}>
					{details && (
						<span css={[infoStyles, (isFocused || hovered) && infoVisibleStyles]}>
							<AttributeTooltip attribute={details.attribute} inPicker isOptionFocused={isFocused}>
								<PickerDetails details={details} intl={intl} />
							</AttributeTooltip>
						</span>
					)}
					{isExpandable ? (
						<span aria-hidden="true">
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
				</span>
			)}
		</div>
	);
};
