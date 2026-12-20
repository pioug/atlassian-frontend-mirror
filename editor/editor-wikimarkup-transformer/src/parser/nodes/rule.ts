import type { Node as PMNode, NodeType, Schema } from '@atlaskit/editor-prosemirror/model';

const HORIZONTAL_LINE_INSIDE_MACRO = '---';

export default function getRuleNodeView(
	schema: Schema,
	containerNodeType: NodeType | null,
): PMNode {
	const { paragraph, rule } = schema.nodes;

	if (containerNodeType) {
		const textNode = schema.text(HORIZONTAL_LINE_INSIDE_MACRO);
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		return paragraph.createChecked({}, textNode);
	} else {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		return rule.createChecked();
	}
}

export function createRuleNode(schema: Schema): PMNode[] {
	const { rule } = schema.nodes;

	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	const ruleNode = rule.createChecked();
	return [ruleNode];
}
