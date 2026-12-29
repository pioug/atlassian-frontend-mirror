import type { Rule, Scope } from 'eslint';
import type { CallExpression, Identifier, MemberExpression, Node } from 'estree';

const childProcessMethods = new Set([
	'exec',
	'execFile',
	'execFileSync',
	'execSync',
	'fork',
	'spawn',
	'spawnSync',
]);
const execaMethods = new Set([
	'default',
	'execa',
	'execaSync',
	'execaCommand',
	'execaCommandSync',
	'execaNode',
	'command',
	'commandSync',
	'node',
	'sync',
	'$',
]);

type Binding = { source: string; method?: string; actual?: boolean };

function key(node: Node, computed: boolean): string | undefined {
	if (!computed && node.type === 'Identifier') {
		return node.name;
	}
	return node.type === 'Literal' && typeof node.value === 'string' ? node.value : undefined;
}

function member(node: MemberExpression): string | undefined {
	return key(node.property, node.computed);
}

function isTestApi(node: Node): node is MemberExpression {
	return (
		node.type === 'MemberExpression' &&
		node.object.type === 'Identifier' &&
		(node.object.name === 'jest' || node.object.name === 'vi')
	);
}

function definition(context: Rule.RuleContext, id: Identifier): Scope.Definition | undefined {
	for (
		let scope: Scope.Scope | null = context.sourceCode.getScope(id);
		scope;
		scope = scope.upper
	) {
		const variable = scope.set.get(id.name);
		if (variable) {
			return variable.defs[0];
		}
	}
	return undefined;
}

function select(binding: Binding | undefined, method: string | undefined): Binding | undefined {
	if (binding && method && (!binding.method || binding.method === 'default')) {
		return { ...binding, method };
	}
	return undefined;
}

const typeWrappers = new Set([
	'TSAsExpression',
	'TSNonNullExpression',
	'TSTypeAssertion',
	'TSSatisfiesExpression',
]);

function unwrapTypeExpression(node: Node): Node {
	let expression = node;
	while (typeWrappers.has(expression.type)) {
		expression = (expression as Node & { expression: Node }).expression;
	}
	return expression;
}

// Resolve the binding at the call site so aliases work and a shadowing local does not match.
function resolve(context: Rule.RuleContext, input: Node, depth = 0): Binding | undefined {
	if (depth > 10) {
		return undefined;
	}
	const follow = (value: Node) => resolve(context, value, depth + 1);
	const node = unwrapTypeExpression(input);
	switch (node.type) {
		case 'Identifier': {
			const def = definition(context, node);
			if (def?.type === 'ImportBinding') {
				const specifier = def.node;
				const source = String(def.parent.source.value);
				if (specifier.type === 'ImportSpecifier') {
					return { source, method: key(specifier.imported, false) };
				}
				return {
					source,
					method: specifier.type === 'ImportDefaultSpecifier' ? 'default' : undefined,
				};
			}
			if (def?.type !== 'Variable' || !def.node.init || def.parent.kind !== 'const') {
				return undefined;
			}
			const { id, init } = def.node;
			if (id.type === 'Identifier') {
				return follow(init);
			}
			if (id.type === 'ObjectPattern') {
				for (const prop of id.properties) {
					if (
						prop.type === 'Property' &&
						prop.value.type === 'Identifier' &&
						prop.value.name === node.name
					) {
						return select(follow(init), key(prop.key, prop.computed));
					}
				}
			}
			return undefined;
		}
		case 'MemberExpression':
			return select(follow(node.object), member(node));
		case 'ChainExpression':
		case 'AwaitExpression':
			return follow(node.type === 'ChainExpression' ? node.expression : node.argument);
		case 'ImportExpression':
		case 'CallExpression': {
			const arg = node.type === 'ImportExpression' ? node.source : node.arguments[0];
			if (!arg) {
				return undefined;
			}
			const source = key(arg, true);
			if (node.type === 'ImportExpression') {
				return source ? { source } : undefined;
			}
			const { callee } = node;
			if (
				source &&
				callee.type === 'Identifier' &&
				callee.name === 'require' &&
				!definition(context, callee)
			) {
				return { source };
			}
			if (source && isTestApi(callee) && member(callee) === 'requireActual') {
				return { source, actual: true };
			}
			const wrapper = follow(callee);
			if (
				wrapper?.method === 'promisify' &&
				(wrapper.source === 'util' || wrapper.source === 'node:util')
			) {
				return follow(arg);
			}
		}
	}
	return undefined;
}

