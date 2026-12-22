import type { Rule } from 'eslint';
import type { CallExpression } from 'estree';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';

import { createLintRule } from '../utils/create-lint-rule';
import { forEachChildNode, type VisitorKeys } from '../utils/for-each-child-node';
import { StyleProperty } from './transformers';
import { styleMap } from './transformers/style-map';

const STYLE_CALL_NONE = -1;
const STYLE_CALL_CSS = 0;
const STYLE_CALL_KEYFRAMES = 1;
const STYLE_CALL_CSS_MAP = 2;
const STYLE_CALL_STYLED = 3;
const STYLE_CALL_STYLED2 = 4;

// Matching calls reference css/cssMap/keyframes/styled/styled2 identifiers (which may use \u escapes)
const hasStyleCallPattern = /css|keyframes|styled|\\u/;

// Matching properties use an identifier or string literal key from styleMap (escapes require a backslash)
const hasShapePropertyPattern = new RegExp(`${Object.keys(styleMap).join('|')}|\\\\`);

type State = {
	skippedCalls: Map<CallExpression, number> | null;
};

function getStyleCallKind(node: CallExpression): number {
	const { callee } = node;
	if (callee.type === 'Identifier') {
		if (callee.name === 'css') {
			return STYLE_CALL_CSS;
		}
		if (callee.name === 'keyframes') {
			return STYLE_CALL_KEYFRAMES;
		}
		if (callee.name === 'cssMap') {
			return STYLE_CALL_CSS_MAP;
		}
		return STYLE_CALL_NONE;
	}
	if (
		(callee.type === 'MemberExpression' ||
			(callee as { type: string }).type === 'OptionalMemberExpression') &&
		'object' in callee &&
		callee.object.type === 'Identifier'
	) {
		if (callee.object.name === 'styled') {
			return STYLE_CALL_STYLED;
		}
		if (callee.object.name === 'styled2') {
			return STYLE_CALL_STYLED2;
		}
	}
	return STYLE_CALL_NONE;
}

function walkSubtree(
	node: Rule.Node | null | undefined,
	kind: number,
	kindBit: number,
	state: State,
	context: Rule.RuleContext,
	visitorKeys: VisitorKeys | undefined,
): void {
	if (!node || typeof node !== 'object') {
		return;
	}

	const { type } = node;
	if (
		type === 'Identifier' ||
		type === 'Literal' ||
		type === 'ThisExpression' ||
		type === 'Super' ||
		type === 'PrivateIdentifier' ||
		type === 'MetaProperty'
	) {
		return;
	}

	if (type === 'ObjectExpression') {
		const properties = (node as unknown as { properties: (Rule.Node | null)[] }).properties;
		for (let i = 0; i < properties.length; i++) {
			const prop = properties[i];
			if (!prop) {
				continue;
			}
			if (prop.type === 'Property') {
				StyleProperty.lint(prop, { context });
				const propertyNode = prop as unknown as {
					computed?: boolean;
					key: Rule.Node;
					value: Rule.Node;
				};
				if (propertyNode.computed) {
					walkSubtree(propertyNode.key, kind, kindBit, state, context, visitorKeys);
				}
				walkSubtree(propertyNode.value, kind, kindBit, state, context, visitorKeys);
			} else {
				walkSubtree(prop, kind, kindBit, state, context, visitorKeys);
			}
		}
		return;
	}

	// Same-kind nested style calls are already covered by this outer walk; skip them when visited later
	if (type === 'CallExpression' && getStyleCallKind(node as unknown as CallExpression) === kind) {
		if (!state.skippedCalls) {
			state.skippedCalls = new Map();
		}
		const callNode = node as unknown as CallExpression;
		state.skippedCalls.set(callNode, (state.skippedCalls.get(callNode) ?? 0) | kindBit);
	}

	forEachChildNode(node, visitorKeys, (child) => {
		walkSubtree(child, kind, kindBit, state, context, visitorKeys);
	});
}

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'use-tokens-shape',
		type: 'problem',
		fixable: 'code',
		hasSuggestions: true,
		docs: {
			description: 'Enforces usage of shape design tokens rather than hard-coded values.',
			recommended: false,
			severity: 'error',
		},
		messages: {
			noRawShapeValues:
				'Replace raw radius/border-width values with token() from @atlaskit/tokens, choosing radius.* or the border.width family for the intended shape.',
		},
	},
	file(context): State | false {
		const { text } = getSourceCode(context);
		if (!hasStyleCallPattern.test(text) || !hasShapePropertyPattern.test(text)) {
			return false;
		}
		return { skippedCalls: null };
	},
	visit: {
		CallExpression(node, state, context) {
			const kind = getStyleCallKind(node);
			if (kind === STYLE_CALL_NONE) {
				return;
			}
			const kindBit = 1 << kind;
			if (state.skippedCalls && ((state.skippedCalls.get(node) ?? 0) & kindBit) !== 0) {
				return;
			}
			const visitorKeys = getSourceCode(context).visitorKeys as VisitorKeys | undefined;
			const { callee } = node;
			if (
				(callee.type === 'MemberExpression' ||
					(callee as { type: string }).type === 'OptionalMemberExpression') &&
				'computed' in callee &&
				callee.computed
			) {
				walkSubtree(callee.property as Rule.Node, kind, kindBit, state, context, visitorKeys);
			}
			for (let i = 0; i < node.arguments.length; i++) {
				walkSubtree(node.arguments[i] as Rule.Node, kind, kindBit, state, context, visitorKeys);
			}
		},
	},
});

export default rule;
