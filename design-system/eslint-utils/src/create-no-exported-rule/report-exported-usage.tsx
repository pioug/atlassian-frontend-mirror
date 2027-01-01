import type { Rule } from 'eslint';
import type { CallExpression } from 'estree';

import { getScope } from '../get-scope';
import {
	CSS_IN_JS_IMPORTS,
	type ImportSource,
	isCssMap,
	type SupportedNameChecker,
} from '../is-supported-import';
import { checkIfSupportedExport } from './check-if-supported-export';

const COMPILED_IMPORTS: ImportSource[] = [
	CSS_IN_JS_IMPORTS.compiled,
	CSS_IN_JS_IMPORTS.atlaskitCss,
];

// Report exports and return whether the callee or tag matched a supported styling API.
export const reportExportedUsage = (
	context: Rule.RuleContext,
	node: Rule.Node,
	callee: CallExpression['callee'],
	isUsage: readonly SupportedNameChecker[],
	importSources: ImportSource[],
	messageId: string,
): boolean => {
	const { references } = getScope(context, node);

	const matched = isUsage.find((check) => check(callee, references, importSources));
	if (!matched) {
		return false;
	}

	const isCompiledCssMap = matched === isCssMap && isCssMap(callee, references, COMPILED_IMPORTS);
	const state = checkIfSupportedExport(context, node, importSources, isCompiledCssMap);
	if (state.isExport) {
		context.report({
			messageId,
			node: state.node,
		});
	}

	return true;
};
