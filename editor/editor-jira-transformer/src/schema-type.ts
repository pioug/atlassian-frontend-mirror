import type { MarkType, NodeType, Schema } from '@atlaskit/editor-prosemirror/model';

/**
 * Returns a node type that the transformer needs from the schema.
 * Call it for a node that every Jira schema has, or after an `isSchemaWith*` check.
 * A missing type is a broken invariant, so it throws.
 */
export function getNodeType(schema: Schema, name: string): NodeType {
	const nodeType = schema.nodes[name];
	if (nodeType === undefined) {
		throw new TypeError(`The schema has no '${name}' node`);
	}
	return nodeType;
}

/**
 * Returns a mark type that the transformer needs from the schema.
 * Call it for a mark that every Jira schema has, or after an `isSchemaWith*` check.
 * A missing type is a broken invariant, so it throws.
 */
export function getMarkType(schema: Schema, name: string): MarkType {
	const markType = schema.marks[name];
	if (markType === undefined) {
		throw new TypeError(`The schema has no '${name}' mark`);
	}
	return markType;
}
