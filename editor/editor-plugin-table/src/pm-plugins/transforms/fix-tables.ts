import { hasInvalidColwidth } from '@atlaskit/adf-schema/has-invalid-colwidth';
import { normalizeColwidth } from '@atlaskit/adf-schema/normalize-colwidth';
import { tableCellMinWidth } from '@atlaskit/editor-common/styles/table';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import {
	akEditorDefaultLayoutWidth,
	akEditorWideLayoutWidth,
} from '@atlaskit/editor-shared-styles/constants';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { ReportInvalidNodeAttrs } from '../../types';
import { calculateColumnWidth, getCellsRefsInColumn } from '../table-resizing/utils/column-state';
import { contentWidth } from '../table-resizing/utils/content-width';
import { getLayoutSize } from '../table-resizing/utils/misc';
import { replaceCells } from './table-transform-utils';

const validateTableCellNodeAttrs = (
	{ colspan, rowspan, tableLocalId }: { colspan?: number; rowspan?: number; tableLocalId: string },
	reportInvalidTableCellSpanAttrs: ReportInvalidNodeAttrs,
): void => {
	if (colspan && colspan < 0) {
		reportInvalidTableCellSpanAttrs({
			nodeType: 'tableCell',
			attribute: 'colspan',
			reason: 'negative value',
			tableLocalId,
			spanValue: colspan,
		});
	}

	if (rowspan && rowspan < 0) {
		reportInvalidTableCellSpanAttrs({
			nodeType: 'tableCell',
			attribute: 'rowspan',
			reason: 'negative value',
			tableLocalId,
			spanValue: rowspan,
		});
	}
	return;
};

// Includes nested tables: only called when a table already needs a fix, so normal edits do not
// walk nested block content.
const containsInvalidColwidth = (table: PMNode): boolean => {
	let found = false;
	table.descendants((child) => {
		if (found || child.isTextblock) {
			return false;
		}
		const isCell = child.type.name === 'tableCell' || child.type.name === 'tableHeader';
		if (isCell && hasInvalidColwidth(child.attrs.colwidth)) {
			found = true;
		}
	});
	return found;
};

type CellMarkupUpdate = {
	attrs: PMNode['attrs'];
	marks: PMNode['marks'];
	pos: number;
	type: PMNode['type'];
};

