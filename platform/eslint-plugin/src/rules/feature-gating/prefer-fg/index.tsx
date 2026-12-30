import type { Rule } from 'eslint';
import type { Program } from 'estree';

import { FEATURE_API_IMPORT_SOURCES } from '../../constants';
import { getScope } from '../../util/context-compat';
import type { Node } from '../utils';

const validateUsage = (
	node: Node<'CallExpression'>,
	utilName: string,
	context: Rule.RuleContext,
	changeMap: Map<any, any>,
) => {
	const resolved = getScope(context, node).references.find(
		(ref) => ref.identifier.name === utilName,
	)?.resolved;

	const importSpecifierDefinition = resolved?.defs.find(
		(def: any) =>
			def.node?.type === 'ImportSpecifier' &&
			FEATURE_API_IMPORT_SOURCES.has(def.parent?.source.value),
	);

	if (importSpecifierDefinition) {
		const [flagNameArg] = node.arguments;

		context.report({
			messageId: 'preferFG',
			node,
			*fix(fixer) {
				yield fixer.replaceText(node, `fg(${context.sourceCode.getText(flagNameArg)})`);

				const importDeclaration = importSpecifierDefinition.parent;

				if (changeMap.has(importDeclaration)) {
					const changeCounts = changeMap.get(importDeclaration);

					changeMap.set(importDeclaration, {
						...changeCounts,
						[utilName]: changeCounts[utilName] + 1 || 1,
					});
				} else {
					changeMap.set(importDeclaration, { [utilName]: 1 });
				}
			},
		});
	}
};

const rule: Rule.RuleModule = {
	meta: {
		docs: {
			url: 'https://bitbucket.org/atlassian/atlassian-frontend-monorepo/src/master/platform/packages/platform/eslint-plugin/src/rules/feature-gating/prefer-fg/README.md',
			description: 'Keep usages of boolean feature flags consistent',
		},
		fixable: 'code',
		messages: {
			preferFG:
				'Replace getBooleanFF(name) with fg(name) from the same supported platform feature-flag module and update the import. Apply the autofix to migrate the call and import together.',
			autoFixImports:
				'Add fg to this feature-flag import and remove getBooleanFF when all of its references have migrated. Apply the autofix to update the import alongside the flagged calls.',
		},
	},
	create(context) {
		let changeMap: Map<any, any>;

		return {
			'CallExpression[callee.name="getBooleanFF"]': (node: Node<any>) => {
				if (node.type !== 'CallExpression') {
					return;
				}

				changeMap = changeMap || new Map();
				validateUsage(node, 'getBooleanFF', context, changeMap);
			},
			'Program:exit': (node: Program) => {
				if (changeMap?.size) {
					const [moduleScope] = getScope(context, node).childScopes;
					if (!moduleScope) {
						return;
					}

					const hasFgImport = moduleScope.set
						.get('fg')
						?.defs.some(
							({ parent }) =>
								parent?.type === 'ImportDeclaration' &&
								(parent.source.value === '@atlaskit/platform-feature-flags/fg' ||
									parent.source.value === '@atlaskit/platform-feature-flags'),
						);

					changeMap.forEach((changeCounts, importDeclaration) => {
						const importSpecifiers = new Set(
							importDeclaration.specifiers.map(({ imported }: any) => imported.name),
						);

						if (!hasFgImport) {
							importSpecifiers.add('fg');
						}

						Object.keys(changeCounts).forEach((utilName) => {
							if (changeCounts[utilName] === moduleScope.set.get(utilName)?.references.length) {
								importSpecifiers.delete(utilName);
							}
						});

						context.report({
							messageId: 'autoFixImports',
							node: importDeclaration,
							fix: (fixer) => {
								if (importSpecifiers.size === 0) {
									return fixer.remove(importDeclaration);
								}

								if (
									importDeclaration.source.value === '@atlaskit/platform-feature-flags/getBooleanFF'
								) {
									if (hasFgImport) {
										return importSpecifiers.has('getBooleanFF')
											? null
											: fixer.remove(importDeclaration);
									}

									const fgImport = "import { fg } from '@atlaskit/platform-feature-flags/fg';";
									return fixer.replaceText(
										importDeclaration,
										importSpecifiers.has('getBooleanFF')
											? `${context.sourceCode.getText(importDeclaration)}\n${fgImport}`
											: fgImport,
									);
								}

								return fixer.replaceText(
									importDeclaration,
									`import { ${Array.from(importSpecifiers).join(', ')} } from '${
										importDeclaration.source.value
									}';`,
								);
							},
						});
					});

					changeMap.clear();
				}
			},
		};
	},
};

export default rule;
