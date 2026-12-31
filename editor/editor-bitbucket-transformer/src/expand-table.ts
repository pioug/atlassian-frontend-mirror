const TABLE_DIVIDER = /^\|(?: --- \|)+$/u;

function appendRow(table: HTMLTableElement, nodes: ChildNode[], columns: number): boolean {
	const first = nodes[0];
	const last = nodes.at(-1);
	if (
		!(first instanceof Text && first.data.startsWith('| ')) ||
		!(last instanceof Text && last.data.endsWith(' |'))
	) {
		return false;
	}

	const tag = table.rows.length ? 'td' : 'th';
	const row = table.insertRow();
	const newCell = () => row.appendChild(table.ownerDocument.createElement(tag));
	let cell = newCell();
	for (const node of nodes) {
		if (!(node instanceof Text)) {
			cell.appendChild(node.cloneNode(true));
			continue;
		}
		const text = node.data.slice(node === first ? 2 : 0, node === last ? -2 : undefined);
		for (const [index, part] of text.split(' | ').entries()) {
			if (index) {
				cell = newCell();
			}
			cell.append(part);
		}
	}
	return row.cells.length === columns;
}

/** Restore the pipe syntax emitted by tableSerializer, leaving ambiguous paragraphs intact. */
export function restoreExpandTables(body: DocumentFragment): void {
	for (const paragraph of body.querySelectorAll('p')) {
		if (!paragraph.firstChild?.textContent?.startsWith('| ')) {
			continue;
		}
		let row: ChildNode[] = [];
		const rows = [row];
		for (const node of paragraph.childNodes) {
			if (node instanceof Element && node.matches('br[data-soft-break]')) {
				row = [];
				rows.push(row);
			} else {
				row.push(node);
			}
		}
		const divider = rows[1];
		const marker = divider?.[0];
		if (divider?.length !== 1 || !(marker instanceof Text) || !TABLE_DIVIDER.test(marker.data)) {
			continue;
		}
		const columns = marker.data.split(' | ').length;
		const table = paragraph.ownerDocument.createElement('table');
		if (rows.every((nodes) => nodes === divider || appendRow(table, nodes, columns))) {
			paragraph.replaceWith(table);
		}
	}
}
