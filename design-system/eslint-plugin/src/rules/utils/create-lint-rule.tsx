import type { Rule } from 'eslint';

import {
	createFastRule,
	type ESTreeNodes,
	type FastVisitor,
} from '@atlaskit/eslint-utils/create-fast-rule';
import {
	getCreateLintRule,
	type LintRule,
	type LintRuleMeta,
} from '@atlaskit/eslint-utils/create-rule';

import { getRuleUrl } from './get-rule-url';

type RuleNodes = ESTreeNodes & {
	JSXAttribute: Rule.Node;
	JSXClosingElement: Rule.Node;
	JSXElement: Rule.Node;
	JSXExpressionContainer: Rule.Node;
	JSXFragment: Rule.Node;
	JSXOpeningElement: Rule.Node;
	JSXSpreadAttribute: Rule.Node;
	JSXText: Rule.Node;
};

export interface FastLintRule<State = unknown, Nodes = RuleNodes> {
	name?: never;
	create?: never;
	meta: LintRuleMeta;
	file: (context: Rule.RuleContext) => State | false;
	visit: FastVisitor<Nodes, State, Rule.RuleContext>;
}

const createBaseLintRule = getCreateLintRule(getRuleUrl);

/**
 * Tiny wrapped over the ESLint rule module type that ensures
 * there is a docs link to our ESLint plugin documentation page,
 * as well as improving type support.
 */
export const createLintRule = <State = unknown,>(
	rule: LintRule | FastLintRule<State, RuleNodes>,
): Rule.RuleModule => {
	if ('file' in rule) {
		return createBaseLintRule(createFastRule(rule) as unknown as LintRule);
	}

	return createBaseLintRule(rule);
};
