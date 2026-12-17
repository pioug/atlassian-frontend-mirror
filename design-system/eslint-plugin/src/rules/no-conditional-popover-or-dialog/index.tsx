import type { Rule, SourceCode } from 'eslint';
import { isNodeOfType } from 'eslint-codemod-utils';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';

import { createLintRule } from '../utils/create-lint-rule';
import { isModuleFromPackage } from '../utils/is-module-from-package';

type TLayer = {
	/**
	 * The open prop, for example `isOpen`.
	 */
	openProp: string;
	/**
	 * `true` when the layer is open while the open prop is not set.
	 */
	isOpenByDefault: boolean;
};

type TLayerPackage = {
	packageName: string;
	/**
	 * Layers by their export name.
	 */
	namedExports: Record<string, TLayer>;
	/**
	 * Layers that are the default export of an entry point, by entry point.
	 */
	defaultExports: Record<string, TLayer>;
};

const isOpenLayer: TLayer = { openProp: 'isOpen', isOpenByDefault: false };

/**
 * The design system layers that open and close with a prop, and can play an exit animation.
 * Layers that are made to be mounted only while they are open are not here: `@atlaskit/modal-dialog`
 * inside `ModalTransition`, `@atlaskit/onboarding` inside `SpotlightTransition`, and `@atlaskit/flag`
 * inside `FlagGroup`.
 */
const layerPackages: TLayerPackage[] = [
	{
		packageName: '@atlaskit/top-layer',
		namedExports: { Popover: isOpenLayer, Dialog: isOpenLayer },
		defaultExports: {},
	},
	{
		packageName: '@atlaskit/popup',
		namedExports: { Popup: isOpenLayer },
		defaultExports: { '@atlaskit/popup': isOpenLayer, '@atlaskit/popup/popup': isOpenLayer },
	},
	{
		packageName: '@atlaskit/dropdown-menu',
		namedExports: { DropdownMenu: isOpenLayer },
		defaultExports: {
			'@atlaskit/dropdown-menu': isOpenLayer,
			'@atlaskit/dropdown-menu/dropdown-menu': isOpenLayer,
		},
	},
	{
		packageName: '@atlaskit/inline-dialog',
		namedExports: {},
		defaultExports: {
			'@atlaskit/inline-dialog': isOpenLayer,
			'@atlaskit/inline-dialog/inline-dialog': isOpenLayer,
		},
	},
	{
		packageName: '@atlaskit/select',
		namedExports: { PopupSelect: isOpenLayer },
		defaultExports: {},
	},
	{
		packageName: '@atlaskit/drawer',
		namedExports: { Drawer: isOpenLayer },
		defaultExports: { '@atlaskit/drawer': isOpenLayer, '@atlaskit/drawer/drawer': isOpenLayer },
	},
	{
		packageName: '@atlaskit/spotlight',
		namedExports: { PopoverContent: { openProp: 'isVisible', isOpenByDefault: true } },
		defaultExports: {},
	},
];

/**
 * The layer that an import specifier names, or `null`.
 */
function getImportedLayer({
	specifier,
	importSpecifier,
}: {
	specifier: string;
	importSpecifier: { type: string; imported?: { type: string; name?: string } };
}): TLayer | null {
	const layerPackage = layerPackages.find(({ packageName }) =>
		isModuleFromPackage({ specifier, packageName }),
	);
	if (!layerPackage) {
		return null;
	}
	if (importSpecifier.type === 'ImportDefaultSpecifier') {
		return layerPackage.defaultExports[specifier] ?? null;
	}
	if (
		importSpecifier.type !== 'ImportSpecifier' ||
		importSpecifier.imported?.type !== 'Identifier'
	) {
		return null;
	}
	const importedName = importSpecifier.imported.name ?? '';
	if (importedName === 'default') {
		return layerPackage.defaultExports[specifier] ?? null;
	}
	return Object.prototype.hasOwnProperty.call(layerPackage.namedExports, importedName)
		? (layerPackage.namedExports[importedName] ?? null)
		: null;
}

type Node = Rule.Node | Rule.Node['parent'];

/**
 * `true` for an output that renders nothing: `null`, `undefined`, `false` or `''`.
 */
