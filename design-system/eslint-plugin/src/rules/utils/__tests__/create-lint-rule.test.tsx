import type { Rule } from 'eslint';
import type { Identifier } from 'estree';

import { createLintRule } from '../create-lint-rule';
import { getRuleUrl } from '../get-rule-url';

type FastRuleModule = Rule.RuleModule & {
	createOnce?: (context: Rule.RuleContext) => Record<string, (node: Rule.Node) => void> & {
		before: () => boolean;
	};
};

const makeIdentifier = (name: string): Identifier & Rule.NodeParentExtension =>
	({ type: 'Identifier', name }) as unknown as Identifier & Rule.NodeParentExtension;

describe('createLintRule', () => {
	it('adds docs.url and preserves create for standard lint rules', () => {
		const create = jest.fn(() => ({}));
		const rule = createLintRule({
			meta: {
				name: 'standard-test-rule',
				type: 'problem',
				docs: {
					description: 'Standard test rule.',
					recommended: false,
					severity: 'error',
				},
			},
			create,
		}) as FastRuleModule;

		expect(rule.meta?.docs?.url).toBe(getRuleUrl('standard-test-rule'));
		expect(rule.create).toBe(create);
		expect(rule.createOnce).toBeUndefined();
	});

	it('adds docs.url and produces both create and createOnce hooks for fast lint rules', () => {
		const seen: Array<{ tag: string; nodeName: string }> = [];
		const rule = createLintRule({
			meta: {
				name: 'fast-test-rule',
				type: 'problem',
				docs: {
					description: 'Fast test rule.',
					recommended: false,
					severity: 'error',
				},
			},
			file: (context) => {
				const filename = context.filename;
				if (!filename.endsWith('.tsx')) {
					return false;
				}
				return { tag: filename };
			},
			visit: {
				Identifier: (node, state) => {
					seen.push({ tag: state.tag, nodeName: node.name });
				},
			},
		}) as FastRuleModule;

		expect(rule.meta?.docs?.url).toBe(getRuleUrl('fast-test-rule'));
		expect(typeof rule.create).toBe('function');
		expect(typeof rule.createOnce).toBe('function');

		// ESLint create() path: bails out with empty listener object when file() returns false
		const skippedListeners = rule.create({ filename: 'ignored.js' } as Rule.RuleContext);
		expect(Object.keys(skippedListeners)).toEqual([]);

		// ESLint create() path: dispatches visitor with per-file state when file() returns state
		const activeListeners = rule.create({ filename: 'component.tsx' } as Rule.RuleContext);
		activeListeners.Identifier?.(makeIdentifier('first'));
		expect(seen).toEqual([{ tag: 'component.tsx', nodeName: 'first' }]);

		// Oxlint createOnce() path: before() gates per file and refreshes state across files
		let currentFilename = 'skipped.js';
		const sharedContext = {
			get filename() {
				return currentFilename;
			},
		} as unknown as Rule.RuleContext;

		const onceListeners = rule.createOnce!(sharedContext);
		expect(onceListeners.before()).toBe(false);

		currentFilename = 'a.tsx';
		expect(onceListeners.before()).toBe(true);
		onceListeners.Identifier?.(makeIdentifier('alpha'));

		currentFilename = 'b.tsx';
		expect(onceListeners.before()).toBe(true);
		onceListeners.Identifier?.(makeIdentifier('beta'));

		expect(seen).toEqual([
			{ tag: 'component.tsx', nodeName: 'first' },
			{ tag: 'a.tsx', nodeName: 'alpha' },
			{ tag: 'b.tsx', nodeName: 'beta' },
		]);
	});
});
