import type { Rule } from 'eslint';
import type * as ESTree from 'estree';

import { getModuleSpecifier } from './get-module-specifier';

type TModuleImport = {
	/**
	 * The whole import, export or call. A report on it starts on its first line, so an
	 * `eslint-disable-next-line` comment goes directly above the statement.
	 */
	node: ESTree.Node;
	/**
	 * The module specifier as written, such as `'react-popper'` or `'@floating-ui/dom'`.
	 */
	specifier: string;
};

/**
 * Calls `onModuleImport` for each module that a file loads with a static specifier:
 *
 * - `import … from 'module'` and `import 'module'`
 * - `export … from 'module'`
 * - `import('module')`
 * - `require('module')`
 */
export function createModuleImportListener({
	onModuleImport,
}: {
	onModuleImport: (moduleImport: TModuleImport) => void;
}): Rule.RuleListener {
	function check(node: ESTree.Node) {
		const specifier = getModuleSpecifier(node);
		if (specifier !== null) {
			onModuleImport({ node, specifier });
		}
	}

	return {
		ImportDeclaration: check,
		ExportNamedDeclaration: check,
		ExportAllDeclaration: check,
		ImportExpression: check,
		CallExpression: check,
	};
}
