import { $onePlus } from '@atlaskit/adf-schema-generator/$onePlus';
import { $or } from '@atlaskit/adf-schema-generator/$or';
import type { ADFNode } from '@atlaskit/adf-schema-generator/adfNode';
import type { ADFNodeContentOneOrMoreSpec } from '@atlaskit/adf-schema-generator/types/ADFNodeSpec';

import { blockCard } from '../nodes/blockCard';
import { blockquote } from '../nodes/blockquote';
import { bodiedRule } from '../nodes/bodiedRule';
import { codeBlock } from '../nodes/codeBlock';
import { decisionList } from '../nodes/decisionList';
import { embedCard } from '../nodes/embedCard';
import { extension } from '../nodes/extension';
import { heading } from '../nodes/heading';
import { bulletList, orderedList } from '../nodes/list';
import { mediaGroup } from '../nodes/mediaGroup';
import { mediaSingle } from '../nodes/mediaSingle';
import { nestedExpand } from '../nodes/nestedExpand';
import { panel } from '../nodes/panel';
import { paragraph } from '../nodes/paragraph';
import { rule } from '../nodes/rule';
import { taskList } from '../nodes/task';
import { unsupportedBlock } from '../nodes/unsupportedBlock';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const tableCellContentNodes: Array<ADFNode<any, any>> = [
	paragraph.use('with_no_marks'),
	paragraph.use('with_alignment'),
	panel,
	blockquote.use('with_attrs'),
	blockquote,
	orderedList,
	bulletList,
	rule.use('with_attrs'),
	rule,
	bodiedRule,
	heading.use('with_no_marks'),
	heading.use('with_alignment'),
	heading.use('with_indentation'),
	codeBlock,
	mediaSingle.use('caption'),
	mediaSingle.use('full'),
	mediaGroup,
	decisionList,
	taskList,
	blockCard,
	embedCard,
	extension.use('with_marks'),
	extension.use('with_annotation'),
	nestedExpand.use('content'),
	nestedExpand.use('with_no_marks'),
];

// This is not an actual group, but a collection of nodes
// @DSLCompatibilityException JSON Schema and PM Spec are not in sync. We need to fix it
// In PM Spec, they contain different items. (tableHeader using tableHeaderContentPseudoGroup, tableCell using tableCellContentPseudoGroup)
// In JSON Schema, both tableHeader and tableCell points to tableCellContentPseudoGroup
// The differences are highlighted below.
export const tableCellContentPseudoGroup: ADFNodeContentOneOrMoreSpec = $onePlus(
	$or(...tableCellContentNodes, unsupportedBlock),
);

export const tableHeaderContentPseudoGroup: ADFNodeContentOneOrMoreSpec = $onePlus(
	$or(...tableCellContentNodes, nestedExpand),
);
