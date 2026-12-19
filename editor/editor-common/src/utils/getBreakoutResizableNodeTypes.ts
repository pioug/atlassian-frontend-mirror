import type { NodeType, Schema } from '@atlaskit/editor-prosemirror/model';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

export const getBreakoutResizableNodeTypes = (
	schema: Schema,
	isRuleAndPanelResizingEnabled: boolean = false,
): Set<NodeType> => {
	const {
		expand,
		codeBlock,
		layoutSection,
		syncBlock,
		bodiedSyncBlock,
		rule,
		panel,
		panel_c1,
		bodiedRule,
	} = schema.nodes;

	const breakoutResizableNodeTypes = [expand, codeBlock, layoutSection, syncBlock, bodiedSyncBlock];
	if (isRuleAndPanelResizingEnabled) {
		breakoutResizableNodeTypes.push(rule, panel, panel_c1);
	}
	if (
		isExperimentEnabled('platform_editor_lovability_bodied_rule_support') &&
		isExperimentEnabled('platform_editor_lovability_dividers_m2')
	) {
		breakoutResizableNodeTypes.push(bodiedRule);
	}

	// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
	return new Set(breakoutResizableNodeTypes);
};