function isEmptyBranch({ node }: { node: Node | null | undefined }): boolean {
	if (!node) {
		return true;
	}
	if (isNodeOfType(node, 'Literal')) {
		return node.value === null || node.value === false || node.value === '';
	}
	return isNodeOfType(node, 'Identifier') && node.name === 'undefined';
}

type TCondition = {
	/**
	 * Source text of the expressions that are truthy when the layer renders.
	 */
	truthy: string[];
	/**
	 * Source text of the expressions that are falsy when the layer renders.
	 */
	falsy: string[];
	/**
	 * `true` when the other branch of a ternary renders something, as a feature gate that picks
	 * between two versions does. Then only `isOpen` set to the condition shows that the condition
	 * is the open state.
	 */
	isSwitch: boolean;
};

/**
 * Adds what `node` tells us, when it is `isTruthy`: `!a` flips, `a && b` is truthy in parts, and
 * `a || b` is falsy in parts.
 */
function addFact({
	condition,
	node,
	isTruthy,
	sourceCode,
}: {
	condition: TCondition;
	node: Node;
	isTruthy: boolean;
	sourceCode: SourceCode;
}): void {
	if (isNodeOfType(node, 'UnaryExpression') && node.operator === '!') {
		addFact({ condition, node: node.argument as Rule.Node, isTruthy: !isTruthy, sourceCode });
		return;
	}
	if (isNodeOfType(node, 'LogicalExpression') && node.operator === (isTruthy ? '&&' : '||')) {
		addFact({ condition, node: node.left as Rule.Node, isTruthy, sourceCode });
		addFact({ condition, node: node.right as Rule.Node, isTruthy, sourceCode });
		return;
	}
	(isTruthy ? condition.truthy : condition.falsy).push(sourceCode.getText(node as Rule.Node));
}

/**
 * The JSX that holds `node`, so that `{isOpen && <div><Popover isOpen /></div>}` finds its
 * condition. It stops at anything that is not a JSX parent, such as a render prop.
 */
function getOutermostJsx({ node }: { node: Rule.Node }): Rule.Node {
	let current = node;
	while (
		isNodeOfType(current.parent, 'JSXElement') ||
		isNodeOfType(current.parent, 'JSXFragment')
	) {
		current = current.parent as Rule.Node;
	}
	return current;
}

/**
 * The condition of an expression: `a && x`, `a || x`, `a ?? x`, or a ternary branch. `null` when
 * `node` is not the direct output of one.
 */
function getExpressionCondition({
	node,
	sourceCode,
}: {
	node: Rule.Node;
	sourceCode: SourceCode;
}): TCondition | null {
	const { parent } = node;
	const condition: TCondition = { truthy: [], falsy: [], isSwitch: false };
	if (isNodeOfType(parent, 'LogicalExpression')) {
		if (parent.right !== node) {
			return null;
		}
		// `a ?? x` renders `x` when `a` is `null` or `undefined`: no fact we can match.
		if (parent.operator !== '??') {
			addFact({
				condition,
				node: parent.left as Rule.Node,
				isTruthy: parent.operator === '&&',
				sourceCode,
			});
		}
		return condition;
	}
	if (!isNodeOfType(parent, 'ConditionalExpression')) {
		return null;
	}
	const isConsequent = parent.consequent === node;
	if (!isConsequent && parent.alternate !== node) {
		return null;
	}
	addFact({ condition, node: parent.test as Rule.Node, isTruthy: isConsequent, sourceCode });
	condition.isSwitch = !isEmptyBranch({
		node: (isConsequent ? parent.alternate : parent.consequent) as Rule.Node,
	});
	return condition;
}

/**
 * The guards before `return <Popover isOpen />` in the same block, such as
 * `if (!isOpen) { return null; }`. `null` when there are none.
 */
function getReturnCondition({
	node,
	sourceCode,
}: {
	node: Rule.Node;
	sourceCode: SourceCode;
}): TCondition | null {
	const { parent } = node;
	if (!isNodeOfType(parent, 'ReturnStatement')) {
		return null;
	}
	const block = parent.parent;
	if (!isNodeOfType(block, 'BlockStatement')) {
		return null;
	}
	const condition: TCondition = { truthy: [], falsy: [], isSwitch: false };
	let hasGuard = false;
	for (const statement of block.body) {
		if (statement === parent) {
			break;
		}
		if (!isNodeOfType(statement, 'IfStatement') || statement.alternate) {
			continue;
		}
		const { consequent } = statement;
		const guardReturn = isNodeOfType(consequent, 'BlockStatement')
			? consequent.body.length === 1
				? consequent.body[0]
				: null
			: consequent;
		if (
			!guardReturn ||
			!isNodeOfType(guardReturn, 'ReturnStatement') ||
			!isEmptyBranch({ node: guardReturn.argument as Rule.Node | null })
		) {
			continue;
		}
		hasGuard = true;
		addFact({ condition, node: statement.test as Rule.Node, isTruthy: false, sourceCode });
	}
	return hasGuard ? condition : null;
}

