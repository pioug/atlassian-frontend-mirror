import type { Rule } from 'eslint';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';

import { createLintRule } from '../utils/create-lint-rule';
import { getModuleSpecifier } from '../utils/get-module-specifier';
import { isModuleFromPackage } from '../utils/is-module-from-package';
import { layeringLibraries } from './libraries';

// A reported specifier starts with a library name right after its opening quote, unless an escape spells it
const layeringLibrarySpecifier = new RegExp(
	`['"\`](?:${layeringLibraries
		.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
		.join('|')})|\\\\`,
);

const reportLayeringLibrary = (node: Rule.Node, _state: unknown, context: Rule.RuleContext) => {
	const specifier = getModuleSpecifier(node);
	if (
		specifier === null ||
		!layeringLibraries.some((packageName) => isModuleFromPackage({ specifier, packageName }))
	) {
		return;
	}
	context.report({
		node,
		messageId: 'noThirdPartyLayering',
		data: { specifier },
	});
};

const rule: Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'no-third-party-layering',
			type: 'problem',
			docs: {
				description:
					'Disallow third-party layering libraries, such as Popper.js and Floating UI. Use a Design System layering component or `@atlaskit/top-layer`.',
				recommended: false,
				severity: 'error',
			},
			messages: {
				noThirdPartyLayering:
					'Do not use `{{specifier}}`. Layers built with it are not in the Design System layer stack: top layer surfaces paint above them, and one press of Escape can close more than one layer. Use a Design System layering component, or `@atlaskit/top-layer` if no component fits.',
			},
		},
		file: (context) => layeringLibrarySpecifier.test(getSourceCode(context).text) && {},
		visit: {
			ImportDeclaration: reportLayeringLibrary,
			ExportNamedDeclaration: reportLayeringLibrary,
			ExportAllDeclaration: reportLayeringLibrary,
			ImportExpression: reportLayeringLibrary,
			CallExpression: reportLayeringLibrary,
		},
	}),
);

export default rule;
