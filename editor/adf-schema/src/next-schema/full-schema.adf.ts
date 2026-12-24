import { $onePlus } from '@atlaskit/adf-schema-generator/$onePlus';
import { $or } from '@atlaskit/adf-schema-generator/$or';
import { adfNode } from '@atlaskit/adf-schema-generator/adfNode';
import type { ADFNode } from '@atlaskit/adf-schema-generator/adfNode';
import type { ADFCommonNodeSpec } from '@atlaskit/adf-schema-generator/types/ADFNodeSpec';

import { blockContentGroup } from './groups/blockContentGroup';
import { blockGroup } from './groups/blockGroup';
import { blockRootOnlyGroup } from './groups/blockRootOnlyGroup';
import { blockquote } from './nodes/blockquote';
import { bodiedExtension } from './nodes/bodiedExtension';
import { bodiedRule } from './nodes/bodiedRule';
import { bodiedSyncBlock } from './nodes/bodiedSyncBlock';
import { codeBlock } from './nodes/codeBlock';
import { expand } from './nodes/expand';
import { extension } from './nodes/extension';
import { layoutSection } from './nodes/layoutSection';
import { multiBodiedExtension } from './nodes/multiBodiedExtension';
import { panel } from './nodes/panel';
import { rule } from './nodes/rule';
import { syncBlock } from './nodes/syncBlock';

const doc: ADFNode<[string], ADFCommonNodeSpec> = adfNode('doc').define({
	root: true,
	version: 1,
	content: [
		$onePlus(
			$or(
				blockGroup,
				// `panel.use('c1')` must precede `blockContentGroup`, which contributes the bare `panel`
				// name to the validator spec. The validator's repairing loop takes the FIRST candidate that
				// reports valid, and with a repairing callback the less permissive base `panel` "succeeds"
				// by wrapping a nested table as `unsupportedBlock`, so `panel_c1` is never reached.
				// Safe because panel_c1's content is a strict superset of the base's (it only adds `table`).
				// Deliberately placed AFTER `blockGroup` rather than first: `blockContentGroup` is ignored
				// for `pm-spec`, so this keeps `block` the leading alternative in the PM content
				// expression and leaves ProseMirror's defaultType/fill behaviour untouched.
				panel.use('c1'),
				rule.use('with_attrs_root_only'),
				// Must precede `blockContentGroup`, which contributes the base `blockquote` to the validator
				// spec. Same reason as `panel.use('c1')` above.
				blockquote.use('with_attrs_root_only'),
				blockContentGroup,
				codeBlock.use('root_only'),
				panel.use('root_only'),
				panel.use('c1_root_only'),
				rule.use('root_only'),
				bodiedRule.use('root_only'),
				extension.use('root_only'),
				extension.use('root_only_with_annotation'),
				bodiedExtension.use('root_only'),
				multiBodiedExtension.use('root_only'),
				layoutSection,
				layoutSection.use('with_single_column'),
				layoutSection.use('full'),
				blockRootOnlyGroup,
				expand.use('root_only'),
				syncBlock,
				bodiedSyncBlock,
			),
		),
	],
	DANGEROUS_MANUAL_OVERRIDE: {
		'validator-spec': {
			'props.content.minItems': {
				remove: true,
				reason:
					"@DSLCompatibilityException - The content expression and minItems don't match in the current validator schema.",
			},
		},
	},
});

export default doc;