/**
 * `true` when the layer is open whenever the condition renders it: `isOpen`, `isOpen={true}`, or
 * `isOpen` set to the condition. A layer that also opens and closes while it is mounted (for
 * example `{hasOpened && <Popover isOpen={isOpen} />}`) is not reported.
 */
function isOpenWhileMounted({
	isOpenValue,
	condition,
	sourceCode,
}: {
	isOpenValue: Node | null;
	condition: TCondition;
	sourceCode: SourceCode;
}): boolean {
	if (isOpenValue === null) {
		return !condition.isSwitch;
	}
	if (!isNodeOfType(isOpenValue, 'JSXExpressionContainer')) {
		return false;
	}
	const { expression } = isOpenValue;
	if (isNodeOfType(expression, 'Literal')) {
		return !condition.isSwitch && expression.value === true;
	}
	if (isNodeOfType(expression, 'UnaryExpression') && expression.operator === '!') {
		return condition.falsy.includes(sourceCode.getText(expression.argument as Rule.Node));
	}
	return condition.truthy.includes(sourceCode.getText(expression as Rule.Node));
}

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-conditional-popover-or-dialog',
		type: 'problem',
		docs: {
			description:
				'Reports a design system layer, such as `Popover`, `Dialog`, `Popup` or `DropdownMenu`, that a condition mounts only while it is open.',
			recommended: false,
			severity: 'error',
		},
		messages: {
			noConditionalPopoverOrDialog:
				'Keep `{{name}}` mounted and set `{{openProp}}` to open and close it. A layer that is mounted only while it is open cannot play its exit animation.',
		},
	},
	create(context) {
		// Layers by local name, renamed imports too.
		const localLayers = new Map<string, TLayer>();
		return {
			ImportDeclaration(node) {
				const specifier = node.source.value;
				if (typeof specifier !== 'string') {
					return;
				}
				node.specifiers.forEach((importSpecifier) => {
					const layer = getImportedLayer({ specifier, importSpecifier });
					if (layer) {
						localLayers.set(importSpecifier.local.name, layer);
					}
				});
			},
			JSXElement(node: Rule.Node) {
				if (!isNodeOfType(node, 'JSXElement')) {
					return;
				}
				const { openingElement } = node;
				const { name } = openingElement;
				if (!isNodeOfType(name, 'JSXIdentifier')) {
					return;
				}
				const layer = localLayers.get(name.name);
				if (!layer) {
					return;
				}
				const sourceCode = getSourceCode(context);
				const outermost = getOutermostJsx({ node });
				const condition =
					getExpressionCondition({ node: outermost, sourceCode }) ??
					getReturnCondition({ node: outermost, sourceCode });
				if (!condition) {
					return;
				}
				const openAttribute = openingElement.attributes.find(
					(attribute) =>
						isNodeOfType(attribute, 'JSXAttribute') &&
						isNodeOfType(attribute.name, 'JSXIdentifier') &&
						attribute.name.name === layer.openProp,
				);
				const isOpen = (() => {
					if (!openAttribute || !isNodeOfType(openAttribute, 'JSXAttribute')) {
						// Without the prop, spread props can still set it.
						return (
							layer.isOpenByDefault &&
							!condition.isSwitch &&
							openingElement.attributes.every(
								(attribute) => !isNodeOfType(attribute, 'JSXSpreadAttribute'),
							)
						);
					}
					return isOpenWhileMounted({
						isOpenValue: openAttribute.value as Node | null,
						condition,
						sourceCode,
					});
				})();
				if (!isOpen) {
					return;
				}
				context.report({
					node: openingElement as unknown as Rule.Node,
					messageId: 'noConditionalPopoverOrDialog',
					data: { name: name.name, openProp: layer.openProp },
				});
			},
		};
	},
});

export default rule;