function isFunction(
	node: Node | null | undefined,
): node is Extract<Node, { type: 'ArrowFunctionExpression' | 'FunctionExpression' }> {
	return node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression';
}

function isTestCallback(node: Node, parent: Node | undefined): boolean {
	if (!isFunction(node) || parent?.type !== 'CallExpression') {
		return false;
	}
	// Follow it.only(...) and test.each(...)(...) back to the test runner.
	let runner: Node = parent.callee;
	while (runner.type === 'MemberExpression' || runner.type === 'CallExpression') {
		runner = runner.type === 'CallExpression' ? runner.callee : runner.object;
	}
	return runner.type === 'Identifier' && (runner.name === 'it' || runner.name === 'test');
}

// Only propagate a spy through unconditional statements. In particular, an unbraced
// if, a short-circuit expression or a ternary can skip the mock entirely.
function spyScope(ancestors: Node[]): Node | undefined {
	for (const parent of ancestors) {
		switch (parent.type) {
			case 'BlockStatement':
			case 'Program':
			case 'ArrowFunctionExpression':
			case 'SwitchCase':
				return parent;
			case 'ExpressionStatement':
			case 'VariableDeclarator':
			case 'VariableDeclaration':
			case 'ReturnStatement':
				continue;
			case 'AssignmentExpression':
				if (parent.operator === '=') {
					continue;
				}
				return undefined;
			default:
				if (typeWrappers.has(parent.type)) {
					continue;
				}
				return undefined;
		}
	}
	return undefined;
}

function isMockFunction(
	context: Rule.RuleContext,
	input: Node | null | undefined,
	depth = 0,
): boolean {
	if (!input || depth > 10) {
		return false;
	}
	const node = unwrapTypeExpression(input);
	const follow = (value: Node | null | undefined) => isMockFunction(context, value, depth + 1);
	if (node.type === 'Identifier') {
		const def = definition(context, node);
		return (
			def?.type === 'FunctionName' ||
			(def?.type === 'Variable' &&
				def.parent.kind === 'const' &&
				def.node.id.type === 'Identifier' &&
				follow(def.node.init))
		);
	}
	if (node.type !== 'CallExpression' || node.callee.type !== 'MemberExpression') {
		return isFunction(node);
	}
	const { callee, arguments: args } = node;
	const name = member(callee);
	if (isTestApi(callee) && name === 'fn') {
		return args.length === 0 || follow(args[0]);
	}
	// A mock can delegate to the real subprocess method, even for just one call.
	if ((name === 'mockImplementation' || name === 'mockImplementationOnce') && !follow(args[0])) {
		return false;
	}
	return !!name?.startsWith('mock') && follow(callee.object);
}

function recordModuleMock(
	context: Rule.RuleContext,
	mocks: Set<string>,
	source: string,
	factoryNode?: Node,
): void {
	if (!factoryNode) {
		mocks.add(source);
		return;
	}
	const factory = unwrapTypeExpression(factoryNode);
	if (factory.type !== 'ArrowFunctionExpression' && factory.type !== 'FunctionExpression') {
		return;
	}
	const body = factory.body;
	const returned =
		body.type === 'BlockStatement'
			? body.body.find((statement) => statement.type === 'ReturnStatement')?.argument
			: body;
	const result = returned && unwrapTypeExpression(returned);
	if (result?.type === 'ObjectExpression') {
		// A later spread can restore real methods, even after an explicit mock.
		for (const property of [...result.properties].reverse()) {
			if (property.type === 'SpreadElement') {
				break;
			}
			if (isMockFunction(context, property.value)) {
				mocks.add(source + '.' + key(property.key, property.computed));
			}
		}
	} else if (isMockFunction(context, result)) {
		mocks.add(source);
	}
}

