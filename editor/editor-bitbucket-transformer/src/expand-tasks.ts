const TASK_MARKER = /^\[[ xX]\] /u;

// Task items allow inline paragraphs and one trailing list of subtasks.
// Collect the whole subtree before consuming any marker.
function collectMarkers(item: Element, markers: Text[]): boolean {
	const first = item.firstElementChild?.firstChild;
	if (!(first instanceof Text) || !TASK_MARKER.test(first.data)) {
		return false;
	}
	markers.push(first);
	return Array.from(item.children).every((block) => {
		if (block.tagName === 'P') {
			return !block.querySelector('img');
		}
		return (
			block.tagName === 'UL' &&
			block === item.lastElementChild &&
			Array.from(block.children).every((child) => collectMarkers(child, markers))
		);
	});
}

function markTask(marker: Text): void {
	const checkbox = marker.ownerDocument.createElement('input');
	checkbox.type = 'checkbox';
	checkbox.defaultChecked = marker.data[1] !== ' ';
	marker.deleteData(0, 4);
	marker.before(checkbox);
	const item = checkbox.closest('li');
	item?.classList.add('task-list-item');
	item?.parentElement?.classList.add('task-list');
}

/** Markdown parses adjacent tasks and bullets as one list. Restore each run separately. */
export function markTaskItems(body: DocumentFragment): void {
	for (const list of body.querySelectorAll('ul')) {
		if (list.closest('li, blockquote')) {
			continue;
		}
		let run = list;
		let previous: boolean | undefined;
		for (const item of Array.from(list.children)) {
			const markers: Text[] = [];
			const isTask = collectMarkers(item, markers);
			if (previous !== undefined && previous !== isTask) {
				const next = body.ownerDocument.createElement('ul');
				run.after(next);
				run = next;
			}
			if (run !== list) {
				run.appendChild(item);
			}
			if (isTask) {
				markers.forEach(markTask);
			}
			previous = isTask;
		}
	}
}
