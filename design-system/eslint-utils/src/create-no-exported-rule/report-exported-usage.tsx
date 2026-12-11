import type { Rule } from 'eslint';
import type { CallExpression } from 'estree';

import { getScope } from '../get-scope';
import type { ImportSource, SupportedNameChecker } from '../is-supported-import';
import { checkIfSupportedExport } from './check-if-supported-export';

// Reports the export of node when its callee or tag matches isUsage, which lets fast rules share createNoExportedRule
export const reportExportedUsage = (
	context: Rule.RuleContext,
	node: Rule.Node,
	callee: CallExpression['callee'],
	isUsage: readonly SupportedNameChecker[],
	importSources: ImportSource[],
	messageId: string,
): void => {
	const { references } = getScope(context, node);

	if (isUsage.every((func) => !func(callee, references, importSources))) {
		return;
	}

	const state = checkIfSupportedExport(context, node, importSources);
	if (!state.isExport) {
		return;
	}

	context.report({
		messageId,
		node: state.node,
	});
};