const fixTableColumnWidths = (
	node: PMNode,
	basePos: number,
	tr: Transaction,
	reportInvalidTableCellSpanAttrs: ReportInvalidNodeAttrs | undefined,
	isColwidthFixEnabled: () => boolean,
): { hasProblems: boolean; hasRepairedInvalidColwidth: boolean } => {
	let hasRepairedInvalidColwidth = false;
	const cellUpdates: CellMarkupUpdate[] = [];
	let rowOffset = basePos + 1;

	for (let rowIndex = 0; rowIndex < node.childCount; rowIndex++) {
		const row = node.child(rowIndex);
		let cellOffset = rowOffset + 1;

		for (let colIndex = 0; colIndex < row.childCount; colIndex++) {
			const cell = row.child(colIndex);
			const { colspan, rowspan } = cell.attrs;
			let { colwidth } = cell.attrs;
			let isFixed = false;

			if (reportInvalidTableCellSpanAttrs) {
				validateTableCellNodeAttrs(
					{ colspan, rowspan, tableLocalId: node.attrs.localId },
					reportInvalidTableCellSpanAttrs,
				);
			}

			// Must run before the length check: it would trim the string "200" to "2".
			// Read the experiment only once a cell actually has an invalid colwidth.
			if (hasInvalidColwidth(colwidth) && isColwidthFixEnabled()) {
				colwidth = normalizeColwidth(colwidth, colspan);
				isFixed = true;
				hasRepairedInvalidColwidth = true;
				reportInvalidTableCellSpanAttrs?.({
					nodeType: cell.type.name,
					attribute: 'colwidth',
					reason: 'not an array of numbers',
					tableLocalId: node.attrs.localId,
					// A model can write a string colspan; never send its text to analytics.
					spanValue: Number.isInteger(colspan) ? colspan : 0,
				});
			}

			if (colwidth && colwidth.length > colspan) {
				colwidth = colwidth.slice(0, colspan);
				isFixed = true;
			}

			if (isFixed) {
				cellUpdates.push({
					pos: cellOffset,
					type: cell.type,
					attrs: {
						...cell.attrs,
						colwidth,
					},
					marks: cell.marks,
				});
			}

			cellOffset += cell.nodeSize;
		}

		rowOffset += row.nodeSize;
	}

	if (cellUpdates.length === 0) {
		return { hasProblems: false, hasRepairedInvalidColwidth: false };
	}

	// Patch in place when this table repaired an invalid colwidth, or when it contains a nested
	// table with an invalid colwidth so nested positions stay valid for the rest of the pass.
	// Replacing the table would make fixing a nested table corrupt the document.
	const shouldPatchInPlace =
		hasRepairedInvalidColwidth || (containsInvalidColwidth(node) && isColwidthFixEnabled());

	if (shouldPatchInPlace) {
		for (const { pos, type, attrs, marks } of cellUpdates) {
			tr.setNodeMarkup(pos, type, attrs, marks);
		}
	} else {
		const updatesByPos = new Map(cellUpdates.map((update) => [update.pos, update]));
		const rows: PMNode[] = [];
		let rowPos = basePos + 1;

		for (let rowIndex = 0; rowIndex < node.childCount; rowIndex++) {
			const row = node.child(rowIndex);
			const cells: PMNode[] = [];
			let cellPos = rowPos + 1;

			for (let colIndex = 0; colIndex < row.childCount; colIndex++) {
				const cell = row.child(colIndex);
				const update = updatesByPos.get(cellPos);
				cells.push(update ? cell.type.createChecked(update.attrs, cell.content, cell.marks) : cell);
				cellPos += cell.nodeSize;
			}

			rows.push(row.type.createChecked(row.attrs, cells, row.marks));
			rowPos += row.nodeSize;
		}

		const newTable = node.type.createChecked(node.attrs, rows, node.marks);
		tr.replaceWith(basePos, basePos + node.nodeSize, newTable);
	}

	return { hasProblems: true, hasRepairedInvalidColwidth: shouldPatchInPlace };
};

// We attempt to patch the document when we have extra, unneeded, column widths
// Take this node for example:
//
//    ['td', { colwidth: [100, 100, 100], colspan: 2 }]
//
// This row only spans two columns, yet it contains widths for 3.
// We remove the third width here, assumed duplicate content.
export const removeExtraneousColumnWidths = (
	node: PMNode,
	basePos: number,
	tr: Transaction,
	reportInvalidTableCellSpanAttrs?: ReportInvalidNodeAttrs,
	shouldRepairColwidth = false,
): boolean =>
	fixTableColumnWidths(
		node,
		basePos,
		tr,
		reportInvalidTableCellSpanAttrs,
		() => shouldRepairColwidth,
	).hasProblems;

// Reads the experiment at most once per fixTables call, which runs on every document change.
const createIsColwidthFixEnabled = (): (() => boolean) => {
	let isEnabled: boolean | undefined;
	return () => {
		isEnabled ??= isExperimentEnabled('platform_editor_fix_invalid_colwidth');
		return isEnabled;
	};
};

export const fixTables = (
	tr: Transaction,
	reportInvalidTableCellSpanAttrs?: ReportInvalidNodeAttrs,
): Transaction | undefined => {
	let hasProblems = false;
	// A later table without problems resets `hasProblems`, which would drop a fix to a table with an
	// invalid colwidth.
	let hasFixedInvalidColwidthTable = false;
	const isColwidthFixEnabled = createIsColwidthFixEnabled();
	tr.doc.descendants((node, pos) => {
		if (node.type.name === 'table') {
			// in the unlikely event of having to fix multiple tables at the same time
			const result = fixTableColumnWidths(
				node,
				tr.mapping.map(pos),
				tr,
				reportInvalidTableCellSpanAttrs,
				isColwidthFixEnabled,
			);
			hasProblems = result.hasProblems;
			hasFixedInvalidColwidthTable ||= result.hasRepairedInvalidColwidth;
		}
	});

	if (hasProblems || hasFixedInvalidColwidthTable) {
		return tr;
	}
};

