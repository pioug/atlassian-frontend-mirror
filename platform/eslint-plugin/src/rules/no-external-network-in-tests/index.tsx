import { relative } from 'path';

import type { Rule, Scope } from 'eslint';
import type {
	AssignmentExpression,
	CallExpression,
	Expression,
	Node,
	NewExpression,
	SpreadElement,
} from 'estree';

/**
 * Unit and integration test files. Browser and end-to-end suites (Playwright, e2e, VR) drive
 * deployed environments by design, and fixtures are recorded input rather than code that runs.
 *
 * A plain `*-test.*` name only marks a test outside `build`, `scripts`, `bin` and `devtools` folders,
 * which hold tooling such as CI scripts and test runners (`remote-int-test.mjs`, `run-test.ts`) that
 * must call real services. `*.node-test.*` and `*.browser-test.*` files are tests everywhere. Tests named
 * `*.test.*` or kept under `__tests__/` count everywhere.
 */
// `.node-test.` and `.browser-test.` style names are tests wherever they live.
const TEST_FILE = /(\.test\.|\.spec\.|\.(node|browser)-test\.|\/__tests__\/|\/test\.[cm]?[jt]sx?$)/;
const DASH_TEST_FILE = /-test\.[cm]?[jt]sx?$/;
const TOOLING_PATHS = /\/(build|scripts|bin|devtools)\//;
const EXCLUDED_TEST_PATHS = /\/(playwright|__playwright__|e2e|vr-tests|__fixtures__)\//;

const AXIOS_MODULE = 'axios';

/** Jest and Vitest calls that give a spy an implementation, so it stops calling through. */
const MOCK_IMPLEMENTATIONS = new Set([
	'mockImplementation',
	'mockResolvedValue',
	'mockRejectedValue',
	'mockReturnValue',
]);

/** What a network call goes through, so a mock of that API in the file covers it. */
type Channel = 'fetch' | 'fetch-module' | 'axios' | 'http' | 'websocket' | 'eventsource';

/**
 * Modules that export their own `fetch`. A call through their import is a real request unless that
 * module is mocked, and mocking them does not replace the global `fetch`.
 */
const FETCH_MODULES = new Set(['node-fetch', 'cross-fetch', 'isomorphic-fetch', 'undici']);
/** Exports of those modules that are the fetch function, including the CJS/ESM interop `default`. */
const FETCH_EXPORTS = new Set(['fetch', 'default']);

/** Modules that, once imported, required or `jest.mock`ed, intercept these channels. */
const MOCKING_MODULES: Record<string, Channel[]> = {
	'fetch-mock': ['fetch'],
	'jest-fetch-mock': ['fetch'],
	'axios-mock-adapter': ['axios'],
	axios: ['axios'],
	msw: ['fetch', 'fetch-module', 'axios', 'http'],
	'msw/node': ['fetch', 'fetch-module', 'axios', 'http'],
	'msw/browser': ['fetch', 'axios'],
	nock: ['fetch-module', 'axios', 'http'],
	http: ['http'],
	https: ['http'],
	'node:http': ['http'],
	'node:https': ['http'],
	'jest-websocket-mock': ['websocket'],
	'mock-socket': ['websocket'],
};

/** Modules whose export is a real `WebSocket` or `EventSource` client, and which one it is. */
const URL_CONSTRUCTOR_MODULES: Record<string, Channel> = {
	ws: 'websocket',
	'isomorphic-ws': 'websocket',
	eventsource: 'eventsource',
};

/** Modules that intercept requests just by being imported or required. */
const INTERCEPTING_IMPORTS = new Set([
	'fetch-mock',
	'axios-mock-adapter',
	'msw',
	'msw/node',
	'msw/browser',
	'nock',
	'jest-websocket-mock',
	'mock-socket',
]);

/** Globals that tests replace or spy on to mock a channel. */
const MOCKABLE_GLOBALS: Record<string, Channel> = {
	fetch: 'fetch',
	WebSocket: 'websocket',
	EventSource: 'eventsource',
};

const LOCAL_HOSTNAMES = new Set(['localhost', '[::1]', '::1', '[::]', '0.0.0.0']);

const own = <T,>(record: Record<string, T>, key: string): T | undefined =>
	Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;

