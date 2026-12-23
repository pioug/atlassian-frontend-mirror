import { tableBackgroundColorNames } from '@atlaskit/adf-schema/tableNodes';
import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
import { Fragment } from '@atlaskit/editor-prosemirror/model';
import {
	akEditorFullPageMaxWidth,
	akEditorTableNumberColumnWidth,
} from '@atlaskit/editor-shared-styles/constants';

import { calcPixelsFromCSSValue } from './utils';

const RELATIVE_TABLE_WIDTH = akEditorFullPageMaxWidth;
const NUMBER_COL_WIDTH = akEditorTableNumberColumnWidth;

/**
 * Converts a table element into a ProseMirror table node.
 */
export function convertTable(
	schema: Schema,
	node: HTMLTableElement,
	parseDomNode: (schema: Schema, dom: Element) => Fragment | PMNode,
): PMNode {
	const { table, tableRow, tableCell, tableHeader } = schema.nodes;
	const rowNodes: PMNode[] = [];
	const rows = node.querySelectorAll('tr');
	const colgroup = node.querySelector('colgroup');
	const columnInfos = colgroup ? colgroup.querySelectorAll('col') : [];

	const tableBaseWidth = calcPixelsFromCSSValue(node.style.width || '100%', RELATIVE_TABLE_WIDTH);

	const columnSizes: number[] = [];
	for (let i = 0, len = columnInfos.length; i < len; i++) {
		const columnInfo = columnInfos[i];
		// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
		if (columnInfo.style.width) {
			// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
			columnSizes.push(calcPixelsFromCSSValue(columnInfo.style.width, tableBaseWidth));
		} else {
			columnSizes.push(0);
		}
	}

	let isNumberColumnEnabled;
	for (let i = 0, rowsCount = rows.length; i < rowsCount; i++) {
		// skip nested tables from query selector
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		if (rows[i].parentNode !== null) {
			let parent;

			// Ignored via go/ees005
			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			if (rows[i].parentNode!.nodeName === 'tbody') {
				// Ignored via go/ees005
				// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				parent = rows[i].parentNode!.parentNode;
			} else {
				// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
				parent = rows[i].parentNode;
			}

			if (parent !== node) {
				continue;
			}
		}

		const cellNodes: PMNode[] = [];
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		const cols = rows[i].querySelectorAll('td,th');
		if (typeof isNumberColumnEnabled === 'undefined') {
			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			isNumberColumnEnabled = cols[0].classList.contains('numberingColumn');
		}

		if (isNumberColumnEnabled && columnSizes.length) {
			columnSizes[0] = NUMBER_COL_WIDTH;
		}

		let colwidthIdx = 0;
		for (let j = 0, colsCount = cols.length; j < colsCount; j++) {
			// skip nested tables from query selector
			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			if (cols[j].parentElement && cols[j].parentElement !== rows[i]) {
				continue;
			}

			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			const cell = cols[j].nodeName === 'td' ? tableCell : tableHeader;
			// @ts-expect-error TS2345: noUncheckedIndexedAccess flags this pre-existing access assumption.
			const pmNode = parseDomNode(schema, cols[j]);
			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			const colspan = parseInt(cols[j].getAttribute('colspan') || '1', 10);

			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			let background = cols[j].getAttribute('data-highlight-colour') || null;
			if (background) {
				// convert confluence color name to editor color
				background = tableBackgroundColorNames.get(background.toLowerCase()) || background;
			}

			const colwidth = columnSizes.length
				? columnSizes.slice(colwidthIdx, colwidthIdx + colspan)
				: null;

			const attrs = {
				colspan,
				colwidth:
					colwidth && colwidth.length && colwidth.every((width) => width > 0) ? colwidth : null,
				background,
				// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
				rowspan: parseInt(cols[j].getAttribute('rowspan') || '1', 10),
			};

			colwidthIdx += colspan;
			// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
			cellNodes.push(cell.createChecked(attrs, pmNode));
		}
		// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
		rowNodes.push(tableRow.createChecked(undefined, Fragment.from(cellNodes)));
	}

	// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
	return table.createChecked(
		{
			isNumberColumnEnabled,
			__autoSize: columnSizes.length === 0 || columnSizes.every((width) => width === 0),
		},
		Fragment.from(rowNodes),
	);
}
