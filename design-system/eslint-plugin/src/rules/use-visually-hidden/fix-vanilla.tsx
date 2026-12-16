import type { Rule, SourceCode } from 'eslint';

import { getImportedNodeBySource } from '../utils/get-imported-node-by-source';
import { IMPORT_NAME, VISUALLY_HIDDEN_IMPORT, VISUALLY_HIDDEN_SOURCE } from './constants';
import { getFirstImport } from './get-first-import';

const fixVanilla: (source: SourceCode, node: Rule.Node) => (fixer: Rule.RuleFixer) => Rule.Fix[] =
	(source: SourceCode, node: Rule.Node) => (fixer: Rule.RuleFixer) => {
		const fixes = [];
		const importedNode = getFirstImport(source);
		const visuallyHiddenNode = getImportedNodeBySource(source, VISUALLY_HIDDEN_SOURCE);

		if (!importedNode) {
			return [];
		}

		if (visuallyHiddenNode) {
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			fixes.push(fixer.replaceText(node, visuallyHiddenNode.specifiers[0].local.name));
		} else {
			fixes.push(fixer.insertTextBefore(importedNode, VISUALLY_HIDDEN_IMPORT));
			fixes.push(fixer.replaceText(node, IMPORT_NAME));
		}

		return fixes;
	};

export default fixVanilla;
