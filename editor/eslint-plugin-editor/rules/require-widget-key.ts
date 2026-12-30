import { ESLintUtils, type TSESLint } from '@typescript-eslint/utils';

export const rule: TSESLint.RuleModule<'review'> = ESLintUtils.RuleCreator.withoutDocs({
	defaultOptions: [],
	meta: {
		type: 'problem',
		schema: [],
		messages: {
			review: 'Give this widget decoration a key that identifies it across transactions.',
		},
	},
	create(context) {
		return {
			ImportDeclaration(node) {
				if (node.source.value !== '@atlaskit/editor-prosemirror/view') {
					return;
				}
				for (const spec of node.specifiers) {
					const namespace = spec.type === 'ImportNamespaceSpecifier';
					if (
						!namespace &&
						!(
							spec.type === 'ImportSpecifier' &&
							(spec.imported.type === 'Identifier' ? spec.imported.name : spec.imported.value) ===
								'Decoration'
						)
					)
						continue;
					const [binding] = context.sourceCode.getDeclaredVariables(spec);
					for (const { identifier } of binding?.references ?? []) {
						const parent = identifier.parent;
						if (
							namespace &&
							!(
								parent.type === 'MemberExpression' &&
								parent.object === identifier &&
								parent.property.type === 'Identifier' &&
								parent.property.name === 'Decoration'
							)
						)
							continue;
						const method = namespace ? parent.parent : parent;
						if (
							method?.type !== 'MemberExpression' ||
							method.computed ||
							method.property.type !== 'Identifier' ||
							method.property.name !== 'widget'
						)
							continue;
						const call = method.parent;
						if (
							call?.type !== 'CallExpression' ||
							call.callee !== method ||
							call.arguments.some((arg) => arg.type === 'SpreadElement')
						)
							continue;
						let options = call.arguments[2];
						while (
							options?.type === 'TSAsExpression' ||
							options?.type === 'TSSatisfiesExpression' ||
							options?.type === 'TSTypeAssertion' ||
							options?.type === 'TSNonNullExpression'
						) {
							options = options.expression;
						}
						if (
							options &&
							(options.type !== 'ObjectExpression' ||
								options.properties.some(
									(p) =>
										p.type === 'SpreadElement' ||
										p.computed ||
										(p.key.type === 'Identifier'
											? p.key.name === 'key'
											: p.key.type === 'Literal' && p.key.value === 'key'),
								))
						)
							continue;
						context.report({ node: call, messageId: 'review' });
					}
				}
			},
		};
	},
});
