// Entry file in package.json

import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { type TableMap, TableProblemTypes } from './table-map';

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function freshColWidth(attrs: { [key: string]: any }) {
	if (attrs.colwidth) {
		return attrs.colwidth.slice();
	}
	const result: number[] = [];
	for (let i = 0; i < attrs.colspan; i++) {
		result.push(0);
	}
	return result;
}

export function findBadColWidths(map: TableMap, colWidths: number[], table: PMNode): void {
	if (!map.problems) {
		map.problems = [];
	}
	const seen: { [key: number]: boolean } = {};
	for (let i = 0; i < map.map.length; i++) {
		const pos = map.map[i];
		// @ts-expect-error TS2538 (FUN-1770 migration; preserve existing behavior)
		if (seen[pos]) {
			continue;
		}
		// @ts-expect-error TS2538 (FUN-1770 migration; preserve existing behavior)
		seen[pos] = true;
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		const node = table.nodeAt(pos) as PMNode;
		let updated = null;
		for (let j = 0; j < node.attrs.colspan; j++) {
			const col = (i + j) % map.width,
				colWidth = colWidths[col * 2];
			if (colWidth != null && (!node.attrs.colwidth || node.attrs.colwidth[j] !== colWidth)) {
				(updated || (updated = freshColWidth(node.attrs)))[j] = colWidth;
			}
		}
		if (updated) {
			map.problems.unshift({
				type: TableProblemTypes.COLWIDTH_MISMATCH,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				pos,
				colwidth: updated,
			});
		}
	}
}