const rule: Rule.RuleModule = {
	meta: {
		type: 'problem',
		docs: { description: 'Disallow launching subprocesses in tests.', recommended: false },
		schema: [],
		messages: {
			subprocess:
				'Avoid launching a subprocess with {{api}}. Import and test the function directly. Mock process calls and use in-memory fixtures to keep unit tests fast and isolated.',
		},
	},
	create(context) {
		if (!/child_process|execa|\\[ux]/.test(context.sourceCode.text)) {
			return {};
		}

		const mocks = new Set<string>();
		const spies = new WeakMap<Node, Set<string>>();
		const setupSpies = new WeakMap<Node, Set<string>>();
		const functionsWithEarlyReturn = new WeakSet<Node>();
		const pending: { node: Node; binding: Binding }[] = [];

		function check(node: Node, callee: Node) {
			const binding = resolve(context, callee);
			if (!binding) {
				return;
			}
			const { source, method } = binding;
			if (
				!binding.actual &&
				context.sourceCode
					.getAncestors(node)
					.some((ancestor) => spies.get(ancestor)?.has(source + '.' + method))
			) {
				return;
			}
			if (
				method &&
				(source === 'child_process' || source === 'node:child_process') &&
				childProcessMethods.has(method)
			) {
				pending.push({ node, binding });
			}
			if (
				(source === 'execa' || source === 'execa-latest') &&
				(!method || execaMethods.has(method))
			) {
				pending.push({ node, binding });
			}
		}

		function recordMock(node: CallExpression) {
			const {
				callee,
				arguments: [target, factory],
			} = node;
			if (callee.type !== 'MemberExpression') {
				return;
			}
			const name = member(callee);
			if (target && isTestApi(callee) && name === 'mock') {
				const source = key(target, true);
				if (!source) {
					return;
				}
				recordModuleMock(context, mocks, source, factory);
				return;
			}
			const spy = callee.object;
			if (
				spy.type === 'CallExpression' &&
				isTestApi(spy.callee) &&
				member(spy.callee) === 'spyOn' &&
				((name === 'mockImplementation' && isMockFunction(context, target)) ||
					name === 'mockReturnValue' ||
					name === 'mockResolvedValue' ||
					name === 'mockRejectedValue')
			) {
				const [object, property] = spy.arguments;
				const binding = object && resolve(context, object);
				if (!binding || !property) {
					return;
				}
				const ancestors = context.sourceCode.getAncestors(node).reverse();
				const localScope = spyScope(ancestors);
				if (!localScope) {
					return;
				}
				const callbackIndex = ancestors.findIndex(isFunction);
				const callback = ancestors[callbackIndex];
				const hook = ancestors[callbackIndex + 1];
				const inSetup =
					isFunction(callback) &&
					!functionsWithEarlyReturn.has(callback) &&
					(localScope === callback || localScope === callback.body) &&
					hook?.type === 'CallExpression' &&
					hook.callee.type === 'Identifier' &&
					['beforeEach', 'beforeAll'].includes(hook.callee.name);
				// Only an unconditional setup spy applies to the entire suite.
				const scope = inSetup ? spyScope(ancestors.slice(callbackIndex + 2)) : localScope;
				if (scope) {
					const registry = inSetup ? setupSpies : spies;
					const methods = registry.get(scope) ?? new Set<string>();
					methods.add(binding.source + '.' + key(property, true));
					registry.set(scope, methods);
				}
			}
		}

		return {
			// An early return can let the test run without the spy. An uncaught
			// throw in setup prevents Jest from running the test body.
			'ReturnStatement:exit'(node) {
				functionsWithEarlyReturn.add(context.sourceCode.getScope(node).variableScope.block);
			},
			CallExpression(node) {
				recordMock(node);
				check(node, node.callee);
			},
			TaggedTemplateExpression(node) {
				check(node, node.tag);
			},
			'Program:exit'() {
				// Jest hoists module mocks, which can occur after the call in source order.
				for (const {
					node,
					binding: { source, method, actual },
				} of pending) {
					const api = method && method !== 'default' ? source + '.' + method : source;
					if (!actual) {
						const id = source + '.' + method;
						if (mocks.has(source) || mocks.has(id)) {
							continue;
						}
						const ancestors = context.sourceCode.getAncestors(node);
						const test = ancestors.findIndex((parent, index) =>
							isTestCallback(parent, ancestors[index - 1]),
						);
						if (
							test >= 0 &&
							ancestors.slice(0, test).some((scope) => setupSpies.get(scope)?.has(id))
						) {
							continue;
						}
					}
					context.report({ node, messageId: 'subprocess', data: { api } });
				}
			},
		};
	},
};

export default rule;
