import type * as ESTree from 'estree';

function getStaticString(node: ESTree.Node | null | undefined): string | null {
	if (!node) {
		return null;
	}
	if (node.type === 'Literal' && typeof node.value === 'string') {
		return node.value;
	}
	if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		return node.quasis[0].value.cooked ?? null;
	}
	return null;
}

// The static specifier that an import, export, import() or require() call loads, or null for any other node
export function getModuleSpecifier(node: ESTree.Node): string | null {
	switch (node.type) {
		case 'ImportDeclaration':
		case 'ExportNamedDeclaration':
		case 'ExportAllDeclaration':
		case 'ImportExpression':
			return getStaticString(node.source);
		case 'CallExpression':
			return node.callee.type === 'Identifier' && node.callee.name === 'require'
				? getStaticString(node.arguments[0])
				: null;
		default:
			return null;
	}
}