const NODE_HTTP_MODULES = new Set(['http', 'https', 'node:http', 'node:https']);
const NODE_HTTP_METHODS = new Set(['get', 'request']);
const AXIOS_METHODS = new Set([
	'get',
	'post',
	'put',
	'patch',
	'delete',
	'head',
	'options',
	'request',
	'postForm',
	'putForm',
	'patchForm',
]);
const FETCH_GLOBALS = new Set(['window', 'globalThis', 'global', 'self']);
const URL_CONSTRUCTORS = new Set(['WebSocket', 'EventSource']);

const isTestFile = (filename: string, cwd: string): boolean => {
	// Folder checks only look below the working directory, so a checkout such as
	// `/opt/atlassian/pipelines/agent/build/` does not mark every file as tooling.
	const path = `/${relative(cwd, filename)}`.replace(/\\/g, '/');
	if (EXCLUDED_TEST_PATHS.test(path)) {
		return false;
	}
	return TEST_FILE.test(path) || (DASH_TEST_FILE.test(path) && !TOOLING_PATHS.test(path));
};

/**
 * The text of a string literal, or the static start of a template literal, and whether that text is
 * the whole URL. `null` when `node` is not a literal.
 */
const literalText = (node: Node): { text: string; complete: boolean } | null => {
	if (node.type === 'Literal' && typeof node.value === 'string') {
		return { text: node.value, complete: true };
	}
	if (node.type === 'TemplateLiteral') {
		const text = node.quasis[0]?.value.cooked;
		return typeof text === 'string' ? { text, complete: node.expressions.length === 0 } : null;
	}
	return null;
};

/**
 * The host of an absolute http(s)/ws(s) URL literal when it is not local. Returns `null` for
 * relative URLs, local hosts, and template literals whose host is interpolated, such as
 * `https://api.${env}.example.com`, because the real host is unknown.
 */
