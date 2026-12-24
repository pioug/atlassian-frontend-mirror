import { tableCellBorderWidth, tableMarginTop } from '@atlaskit/editor-common/styles/table';
import { containsClassName, parsePx } from '@atlaskit/editor-common/utils';
import { closestElement } from '@atlaskit/editor-common/utils/dom';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

import { TableCssClassName as ClassName } from '../../../types';
import { getPluginState as getMainPluginState } from '../../plugin-factory';
import { colWidthsForRow } from '../../utils/column-controls';
import { getRowHeights } from '../../utils/row-controls';

export const updateControls =
	() =>
	(state: EditorState): void => {
		const { tableRef } = getMainPluginState(state);
		if (!tableRef) {
			return;
		}
		const tr = tableRef.querySelector('tr');
		if (!tr) {
			return;
		}
		const wrapper = tableRef.parentElement;
		if (!(wrapper && wrapper.parentElement)) {
			return;
		}

		const rowControls = wrapper.parentElement.querySelectorAll<HTMLElement>(
			`.${ClassName.ROW_CONTROLS_BUTTON_WRAP}`,
		);
		const numberedRows = wrapper.parentElement.querySelectorAll<HTMLElement>(
			ClassName.NUMBERED_COLUMN_BUTTON,
		);

		if (isExperimentEnabled('platform_editor_table_inp')) {
			syncStickyRowToTableIfStuck(tableRef);
		} else {
			syncStickyRowToTable(tableRef);
		}

		const rowHeights = getRowHeights(tableRef);

		// update rows controls height on resize
		for (let i = 0, count = rowControls.length; i < count; i++) {
			const height = rowHeights[i];
			if (height) {
				// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
				rowControls[i].style.height = `${height}px`;

				if (numberedRows.length) {
					// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
					numberedRows[i].style.height = `${height}px`;
				}
			}
		}
	};

export const isClickNear = (event: MouseEvent, click: { x: number; y: number }): boolean => {
	const dx = click.x - event.clientX,
		dy = click.y - event.clientY;
	return dx * dx + dy * dy < 100;
};

export const getResizeCellPos = (view: EditorView, event: MouseEvent): number | null => {
	// Ignored via go/ees005
	// eslint-disable-next-line @atlaskit/editor/no-as-casting
	const target = event.target as HTMLElement;

	if (!containsClassName(target, ClassName.RESIZE_HANDLE_DECORATION)) {
		return null;
	}

	const tableCell = closestElement(target, 'td, th');

	if (!tableCell) {
		return null;
	}

	const cellStartPosition = view.posAtDOM(tableCell, 0);
	return cellStartPosition - 1;
};

export const updateStickyMargins = (table: HTMLElement): void => {
	const row = table.querySelector('tr.sticky');
	if (!row) {
		table.style.marginTop = '';
		return;
	}

	const paddingTop = parsePx(window.getComputedStyle(row).paddingTop || '') || 0;

	const firstRowHeight = row.getBoundingClientRect().height - paddingTop - tableCellBorderWidth;

	table.style.marginTop = `${tableMarginTop + firstRowHeight}px`;
};

const applyColWidthsToStickyRow = (
	colGroup: HTMLTableColElement | null,
	headerRow: HTMLTableRowElement,
) => {
	// sync column widths for the sticky row
	const newCols = colWidthsForRow(headerRow);

	if (newCols) {
		headerRow.style.gridTemplateColumns = newCols;
	}
};

export const syncStickyRowToTable = (tableRef?: HTMLElement | null): void => {
	if (!tableRef) {
		return;
	}

	const headerRow = tableRef.querySelector('tr[data-header-row]') as HTMLTableRowElement;

	if (!headerRow) {
		return;
	}
	applyColWidthsToStickyRow(tableRef.querySelector('colgroup'), headerRow);
	applyTableWidthToStickyRow(tableRef, headerRow);
};

/**
 * Syncs the sticky row only while it is stuck.
 *
 * `tr.sticky` and the table's `TABLE_STICKY` class are added together only at the moment the code
 * makes the header row stick (right after it syncs), and removed when it unsticks. The table class
 * is read because it is cheaper than searching for the row. Native sticky rows never get them and
 * don't use the synced widths.
 */
export const syncStickyRowToTableIfStuck = (tableRef?: HTMLElement | null): void => {
	if (!tableRef) {
		return;
	}

	if (tableRef.classList.contains(ClassName.TABLE_STICKY)) {
		syncStickyRowToTable(tableRef);
	}
};

const applyTableWidthToStickyRow = (tableRef: HTMLElement, headerRow: HTMLTableRowElement) => {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
	const tbody = tableRef.querySelector('tbody')!;
	const wrapper = tableRef.parentElement;

	if (tbody && wrapper) {
		// when resizing in Chrome, clientWidth will give us 759px
		// but toggling the sticky class will reset it to 760px.
		//
		// both elements in the dom + inspector will
		// be the same width but at layout will be different..
		const newWidth = Math.min(tbody.offsetWidth + 1, wrapper.offsetWidth);

		headerRow.style.width = `${newWidth}px`;
		headerRow.scrollLeft = wrapper.scrollLeft;
		if (expValEquals('platform_editor_table_q4_loveability', 'isEnabled', true)) {
			syncCornerMasksToStickyRow(tableRef, headerRow, wrapper);
		}
	}
};

/**
 * Repositions only the sticky-header corner masks to match the current scroll position.
 */
export const syncStickyCornerMasks = (tableRef?: HTMLElement | null): void => {
	if (!tableRef) {
		return;
	}

	const headerRow = tableRef.querySelector('tr[data-header-row]') as HTMLTableRowElement | null;
	const wrapper = tableRef.parentElement;

	if (!headerRow || !wrapper) {
		return;
	}

	syncCornerMasksToStickyRow(tableRef, headerRow, wrapper);
};

export const clearStickyCornerMaskPositions = (tableRef?: HTMLElement | null): void => {
	const wrapper = tableRef?.parentElement;
	if (!wrapper) {
		return;
	}

	wrapper.querySelectorAll<HTMLElement>(`.${ClassName.TABLE_CORNER_MASK}`).forEach((mask) => {
		mask.style.removeProperty('left');
	});
};

const syncCornerMasksToStickyRow = (
	tableRef: HTMLElement,
	headerRow: HTMLTableRowElement,
	wrapper: HTMLElement,
) => {
	const cornerMasks = wrapper.querySelectorAll<HTMLElement>(`.${ClassName.TABLE_CORNER_MASK}`);
	if (!cornerMasks.length) {
		return;
	}

	const isLegacySticky =
		tableRef.classList.contains(ClassName.TABLE_STICKY) && headerRow.classList.contains('sticky');

	if (!isLegacySticky) {
		clearStickyCornerMaskPositions(tableRef);
		return;
	}

	const stickyRowRect = headerRow.getBoundingClientRect();
	cornerMasks.forEach((mask) => {
		const corner = mask.dataset.corner;
		const left = corner === 'right' ? stickyRowRect.right - 11 : stickyRowRect.left - 1;
		mask.style.left = `${left}px`;
	});
};