// When we get a table with an 'auto' attribute, we want to:
// 1. render with table-layout: auto
// 2. capture the column widths
// 3. set the column widths as attributes, and remove the 'auto' attribute,
//    so the table renders the same, but is now fixed-width
//
// This can be used to migrate table appearances from other sources that are
// usually rendered with 'auto'.
//
// We use this when migrating TinyMCE tables for Confluence, for example:
// https://pug.jira-dev.com/wiki/spaces/AEC/pages/3362882215/How+do+we+map+TinyMCE+tables+to+Fabric+tables
export const fixAutoSizedTable = (
	view: EditorView,
	tableNode: PMNode,
	tableRef: HTMLTableElement,
	tablePos: number,
	opts: { containerWidth: number },
): Transaction => {
	let { tr } = view.state;
	const domAtPos = view.domAtPos.bind(view);
	const tableStart = tablePos + 1;
	const colWidths = parseDOMColumnWidths(domAtPos, tableNode, tableStart, tableRef);
	const totalContentWidth = colWidths.reduce((acc, current) => acc + current, 0);
	const tableLayout = getLayoutBasedOnWidth(totalContentWidth);
	const maxLayoutSize = getLayoutSize(tableLayout, opts.containerWidth, {});

	// Content width will generally not meet the constraints of the layout
	// whether it be below or above, so we scale our columns widths
	// to meet these requirements
	let scale = 1;
	if (totalContentWidth !== maxLayoutSize) {
		scale = maxLayoutSize / totalContentWidth;
	}

	const scaledColumnWidths = colWidths.map((width) => Math.floor(width * scale));

	tr = replaceCells(tr, tableNode, tablePos, (cell, _rowIndex, colIndex) => {
		const newColWidths = scaledColumnWidths.slice(colIndex, colIndex + cell.attrs.colspan);
		return cell.type.createChecked(
			{
				...cell.attrs,
				colwidth: newColWidths.length ? newColWidths : null,
			},
			cell.content,
			cell.marks,
		);
	});

	// clear autosizing on the table node
	return tr
		.setNodeMarkup(tablePos, undefined, {
			...tableNode.attrs,
			layout: tableLayout,
			__autoSize: false,
		})
		.setMeta('addToHistory', false);
};

const getLayoutBasedOnWidth = (totalWidth: number) => {
	if (totalWidth > akEditorWideLayoutWidth) {
		return 'full-width';
	} else if (totalWidth > akEditorDefaultLayoutWidth && totalWidth < akEditorWideLayoutWidth) {
		return 'wide';
	} else {
		return 'default';
	}
};

function parseDOMColumnWidths(
	domAtPos: (pos: number) => { node: Node; offset: number },
	tableNode: PMNode,
	tableStart: number,
	tableRef: HTMLTableElement,
): Array<number> {
	const row = tableRef.querySelector('tr');

	if (!row) {
		return [];
	}

	const cols: Array<number> = [];

	for (let col = 0; col < row.childElementCount; col++) {
		const currentCol = row.children[col];
		const colspan = Number(currentCol.getAttribute('colspan') || 1);
		for (let span = 0; span < colspan; span++) {
			const colIdx = col + span;
			const cells = getCellsRefsInColumn(colIdx, tableNode, tableStart, domAtPos);
			const colWidth = calculateColumnWidth(cells, (_, col) => {
				// Ignored via go/ees005
				// eslint-disable-next-line @atlaskit/editor/no-as-casting
				return contentWidth(col as HTMLElement, tableRef).width;
			});

			cols[colIdx] = Math.max(colWidth, tableCellMinWidth);
		}
	}

	return cols;
}