const externalHost = ({ text, complete }: { text: string; complete: boolean }): string | null => {
	const match = /^(?:https?|wss?):\/\/([^/?#]*)/i.exec(text);
	if (!match) {
		return null;
	}
	// In a template, the first placeholder must come after the authority. If the static text ends
	// before a `/`, `?` or `#`, the placeholder is part of the host or port.
	if (!complete && match[0].length === text.length) {
		return null;
	}
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	const authority = match[1].replace(/^[^@]*@/, '');
	const hostname = authority.startsWith('[')
		? authority.slice(0, authority.indexOf(']') + 1)
		: authority.split(':')[0];
	if (!hostname) {
		return null;
	}
	const lower = hostname.toLowerCase();
	if (LOCAL_HOSTNAMES.has(lower) || /^127\./.test(lower) || lower.endsWith('.localhost')) {
		return null;
	}
	return lower;
};

/** Resolves an identifier to the literal it was initialised with, one `const` level deep. */
const resolveConstLiteral = (scope: Scope.Scope | undefined, node: Node): Node => {
	if (!scope || node.type !== 'Identifier') {
		return node;
	}
	for (let current: Scope.Scope | null = scope; current; current = current.upper) {
		const variable = current.set.get(node.name);
		if (variable) {
			const definition = variable.defs[0];
			if (
				variable.defs.length === 1 &&
				definition?.type === 'Variable' &&
				definition.parent?.type === 'VariableDeclaration' &&
				definition.parent.kind === 'const' &&
				definition.node.init
			) {
				return definition.node.init;
			}
			return node;
		}
	}
	return node;
};

const memberName = (node: Node): string | null => {
	if (node.type !== 'MemberExpression' || node.computed) {
		return null;
	}
	return node.property.type === 'Identifier' ? node.property.name : null;
};

/** Strips TypeScript wrappers such as `(window as any)` and `window!`. */
const unwrap = (node: Node): Node => {
	let current = node as Node & { expression?: Node };
	while (
		['TSAsExpression', 'TSNonNullExpression', 'TSTypeAssertion', 'TSSatisfiesExpression'].includes(
			current.type as string,
		) &&
		current.expression
	) {
		current = current.expression as Node & { expression?: Node };
	}
	return current;
};

/** The module of `require('x')`, or `null` when `node` is not a literal require call. */
const requireSource = (node: Node | null | undefined): string | null => {
	if (
		node?.type === 'CallExpression' &&
		node.callee.type === 'Identifier' &&
		node.callee.name === 'require' &&
		node.arguments[0]?.type === 'Literal' &&
		typeof node.arguments[0].value === 'string'
	) {
		return node.arguments[0].value;
	}
	return null;
};

/** The module of `require('x')` or `require('x').member`, or `null` for anything else. */
const requireOrMemberSource = (node: Node | null | undefined): string | null => {
	if (node?.type === 'MemberExpression' && !node.computed) {
		return requireSource(node.object as Node);
	}
	return requireSource(node);
};

const stringArgument = (node: CallExpression, index: number): string | null => {
	const argument = node.arguments[index];
	return argument?.type === 'Literal' && typeof argument.value === 'string' ? argument.value : null;
};

const EXTERNAL_URL_SCHEME_RE = /(?:https?|wss?):\/\//i;
// Covers every JS/TS string or template escape that can produce `://`:
// `\/`, `\:`, `\x3a`/`\x2f`, `\u003a`/`\u002f`, `\u{0*3a}`/`\u{0*2f}`, `\0?72`/`\0?57`,
// and `\<LineTerminatorSequence>` line continuations.
const ESCAPED_SCHEME_SEPARATOR_RE =
	/(?::|\\x3a|\\u003a|\\u\{0*3a\}|\\0?72)(?:\\(?:\r\n?|\n|\u2028|\u2029))*(?:\\?\/|\\x2f|\\u002f|\\u\{0*2f\}|\\0?57)(?:\\(?:\r\n?|\n|\u2028|\u2029))*(?:\\?\/|\\x2f|\\u002f|\\u\{0*2f\}|\\0?57)/i;

const mayContainExternalUrlLiteral = (text: string): boolean => {
	if (text.includes('://') && EXTERNAL_URL_SCHEME_RE.test(text)) {
		return true;
	}
	return text.includes('\\') && ESCAPED_SCHEME_SEPARATOR_RE.test(text);
};

const shouldRunOnFile = (context: Rule.RuleContext): boolean => {
	const filename = context.filename ?? context.getFilename();
	const cwd = context.cwd ?? context.getCwd?.() ?? process.cwd();
	if (!isTestFile(filename, cwd)) {
		return false;
	}
	const sourceText = context.sourceCode?.text ?? context.getSourceCode?.()?.text;
	if (typeof sourceText === 'string' && !mayContainExternalUrlLiteral(sourceText)) {
		return false;
	}
	return true;
};

type OxlintRuleListener = Rule.RuleListener & {
	before?: () => boolean;
	after?: () => void;
};

type OxlintRuleModule = Rule.RuleModule & {
	createOnce: (context: Rule.RuleContext) => OxlintRuleListener;
};

const createFileListeners = (context: Rule.RuleContext): Rule.RuleListener => {
	// Local names bound to Node's `http`/`https` modules (`import https from 'https'`,
	// `import * as http from 'node:http'`, `const https = require('https')`), and to their
	// `get`/`request` functions when imported by name. msw also exports `http`, but it is not
	// bound here, so msw handlers such as `http.get(url, resolver)` are never reported.
	const nodeHttpModules = new Set<string>();
	const nodeHttpFunctions = new Set<string>();
	// Local names bound to the `axios` module, so a local mock that happens to be called `axios`
	// is not reported.
	const axiosNames = new Set<string>();
	// Local names bound to a fetch implementation, mapped to their module, such as `fetch` to
	// `node-fetch` for `import fetch from 'node-fetch'` or `const { fetch } = require('undici')`.
	const fetchModuleNames = new Map<string, string>();
	// Client modules that `jest.mock` replaces: fetch implementations, `ws` and `eventsource`.
	// Mocking one does not cover another, nor the global client.
	const mockedModules = new Set<string>();
	// Methods replaced with `jest.spyOn`, as `object.method`. Spying on `axios.get` does not cover
	// `axios.post`.
	const spiedMethods = new Set<string>();

	const getScope = (node: Node): Scope.Scope | undefined => {
		try {
			return context.sourceCode?.getScope?.(node);
		} catch {
			return undefined;
		}
	};

	// Calls are reported at the end of the file, and only for channels nothing in the file mocks,
	// because a mock set up in `beforeAll` or at the bottom of the file still intercepts them.
	const mocked = new Set<Channel>();
	type Call = { channel: Channel; module?: string; spyKey?: string };
	const calls: CallExpression[] = [];
	const assignments: AssignmentExpression[] = [];
	// Names that receive a mock implementation, such as `spy` in `spy.mockResolvedValue()`.
	const implementedSpies = new Set<string>();
	const pending: { node: Node; host: string; call: Call }[] = [];
	const markMocked = (channels: readonly Channel[] | undefined) => {
		for (const channel of channels ?? []) {
			mocked.add(channel);
		}
	};
	const markGlobal = (name: string) => {
		const channel = own(MOCKABLE_GLOBALS, name);
		if (channel) {
			mocked.add(channel);
		}
	};

	const report = (
		node: CallExpression | NewExpression,
		argument: Expression | SpreadElement,
		call: Call,
	) => {
		if (argument.type === 'SpreadElement') {
			return;
		}
		const resolved = resolveConstLiteral(getScope(node), argument);
		const literal = literalText(resolved);
		const host = literal === null ? null : externalHost(literal);
		if (host) {
			pending.push({ node: argument, host, call });
		}
	};

	// True when `name` resolves to a binding the file declares, such as a `fetch` destructured from
	// a mock. Implicit globals have no definitions, so only the global `fetch` is reported.
	const isLocalBinding = (node: Node, name: string): boolean => {
		for (let scope = getScope(node); scope; scope = scope.upper ?? undefined) {
			const variable = scope.set.get(name);
			if (variable) {
				return variable.defs.length > 0;
			}
		}
		return false;
	};

	/**
	 * How `name` is bound where `node` uses it: the module it is imported or required from, `local`
	 * for any other declaration, or `null` for an implicit global.
	 */
	const bindingSource = (node: Node, name: string): string | null => {
		for (let scope = getScope(node); scope; scope = scope.upper ?? undefined) {
			const variable = scope.set.get(name);
			if (!variable) {
				continue;
			}
			const definition = variable.defs[0];
			if (!definition) {
				return null;
			}
			if (definition.type === 'ImportBinding') {
				const source = (definition.parent as { source?: { value?: unknown } }).source?.value;
				return typeof source === 'string' ? source : 'local';
			}
			if (definition.type === 'Variable') {
				// `require('ws')` and `require('ws').WebSocket` both bind the module's export.
				const init = (definition.node as { init?: Node | null }).init;
				return requireOrMemberSource(init) ?? 'local';
			}
			return 'local';
		}
		return null;
	};

	/** Records what `require('x')`, `require('x').member` or `axios.create()` binds `name` to. */
	const recordBinding = (name: string, init: Node) => {
		const directSource = requireSource(init);
		if (directSource) {
			if (INTERCEPTING_IMPORTS.has(directSource)) {
				markMocked(own(MOCKING_MODULES, directSource));
			}
			if (NODE_HTTP_MODULES.has(directSource)) {
				nodeHttpModules.add(name);
			} else if (directSource === AXIOS_MODULE) {
				axiosNames.add(name);
			} else if (FETCH_MODULES.has(directSource)) {
				fetchModuleNames.set(name, directSource);
			}
			return;
		}
		if (init.type !== 'MemberExpression') {
			if (
				init.type === 'CallExpression' &&
				init.callee.type === 'MemberExpression' &&
				init.callee.object.type === 'Identifier' &&
				axiosNames.has(init.callee.object.name) &&
				memberName(init.callee) === 'create'
			) {
				// `const client = axios.create()`
				axiosNames.add(name);
			}
			return;
		}
		const member = memberName(init);
		const memberSource = requireSource(init.object as Node);
		if (!member || !memberSource) {
			return;
		}
		if (FETCH_MODULES.has(memberSource) && FETCH_EXPORTS.has(member)) {
			fetchModuleNames.set(name, memberSource);
		} else if (NODE_HTTP_MODULES.has(memberSource) && NODE_HTTP_METHODS.has(member)) {
			nodeHttpFunctions.add(name);
		} else if (memberSource === AXIOS_MODULE && member === 'default') {
			axiosNames.add(name);
		}
	};

	/**
	 * Whether `name` at `node` is the client binding the rule tracked, not a parameter or local
	 * variable that shadows it, such as `const fetch = jest.fn()` inside a test.
	 */
	const isTrackedBinding = (node: Node, name: string): boolean => {
		for (let scope = getScope(node); scope; scope = scope.upper ?? undefined) {
			const variable = scope.set.get(name);
			if (!variable) {
				continue;
			}
			const definition = variable.defs[0];
			if (!definition || definition.type === 'ImportBinding') {
				return true;
			}
			if (definition.type !== 'Variable') {
				return false;
			}
			const init = (definition.node as { init?: Node | null }).init;
			if (!init) {
				return false;
			}
			const created = unwrap(init);
			return (
				requireOrMemberSource(created) !== null ||
				(created.type === 'CallExpression' && memberName(created.callee as Node) === 'create')
			);
		}
		return true;
	};

	const networkCall = (callee: Node): Call | null => {
		// `require('node-fetch')(url)`
		const inlineSource = requireSource(callee);
		if (inlineSource && FETCH_MODULES.has(inlineSource)) {
			return { channel: 'fetch-module', module: inlineSource };
		}
		if (callee.type === 'MemberExpression') {
			// `require('undici').fetch(url)`, `require('https').get(url)`
			const member = memberName(callee);
			const objectSource = requireSource(callee.object as Node);
			if (member && objectSource && FETCH_MODULES.has(objectSource) && FETCH_EXPORTS.has(member)) {
				return { channel: 'fetch-module', module: objectSource };
			}
			if (
				member &&
				objectSource &&
				NODE_HTTP_MODULES.has(objectSource) &&
				NODE_HTTP_METHODS.has(member)
			) {
				return { channel: 'http' };
			}
			// `nodeFetch.default(url)`, `undici.fetch(url)` on a module binding
			const objectModule =
				callee.object.type === 'Identifier' ? fetchModuleNames.get(callee.object.name) : undefined;
			if (member && objectModule && FETCH_EXPORTS.has(member)) {
				return { channel: 'fetch-module', module: objectModule };
			}
		}
		if (callee.type === 'Identifier') {
			if (!isTrackedBinding(callee, callee.name)) {
				return null;
			}
			const module = fetchModuleNames.get(callee.name);
			if (module) {
				return { channel: 'fetch-module', module };
			}
			if (callee.name === 'fetch') {
				return isLocalBinding(callee, 'fetch') ? null : { channel: 'fetch' };
			}
			if (axiosNames.has(callee.name)) {
				return { channel: 'axios' };
			}
			return nodeHttpFunctions.has(callee.name) ? { channel: 'http' } : null;
		}
		const method = memberName(callee);
		if (method === null || callee.type !== 'MemberExpression') {
			return null;
		}
		// `(window as any).fetch(url)`, `(axios as AxiosStatic).get(url)`
		const object = unwrap(callee.object as Node);
		if (
			object.type !== 'Identifier' ||
			(!FETCH_GLOBALS.has(object.name) && !isTrackedBinding(object, object.name))
		) {
			return null;
		}
		const spyKey = `${object.name}.${method}`;
		if (method === 'fetch') {
			return FETCH_GLOBALS.has(object.name) ? { channel: 'fetch', spyKey } : null;
		}
		if (axiosNames.has(object.name)) {
			return AXIOS_METHODS.has(method) ? { channel: 'axios', spyKey } : null;
		}
		return nodeHttpModules.has(object.name) && NODE_HTTP_METHODS.has(method)
			? { channel: 'http', spyKey }
			: null;
	};

	/**
	 * Whether a `spyOn` call gets an implementation: chained (`jest.spyOn(...).mockResolvedValue()`)
	 * or through the variable it is stored in (`spy.mockImplementation()`).
	 */
	const spyHasImplementation = (node: CallExpression): boolean => {
		// Walk past casts such as `(jest.spyOn(global, 'fetch') as jest.Mock)`.
		let child: Node = node;
		let parent = (node as Node & { parent?: Node }).parent;
		while (
			parent &&
			[
				'TSAsExpression',
				'TSNonNullExpression',
				'TSTypeAssertion',
				'TSSatisfiesExpression',
			].includes(parent.type as string)
		) {
			child = parent;
			parent = (parent as Node & { parent?: Node }).parent;
		}
		if (
			parent?.type === 'MemberExpression' &&
			parent.object === child &&
			MOCK_IMPLEMENTATIONS.has(memberName(parent) ?? '')
		) {
			return true;
		}
		let variable: string | undefined;
		if (parent?.type === 'VariableDeclarator' && parent.id.type === 'Identifier') {
			variable = parent.id.name;
		} else if (parent?.type === 'AssignmentExpression' && parent.left.type === 'Identifier') {
			variable = parent.left.name;
		}
		return variable !== undefined && implementedSpies.has(variable);
	};

	/** `global.fetch = jest.fn()`, `(window as any).fetch = mockFetch`, but not a polyfill. */
	const recordAssignment = (node: AssignmentExpression) => {
		const left = unwrap(node.left as Node);
		if (left.type !== 'MemberExpression') {
			return;
		}
		const name = memberName(left);
		const object = unwrap(left.object as Node);
		if (
			name &&
			own(MOCKABLE_GLOBALS, name) &&
			object.type === 'Identifier' &&
			FETCH_GLOBALS.has(object.name) &&
			!isRealClient(node.right as Node)
		) {
			markGlobal(name);
		}
	};

	/** Whether `value` is a real client, such as `require('node-fetch')` or `fetch` from `undici`. */
	const isRealClient = (value: Node | undefined): boolean => {
		if (!value) {
			return false;
		}
		const node = unwrap(value);
		const isClientModule = (source: string | null) =>
			source !== null &&
			!mockedModules.has(source) &&
			(FETCH_MODULES.has(source) || own(URL_CONSTRUCTOR_MODULES, source) !== undefined);
		if (isClientModule(requireOrMemberSource(node))) {
			return true;
		}
		if (node.type === 'Identifier') {
			return fetchModuleNames.has(node.name) || isClientModule(bindingSource(node, node.name));
		}
		return false;
	};

	/** `jest.mock('axios')`, `jest.spyOn(global, 'fetch')`, `enableMocks()` and friends. */
	const recordMockCall = (node: CallExpression) => {
		const required = requireSource(node);
		if (required && INTERCEPTING_IMPORTS.has(required)) {
			markMocked(own(MOCKING_MODULES, required));
			return;
		}
		const callee = node.callee;
		const enablesFetchMock = (name: string | null) =>
			name === 'enableFetchMocks' || name === 'enableMocks';
		if (callee.type === 'Identifier' && enablesFetchMock(callee.name)) {
			mocked.add('fetch');
			return;
		}
		if (callee.type === 'MemberExpression' && enablesFetchMock(memberName(callee))) {
			// `fetchMock.enableMocks()` or `require('jest-fetch-mock').enableMocks()`, not
			// `apiClient.enableMocks()`.
			const receiver = unwrap(callee.object as Node);
			const source =
				receiver.type === 'Identifier'
					? receiver.name === 'fetchMock'
						? 'jest-fetch-mock'
						: bindingSource(receiver, receiver.name)
					: requireSource(receiver);
			if (source === 'jest-fetch-mock') {
				mocked.add('fetch');
			}
			return;
		}
		const method = memberName(callee);
		if (callee.type !== 'MemberExpression' || callee.object.type !== 'Identifier') {
			return;
		}
		const owner = callee.object.name;
		if ((owner === 'jest' || owner === 'vi') && (method === 'mock' || method === 'doMock')) {
			const source = stringArgument(node, 0);
			if (source && (FETCH_MODULES.has(source) || own(URL_CONSTRUCTOR_MODULES, source))) {
				mockedModules.add(source);
			} else if (source && !INTERCEPTING_IMPORTS.has(source)) {
				markMocked(own(MOCKING_MODULES, source));
			}
		} else if (owner === 'vi' && method === 'stubGlobal') {
			const name = stringArgument(node, 0);
			if (name && own(MOCKABLE_GLOBALS, name) && !isRealClient(node.arguments[1] as Node)) {
				markGlobal(name);
			}
		} else if (
			(owner === 'jest' || owner === 'vi') &&
			(method === 'spyOn' || method === 'replaceProperty')
		) {
			// A bare `jest.spyOn` calls through to the real client.
			if (method === 'spyOn' && !spyHasImplementation(node)) {
				return;
			}
			// `jest.spyOn(axios as any, 'get')` passes a cast, so unwrap it like the call it mocks.
			const target = node.arguments[0] ? unwrap(node.arguments[0] as Node) : undefined;
			const name = stringArgument(node, 1);
			if (
				target?.type === 'Identifier' &&
				name &&
				(axiosNames.has(target.name) || nodeHttpModules.has(target.name))
			) {
				spiedMethods.add(`${target.name}.${name}`);
			} else if (
				name &&
				own(MOCKABLE_GLOBALS, name) &&
				target?.type === 'Identifier' &&
				FETCH_GLOBALS.has(target.name) &&
				!(method === 'replaceProperty' && isRealClient(node.arguments[2] as Node))
			) {
				// `jest.spyOn(global, 'fetch')`, not `jest.spyOn(apiClient, 'fetch')`
				markGlobal(name);
			}
		} else if (owner === 'Object' && method === 'defineProperty') {
			// `Object.defineProperty(window, 'fetch', { value: jest.fn() })`
			const target = node.arguments[0] ? unwrap(node.arguments[0] as Node) : undefined;
			const name = stringArgument(node, 1);
			const descriptor = node.arguments[2];
			const value =
				descriptor?.type === 'ObjectExpression'
					? descriptor.properties.find(
							(property) =>
								property.type === 'Property' &&
								property.key.type === 'Identifier' &&
								property.key.name === 'value',
						)
					: undefined;
			if (
				name &&
				own(MOCKABLE_GLOBALS, name) &&
				target?.type === 'Identifier' &&
				FETCH_GLOBALS.has(target.name) &&
				!(value?.type === 'Property' && isRealClient(value.value as Node))
			) {
				markGlobal(name);
			}
		}
	};

	return {
		ImportDeclaration(node) {
			// `import type { RequestHandler } from 'msw'` is erased and intercepts nothing.
			const isTypeOnly = (n: { importKind?: string }) => n.importKind === 'type';
			if (
				isTypeOnly(node as { importKind?: string }) ||
				(node.specifiers.length > 0 &&
					node.specifiers.every((specifier) => isTypeOnly(specifier as { importKind?: string })))
			) {
				return;
			}
			if (typeof node.source.value === 'string' && INTERCEPTING_IMPORTS.has(node.source.value)) {
				markMocked(own(MOCKING_MODULES, node.source.value));
			}
			if (typeof node.source.value === 'string' && FETCH_MODULES.has(node.source.value)) {
				for (const specifier of node.specifiers) {
					const imported =
						specifier.type === 'ImportSpecifier' && specifier.imported.type === 'Identifier'
							? specifier.imported.name
							: null;
					if (specifier.type !== 'ImportSpecifier' || (imported && FETCH_EXPORTS.has(imported))) {
						fetchModuleNames.set(specifier.local.name, node.source.value);
					}
				}
				return;
			}
			if (node.source.value === AXIOS_MODULE) {
				for (const specifier of node.specifiers) {
					if (specifier.type !== 'ImportSpecifier') {
						axiosNames.add(specifier.local.name);
					}
				}
				return;
			}
			if (typeof node.source.value !== 'string' || !NODE_HTTP_MODULES.has(node.source.value)) {
				return;
			}
			for (const specifier of node.specifiers) {
				if (specifier.type === 'ImportSpecifier') {
					const imported =
						specifier.imported.type === 'Identifier' ? specifier.imported.name : null;
					if (imported && NODE_HTTP_METHODS.has(imported)) {
						nodeHttpFunctions.add(specifier.local.name);
					}
				} else {
					nodeHttpModules.add(specifier.local.name);
				}
			}
		},
		VariableDeclarator(node) {
			const init = node.init;
			if (!init) {
				return;
			}
			if (node.id.type === 'Identifier') {
				recordBinding(node.id.name, init);
				return;
			}
			// `const { fetch } = require('undici')`, `const { get } = require('https')`
			const source = requireSource(init);
			if (!source || node.id.type !== 'ObjectPattern') {
				return;
			}
			if (INTERCEPTING_IMPORTS.has(source)) {
				markMocked(own(MOCKING_MODULES, source));
			}
			for (const property of node.id.properties) {
				if (property.type !== 'Property' || property.key.type !== 'Identifier') {
					continue;
				}
				const value =
					property.value.type === 'AssignmentPattern' ? property.value.left : property.value;
				if (value.type !== 'Identifier') {
					continue;
				}
				if (FETCH_MODULES.has(source) && FETCH_EXPORTS.has(property.key.name)) {
					fetchModuleNames.set(value.name, source);
				} else if (NODE_HTTP_MODULES.has(source) && NODE_HTTP_METHODS.has(property.key.name)) {
					nodeHttpFunctions.add(value.name);
				}
			}
		},
		// Calls are resolved at the end of the file, once every import, require and
		// `axios.create()` binding is known, so a helper defined above its client is still checked.
		CallExpression(node) {
			calls.push(node);
		},
		NewExpression(node) {
			const [argument] = node.arguments;
			if (!argument) {
				return;
			}
			const callee = node.callee;
			let channel: Channel | undefined;
			let module: string | undefined;
			if (callee.type === 'Identifier') {
				// Decided by where the class comes from, not its name: a global `WebSocket` or
				// `EventSource`, or any name bound from `ws` or `eventsource` (`const WS = require('ws')`,
				// `import { WebSocket as Socket } from 'ws'`). A class or mock the file declares is not
				// a real client.
				const source = bindingSource(callee, callee.name);
				if (source === null) {
					channel = URL_CONSTRUCTORS.has(callee.name)
						? callee.name === 'WebSocket'
							? 'websocket'
							: 'eventsource'
						: undefined;
				} else if (own(URL_CONSTRUCTOR_MODULES, source)) {
					channel = own(URL_CONSTRUCTOR_MODULES, source);
					module = source;
				}
			} else if (callee.type === 'MemberExpression') {
				const member = memberName(callee);
				// `new (window as any).WebSocket(url)`
				const object = unwrap(callee.object as Node);
				if (member && URL_CONSTRUCTORS.has(member)) {
					const memberChannel: Channel = member === 'WebSocket' ? 'websocket' : 'eventsource';
					if (object.type === 'Identifier' && FETCH_GLOBALS.has(object.name)) {
						// `new window.WebSocket(url)`, `new globalThis.EventSource(url)`
						channel = memberChannel;
					} else {
						// `new ws.WebSocket(url)`, `new (require('ws').WebSocket)(url)`
						const source =
							object.type === 'Identifier'
								? bindingSource(callee, object.name)
								: requireSource(object);
						if (source && own(URL_CONSTRUCTOR_MODULES, source)) {
							channel = memberChannel;
							module = source;
						}
					}
				}
			}
			if (channel) {
				report(node, argument, { channel, module });
			}
		},
		// `global.fetch = jest.fn()`, `(window as any).fetch = mockFetch`, `globalThis.WebSocket = ...`
		AssignmentExpression(node) {
			assignments.push(node);
		},
		'Program:exit'() {
			for (const node of calls) {
				const callee = node.callee;
				if (
					callee.type === 'MemberExpression' &&
					callee.object.type === 'Identifier' &&
					(callee.object.name === 'jest' || callee.object.name === 'vi') &&
					['mock', 'doMock'].includes(memberName(callee) ?? '')
				) {
					const source = stringArgument(node, 0);
					if (source && (FETCH_MODULES.has(source) || own(URL_CONSTRUCTOR_MODULES, source))) {
						mockedModules.add(source);
					}
				}
				if (
					callee.type === 'MemberExpression' &&
					callee.object.type === 'Identifier' &&
					MOCK_IMPLEMENTATIONS.has(memberName(callee) ?? '')
				) {
					implementedSpies.add(callee.object.name);
				}
			}
			for (const node of assignments) {
				recordAssignment(node);
			}
			for (const node of calls) {
				recordMockCall(node);
			}
			for (const node of calls) {
				const [argument] = node.arguments;
				const call = argument ? networkCall(node.callee) : null;
				if (argument && call) {
					report(node, argument, call);
				}
			}
			for (const { node, host, call } of pending) {
				// A client from `ws`, `eventsource` or a fetch package is only mocked by mocking that
				// module. msw and nock patch Node's http stack, which `undici` does not use.
				const isMocked =
					call.module !== undefined
						? mockedModules.has(call.module) ||
							(call.channel === 'fetch-module' &&
								call.module !== 'undici' &&
								mocked.has('fetch-module'))
						: mocked.has(call.channel) ||
							(call.spyKey !== undefined && spiedMethods.has(call.spyKey));
				if (!isMocked) {
					context.report({ node, messageId: 'externalRequest', data: { host } });
				}
			}
		},
	};
};

const rule: OxlintRuleModule = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Disallow real requests to external hosts in unit and integration tests. A call is reported only when nothing in the file mocks that API. Prefer relative or local URLs in new tests.',
			recommended: false,
		},
		schema: [],
		messages: {
			externalRequest:
				'This test sends a real request to "{{host}}" because nothing in the file mocks it. Real requests make tests slow, flaky and dependent on that host. Mock the call (for example jest.spyOn(global, "fetch").mockResolvedValue(...), fetch-mock or msw) or use a relative or http://localhost URL.',
		},
	},

	create(context) {
		return shouldRunOnFile(context) ? createFileListeners(context) : {};
	},

	createOnce(context) {
		let inner: Rule.RuleListener | undefined;
		return {
			before() {
				inner = undefined;
				if (!shouldRunOnFile(context)) {
					return false;
				}
				inner = createFileListeners(context);
				return true;
			},
			after() {
				inner = undefined;
			},
			ImportDeclaration(node) {
				inner?.ImportDeclaration?.(node);
			},
			VariableDeclarator(node) {
				inner?.VariableDeclarator?.(node);
			},
			CallExpression(node) {
				inner?.CallExpression?.(node);
			},
			NewExpression(node) {
				inner?.NewExpression?.(node);
			},
			AssignmentExpression(node) {
				inner?.AssignmentExpression?.(node);
			},
			'Program:exit'(node) {
				inner?.['Program:exit']?.(node);
				inner = undefined;
			},
		};
	},
};

export default rule;
