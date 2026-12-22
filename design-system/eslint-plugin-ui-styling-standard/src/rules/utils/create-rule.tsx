import type { Rule } from 'eslint';
import type { Node } from 'eslint-codemod-utils';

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
	JSXAttribute: Node;
};

export interface FastLintRule<State = unknown, Nodes = RuleNodes> {
	name?: never;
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
export function createLintRule(rule: LintRule): Rule.RuleModule;
export function createLintRule<State = unknown, Nodes = RuleNodes>(
	rule: FastLintRule<State, Nodes>,
): Rule.RuleModule;
export function createLintRule<State = unknown, Nodes = RuleNodes>(
	rule: LintRule | FastLintRule<State, Nodes>,
): Rule.RuleModule {
	if ('file' in rule) {
		return createBaseLintRule(createFastRule(rule) as unknown as LintRule);
	}

	return createBaseLintRule(rule);
}

export { getRuleUrl } from './get-rule-url';
