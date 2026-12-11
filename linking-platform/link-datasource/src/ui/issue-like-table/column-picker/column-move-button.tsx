import React, { type RefObject, useContext } from 'react';

import { useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import { cssMap } from '@atlaskit/css';
import DragHandleVerticalIcon from '@atlaskit/icon/core/drag-handle-vertical';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

import { ColumnPickerInstanceContext } from './column-picker-instance';
import { columnPickerMessages } from './messages';

const styles = cssMap({
	// Sits over the option's leading padding as a sibling, so clicking it doesn't toggle the option
	handle: {
		display: 'flex',
		position: 'absolute',
		alignItems: 'center',
		cursor: 'grab',
		insetBlockEnd: token('space.0'),
		insetBlockStart: token('space.0'),
		insetInlineStart: token('space.150'),
	},
});

export function ColumnMoveButton({
	columnKey,
	dragHandleRef,
	label,
	isSearching,
}: {
	columnKey: string;
	dragHandleRef: RefObject<HTMLSpanElement>;
	isSearching: boolean;
	label: string;
}): React.JSX.Element {
	const controls = useContext(ColumnPickerInstanceContext)?.moveMenu;
	const { formatMessage } = useIntl();
	const name = formatMessage(columnPickerMessages.reorderAttribute, { attribute: label });
	return (
		<Box as="span" ref={dragHandleRef} xcss={styles.handle} testId="column-picker-drag-handle">
			<IconButton
				appearance="subtle"
				icon={DragHandleVerticalIcon}
				label={name}
				spacing="compact"
				aria-haspopup="menu"
				aria-expanded={controls?.activeKey === columnKey}
				isSelected={controls?.activeKey === columnKey}
				isDisabled={isSearching || !controls?.enabled}
				onKeyDown={(event) => {
					// Enter and Space activate the handle, rather than selecting the focused option.
					if (event.key !== 'Escape' && event.key !== 'Tab') {
						event.stopPropagation();
					}
				}}
				data-column-move-handle={columnKey}
				testId={`column-move-${columnKey}`}
				onClick={(event) =>
					controls?.toggle({ key: columnKey, label, button: event.currentTarget })
				}
			/>
		</Box>
	);
}
