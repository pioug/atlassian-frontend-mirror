import type { NodeType, Schema } from '@atlaskit/editor-prosemirror/model';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

export const getBreakoutResizableNodeTypesNew = (schema: Schema): Set<NodeType> => {
	const {
		expand,
		codeBlock,
		layoutSection,
		syncBlock,
		bodiedSyncBlock,
		rule,
		bodiedRule,
		panel,
		panel_c1,
		extension,
		bodiedExtension,
		multiBodiedExtension,
	} = schema.nodes;

	const breakoutResizableNodeTypes: NodeType[] = [
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		expand,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		codeBlock,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		layoutSection,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		syncBlock,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		bodiedSyncBlock,
	];

	if (isExperimentEnabled('platform_editor_lovability_resize_dividers_panels')) {
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		breakoutResizableNodeTypes.push(rule, panel, panel_c1);
	}

	if (
		isExperimentEnabled('platform_editor_lovability_bodied_rule_support') &&
		isExperimentEnabled('platform_editor_lovability_dividers_m2')
	) {
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		breakoutResizableNodeTypes.push(bodiedRule);
	}

	if (isExperimentEnabled('platform_editor_lovability_resize_extensions')) {
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		breakoutResizableNodeTypes.push(extension, bodiedExtension, multiBodiedExtension);
	}

	return new Set(breakoutResizableNodeTypes);
};
