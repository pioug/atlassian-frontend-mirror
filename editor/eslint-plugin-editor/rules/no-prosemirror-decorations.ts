import { ESLintUtils, type TSESTree } from '@typescript-eslint/utils';

const DECORATION_SOURCES = new Set(['@atlaskit/editor-prosemirror/view', 'prosemirror-view']);
const DECORATION_FACTORIES = new Set(['widget', 'inline', 'node']);

function getPropertyName(node: TSESTree.MemberExpression): string | undefined {
	if (!node.computed && node.property.type === 'Identifier') {
		return node.property.name;
	}
	if (
		node.computed &&
		node.property.type === 'Literal' &&
		typeof node.property.value === 'string'
	) {
		return node.property.value;
	}
	return undefined;
}

/**
 * Warns when editor code creates a ProseMirror decoration with `Decoration.widget`,
 * `Decoration.inline` or `Decoration.node`.
 *
 * The rule tracks the local names that `Decoration` is imported under (named or namespace imports
 * from `@atlaskit/editor-prosemirror/view` or `prosemirror-view`) and reports calls to the three
 * factory functions on them. It bails out early for files that never mention `Decoration`.
 */
const rule = ESLintUtils.RuleCreator.withoutDocs<[], 'noDecorations'>({
	defaultOptions: [],
	meta: {
		type: 'suggestion',
		docs: {
			description:
				'Disallow creating new ProseMirror decorations (Decoration.widget, Decoration.inline, Decoration.node) in editor packages.',
		},
		messages: {
			noDecorations:
				'Avoid adding new ProseMirror decorations (Decoration.{{factory}}). The view recomputes and diffs decorations on every update, which causes typing lag in large documents. Use a node view, a schema mark or attribute, or UI rendered outside the document (floating toolbar, popup or portal) instead. For hover highlights, use the editor-plugin-decorations API.',
		},
		schema: [],
	},
	create(context) {
		if (!context.getSourceCode().getText().includes('Decoration')) {
			return {};
		}

		const decorationNames = new Set<string>();
		const namespaceNames = new Set<string>();

		return {
			ImportDeclaration(node) {
				if (!DECORATION_SOURCES.has(node.source.value)) {
					return;
				}
				for (const specifier of node.specifiers) {
					if (
						specifier.type === 'ImportSpecifier' &&
						specifier.imported.type === 'Identifier' &&
						specifier.imported.name === 'Decoration'
					) {
						decorationNames.add(specifier.local.name);
					} else if (specifier.type === 'ImportNamespaceSpecifier') {
						namespaceNames.add(specifier.local.name);
					}
				}
			},

			CallExpression(node) {
				const callee = node.callee;
				if (callee.type !== 'MemberExpression') {
					return;
				}
				const factory = getPropertyName(callee);
				if (!factory || !DECORATION_FACTORIES.has(factory)) {
					return;
				}

				const object = callee.object;
				const isDecoration =
					(object.type === 'Identifier' && decorationNames.has(object.name)) ||
					(object.type === 'MemberExpression' &&
						object.object.type === 'Identifier' &&
						namespaceNames.has(object.object.name) &&
						getPropertyName(object) === 'Decoration');

				if (isDecoration) {
					context.report({ node, messageId: 'noDecorations', data: { factory } });
				}
			},
		};
	},
});

// Ignored via go/ees005
// eslint-disable-next-line import/no-commonjs
module.exports = rule;
