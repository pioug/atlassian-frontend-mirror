import type { Fragment, Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import { getAcTagNode } from './utils';

/**
 * Converts an `ac:task-list` element into a task list node.
 */
export function convertTaskList(
	schema: Schema,
	node: Element,
	parseDomNode: (schema: Schema, dom: Element) => Fragment | PMNode,
): PMNode | null {
	const nodes: PMNode[] = [];

	for (let i = 0, count = node.childNodes.length; i < count; i++) {
		const child = node.childNodes[i] as Element;
		if (child.nodeName.toLowerCase() === 'ac:task') {
			nodes.push(convertTaskItem(schema, child, parseDomNode));
		}
	}

	// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
	return nodes.length ? schema.nodes.taskList.createChecked({}, nodes) : null;
}

function convertTaskItem(
	schema: Schema,
	node: Element,
	parseDomNode: (schema: Schema, dom: Element) => Fragment | PMNode,
) {
	const id = getAcTagNode(node, 'ac:task-id');
	const status = getAcTagNode(node, 'ac:task-status');
	const body = getAcTagNode(node, 'ac:task-body');
	const nodes: PMNode[] = [];

	if (body) {
		const { content } = parseDomNode(schema, body);
		content.forEach((child) => {
			child.descendants((node) => {
				// only nested inline nodes are supported (for now)
				if (node.isInline) {
					nodes.push(node);
				}
			});
		});
	}

	const attrs: { localId?: string | null; state?: string } = {};
	if (id) {
		attrs['localId'] = id.textContent;
	}
	if (status) {
		attrs['state'] = status.textContent === 'complete' ? 'DONE' : 'TODO';
	}

	// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
	return schema.nodes.taskItem.createChecked(attrs, nodes);
}
