import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

const elementTypePattern = /^(?:HTML|SVG)\w*Element$/u;
const prosemirrorModulePattern =
	/^(?:@atlaskit\/editor-prosemirror\/|prosemirror-)(?:state|view)$/u;
const jsxFilePattern = /\.[jt]sx$/u;
const componentNamePattern = /^[A-Z]/u;
const jsxHandlerPattern = /^on[A-Z]/u;
const captureSuffixPattern = /Capture$/u;
const elementLikeTypePattern = /Element$/u;

// Keep this catalog in sync with https://gist.github.com/paulirish/5d52fb081b3570c81e3a.
const elementReads = new Set([
	'offsetLeft',
	'offsetTop',
	'offsetWidth',
	'offsetHeight',
	'offsetParent',
	'clientLeft',
	'clientTop',
	'clientWidth',
	'clientHeight',
	'scrollWidth',
	'scrollHeight',
	'scrollLeft',
	'scrollTop',
	'computedRole',
	'computedName',
	'innerText',
	'instanceRoot',
]);
const elementCalls = new Set([
	'getClientRects',
	'getBoundingClientRect',
	'scrollBy',
	'scrollTo',
	'scrollIntoView',
	'scrollIntoViewIfNeeded',
	'select',
	'computeCTM',
	'getBBox',
	'getCharNumAtPosition',
	'getComputedTextLength',
	'getEndPositionOfChar',
	'getExtentOfChar',
	'getNumberOfChars',
	'getRotationOfChar',
	'getStartPositionOfChar',
	'getSubStringLength',
	'selectSubString',
]);
const windowReads = new Set(['scrollX', 'scrollY', 'innerHeight', 'innerWidth']);
const viewportReads = new Set(['height', 'width', 'offsetTop', 'offsetLeft']);
const mouseReads = new Set(['layerX', 'layerY', 'offsetX', 'offsetY']);
const viewCalls = new Set(['coordsAtPos', 'posAtCoords', 'endOfTextblock']);
const hotEffectHooks = new Set(['useLayoutEffect', 'useInsertionEffect']);
// `useMemo` runs its callback during render, but a function it returns is not an effect cleanup.
const hotReactHooks = new Set([...hotEffectHooks, 'useMemo']);
// TS wrappers around a value expression. Every other `TS*` parent is a type position.
const tsValueWrappers = new Set([
	'TSAsExpression',
	'TSNonNullExpression',
	'TSSatisfiesExpression',
	'TSTypeAssertion',
	'TSInstantiationExpression',
]);
// Text-like input types fire `onChange` on every edit. Checkbox, radio, file, color and range
// inputs fire on a discrete click or selection.
const textInputTypes = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number']);
const classComponents = new Set(['Component', 'PureComponent']);
const componentWrappers = new Set(['memo', 'forwardRef']);
const nodeViewMethods = new Set([
	'update',
	'stopEvent',
	'ignoreMutation',
	'selectNode',
	'setSelection',
]);
const hotProps = new Set([
	'decorations',
	'handleKeyDown',
	'handleKeyPress',
	'handleTextInput',
	'handleClick',
	'handleClickOn',
	'handleDoubleClick',
	'handleDoubleClickOn',
	'handleTripleClick',
	'handleTripleClickOn',
	'handlePaste',
	'handleDrop',
	'handleScrollToSelection',
	'transformPasted',
]);
const hotEvents = new Set([
	'mouseover',
	'mouseout',
	'pointerover',
	'pointerout',
	'drag',
	'dragenter',
	'dragleave',
	'keydown',
	'keypress',
	'keyup',
	'beforeinput',
	'input',
	'compositionstart',
	'compositionupdate',
	'compositionend',
	'mousemove',
	'pointermove',
	'touchmove',
	'dragover',
	'scroll',
	'wheel',
	'resize',
	'selectionchange',
]);
const syncIterators = new Set([
	'forEach',
	'map',
	'filter',
	'some',
	'every',
	'find',
	'findIndex',
	'flatMap',
	'reduce',
]);
// These run in the rendering step after layout, so reads in their callbacks are already settled.
const settledObservers = new Set(['ResizeObserver', 'IntersectionObserver']);
const observers = new Set(['MutationObserver', 'PerformanceObserver']);

// `react-dom` APIs that mount or synchronously flush a React tree.
const reactMountApis = new Set(['render', 'hydrate', 'createRoot', 'hydrateRoot', 'flushSync']);

/**
 * Hot paths
 *
 * `no-forced-layout-in-hot-path` (error) reports a forced layout read inside code that runs on
 * every keystroke, pointer move, scroll, transaction or render. A read is hot when it is
 * directly inside one of these:
 *
 * ProseMirror
 * - Plugin `view()` -> `update`, which runs on every view update.
 * - Plugin `appendTransaction` and `filterTransaction`, which run on every transaction.
 * - Plugin `state.apply`.
 * - Plugin `props`: `decorations`, the key and text handlers (`handleKeyDown`, `handleKeyPress`,
 *   `handleTextInput`), the pointer handlers (`handleClick`, `handleClickOn`, `handleDoubleClick`,
 *   `handleDoubleClickOn`, `handleTripleClick`, `handleTripleClickOn`), `handlePaste`,
 *   `handleDrop`, `handleScrollToSelection` and `transformPasted`.
 * - Plugin `props.handleDOMEvents` handlers for a hot event (see `hotEvents`).
 * - Plugin `props.nodeViews`: the `update`, `stopEvent`, `ignoreMutation`, `selectNode` and
 *   `setSelection` methods of the object a node view factory returns.
 * - The same methods on a class that `implements NodeView`.
 * - The factory passed to `Decoration.widget(pos, factory)`, which runs whenever the decoration is
 *   created. It is also checked for synchronous React mounts (`reactMount`): `ReactDOM.render`,
 *   `hydrate`, `createRoot`, `hydrateRoot` and `flushSync` from `react-dom`. Mounts in deferred
 *   callbacks inside the factory are not reported.
 *
 * React
 * - A component body or class `render`, which runs on every render.
 * - `useLayoutEffect`, `useInsertionEffect` and their cleanup functions, which run before paint.
 * - `useMemo` callbacks, which run during render. A function they return is not hot.
 * - JSX `ref={...}` callbacks.
 * - JSX handlers for a hot event (see `hotEvents`), and `onChange` on text-like inputs.
 *   An input with spread props is not treated as text-like, because its type is unknown.
 *
 * DOM
 * - `addEventListener` callbacks for a hot event: key, composition, input, `mousemove`, `mouseover`,
 *   `mouseout`, `pointermove`, `pointerover`, `pointerout`, `touchmove`, `drag`, `dragenter`,
 *   `dragleave`, `dragover`, `scroll`, `wheel`, `resize` and `selectionchange`.
 *
 * Callbacks of synchronous array iterators (`map`, `forEach`, `filter` and so on) count as part
 * of the function that contains them.
 *
 * Not reported:
 * - `useEffect` and other deferred callbacks (timers, animation frames, promises).
 * - `ResizeObserver` and `IntersectionObserver` callbacks. They run after layout, so the read is
 *   already settled. `MutationObserver` and `PerformanceObserver` callbacks are not settled.
 * - A ProseMirror transaction's `scrollIntoView()`. It only sets a flag on the transaction.
 * - Reads that can be skipped by an early exit before a hot callback reaches them.
 *
 * The rule does not follow function calls or nested functions. A helper that a hot callback calls,
 * or a function defined inside it, is not hot unless it is itself passed to one of the
 * registrations above.
 */

type Node = TSESTree.Node;
type Fn =
	| TSESTree.ArrowFunctionExpression
	| TSESTree.FunctionExpression
	| TSESTree.FunctionDeclaration;
type Receiver =
	| 'element'
	| 'form'
	| 'range'
	| 'window'
	| 'viewport'
	| 'document'
	| 'mouse'
	| 'view'
	| 'other';
type MessageId = 'forcedLayout' | 'reactMount';

function isFunction(node: Node | null | undefined): node is Fn {
	return (
		node?.type === 'ArrowFunctionExpression' ||
		node?.type === 'FunctionExpression' ||
		node?.type === 'FunctionDeclaration'
	);
}

// Check explicit control flow only. Do not assume arbitrary calls can exit the callback.
function canExitCallback(statement: TSESTree.Statement): boolean {
	switch (statement.type) {
		case 'ReturnStatement':
		case 'ThrowStatement':
			return true;
		case 'BlockStatement':
			return statement.body.some(canExitCallback);
		case 'IfStatement':
			if (statement.test.type === 'Literal') {
				const branch = statement.test.value ? statement.consequent : statement.alternate;
				return branch !== null && canExitCallback(branch);
			}
			return (
				canExitCallback(statement.consequent) ||
				(statement.alternate !== null && canExitCallback(statement.alternate))
			);
		case 'SwitchStatement':
			return statement.cases.some((item) => item.consequent.some(canExitCallback));
		case 'TryStatement':
			return (
				canExitCallback(statement.block) ||
				(statement.handler !== null && canExitCallback(statement.handler.body)) ||
				(statement.finalizer !== null && canExitCallback(statement.finalizer))
			);
		case 'LabeledStatement':
			return canExitCallback(statement.body);
		case 'ForStatement':
		case 'ForInStatement':
		case 'ForOfStatement':
		case 'WhileStatement':
		case 'DoWhileStatement':
			return canExitCallback(statement.body);
		default:
			return false;
	}
}

function hasOptionalAccess(node: Node): boolean {
	if (node.type === 'MemberExpression') {
		return node.optional || hasOptionalAccess(node.object);
	}
	if (node.type === 'CallExpression') {
		return node.optional || hasOptionalAccess(node.callee);
	}
	return false;
}

function canSkipChild(parent: Node, child: Node): boolean {
	switch (parent.type) {
		case 'IfStatement':
		case 'ConditionalExpression':
			return (
				child !== parent.test &&
				(parent.test.type !== 'Literal' ||
					child !== (parent.test.value ? parent.consequent : parent.alternate))
			);
		case 'LogicalExpression':
			if (child !== parent.right) {
				return false;
			}
			if (parent.left.type !== 'Literal') {
				return true;
			}
			if (parent.operator === '??') {
				return parent.left.value !== null;
			}
			return parent.operator === '&&' ? !parent.left.value : Boolean(parent.left.value);
		case 'AssignmentExpression':
			return child === parent.right && ['&&=', '||=', '??='].includes(parent.operator);
		case 'AssignmentPattern':
			return child === parent.right;
		case 'MemberExpression':
			return child === parent.property && hasOptionalAccess(parent);
		case 'CallExpression':
			return child !== parent.callee && hasOptionalAccess(parent);
		case 'ForStatement':
			return child === parent.body || child === parent.update;
		case 'ForInStatement':
		case 'ForOfStatement':
			return child !== parent.right;
		case 'WhileStatement':
			return child === parent.body;
		case 'SwitchCase':
			return child !== parent.test;
		case 'CatchClause':
			return child === parent.body;
		case 'BlockStatement': {
			for (const statement of parent.body) {
				if (statement === child) {
					break;
				}
				if (canExitCallback(statement)) {
					return true;
				}
			}
			return false;
		}
		default:
			return false;
	}
}

// A ProseMirror transaction (`tr`, `state.tr`, `insertTr`, `tr.replaceSelection(...)`), whose
// `scrollIntoView()` records a scroll request instead of reading the DOM.
const transactionName = /^(tr|\w+Tr|\w*Transaction)$/u;
function isTransaction(node: Node | undefined): boolean {
	let current = node;
	while (current) {
		if (current.type === 'CallExpression') {
			current = current.callee;
		} else if (current.type === 'MemberExpression') {
			if (key(current.property, current.computed) === 'tr') {
				return true;
			}
			current = current.object;
		} else {
			return current.type === 'Identifier' && transactionName.test(current.name);
		}
	}
	return false;
}

function key(node: Node | undefined, computed = false): string | undefined {
	if (node?.type === 'Literal' && typeof node.value === 'string') {
		return node.value;
	}
	if (!computed && node?.type === 'Identifier') {
		return node.name;
	}
}

function receiverType(node: Node | undefined): Receiver | undefined {
	if (node?.type === 'TSUnionType') {
		const types = node.types.filter(
			(type) => type.type !== 'TSNullKeyword' && type.type !== 'TSUndefinedKeyword',
		);
		return types.length === 1 ? receiverType(types[0]) : undefined;
	}
	if (node?.type !== 'TSTypeReference') {
		return;
	}
	const name =
		node.typeName.type === 'TSQualifiedName' ? key(node.typeName.right) : key(node.typeName);
	if (name === 'EditorView') {
		return 'view';
	}
	if (name === 'Window') {
		return 'window';
	}
	if (name === 'Document' || name === 'HTMLDocument') {
		return 'document';
	}
	if (name === 'VisualViewport') {
		return 'viewport';
	}
	if (name === 'Range') {
		return 'range';
	}
	if (
		name === 'MouseEvent' ||
		name === 'PointerEvent' ||
		name === 'DragEvent' ||
		name === 'WheelEvent'
	) {
		return 'mouse';
	}
	if (name === 'HTMLInputElement' || name === 'HTMLTextAreaElement') {
		return 'form';
	}
	if (name === 'Element' || (name && elementTypePattern.test(name))) {
		return 'element';
	}
}

function createRule(): TSESLint.RuleModule<MessageId> {
	return {
		meta: {
			type: 'suggestion',
			schema: [],
			messages: {
				forcedLayout:
					'{{api}} can synchronously recalculate style or layout. Prefer CSS or measurements supplied by an observer, or reuse a cached measurement.',
				reactMount:
					'{{api}} mounts or flushes React synchronously while a widget decoration is created. Return the DOM element from the factory and render React into it later, outside the factory.',
			},
		},
		defaultOptions: [],
		create(context) {
			const source = context.sourceCode ?? context.getSourceCode();
			const callbacks = new WeakMap<Fn, 'hot' | 'observer' | 'settled' | 'ordinary'>();
			const matches: { access: Node; api: string; node: Node }[] = [];
			const widgetFactories = new WeakSet<Fn>();
			const mounts: { api: string; node: Node }[] = [];
			const reportedGlobals = new WeakSet<Node>();

			function definition(node: TSESTree.Identifier) {
				let scope: TSESLint.Scope.Scope | null = source.getScope(node);
				while (scope) {
					const variable = scope.set.get(node.name);
					if (variable) {
						return variable.defs[0];
					}
					scope = scope.upper;
				}
			}

			// A declared data field can share a name with a layout API without being a DOM read.
			function isDeclaredPrimitiveField(object: Node, name: string): boolean {
				if (object.type !== 'Identifier') {
					return false;
				}
				const binding = definition(object)?.name;
				let type =
					binding?.type === 'Identifier' ? binding.typeAnnotation?.typeAnnotation : undefined;
				let interfaceMembers: TSESTree.TypeElement[] | undefined;
				if (type?.type === 'TSTypeReference' && type.typeName.type === 'Identifier') {
					const typeDefinition = definition(type.typeName);
					// An imported type's members cannot be read here. Treat it as plain data (such as a props
					// type) unless its name says it is an element.
					if (typeDefinition?.type === 'ImportBinding') {
						return !elementLikeTypePattern.test(type.typeName.name);
					}
					const declaration = typeDefinition?.node;
					if (declaration?.type === 'TSTypeAliasDeclaration') {
						type = declaration.typeAnnotation;
					} else if (declaration?.type === 'TSInterfaceDeclaration') {
						interfaceMembers = declaration.body.body;
					}
				}
				const members = interfaceMembers ?? (type?.type === 'TSTypeLiteral' ? type.members : []);
				return members.some((member) => {
					if (member.type !== 'TSPropertySignature' || key(member.key, member.computed) !== name) {
						return false;
					}
					const fieldType = member.typeAnnotation?.typeAnnotation.type;
					return (
						fieldType === 'TSNumberKeyword' ||
						fieldType === 'TSStringKeyword' ||
						fieldType === 'TSBooleanKeyword'
					);
				});
			}

			function imported(
				node: Node | undefined,
				from: (module: string) => boolean,
			): string | undefined {
				if (node?.type === 'Identifier') {
					const def = definition(node);
					if (
						def?.type === 'ImportBinding' &&
						def.parent.type === 'ImportDeclaration' &&
						from(def.parent.source.value)
					) {
						return def.node.type === 'ImportSpecifier' ? key(def.node.imported) : 'default';
					}
				}
				if (node?.type === 'MemberExpression' && imported(node.object, from) === 'default') {
					return key(node.property, node.computed);
				}
			}

			const fromReact = (module: string) => module === 'react';
			const fromReactDom = (module: string) =>
				module === 'react-dom' || module === 'react-dom/client';
			const fromPM = (module: string) => prosemirrorModulePattern.test(module);
			const fromSafePlugin = (module: string) => module === '@atlaskit/editor-common/safe-plugin';

			function receiver(node: Node | null | undefined, depth = 0): Receiver | undefined {
				if (!node || depth > 5) {
					return;
				}
				const resolve = (next: Node | null | undefined) => receiver(next, depth + 1);
				switch (node.type) {
					case 'Identifier': {
						const def = definition(node);
						if (!def) {
							if (['window', 'self', 'globalThis'].includes(node.name)) {
								return 'window';
							}
							if (node.name === 'document') {
								return 'document';
							}
							if (node.name === 'visualViewport') {
								return 'viewport';
							}
						}
						if (def?.name.type === 'Identifier') {
							const typed = receiverType(def.name.typeAnnotation?.typeAnnotation);
							if (typed) {
								return typed;
							}
						}
						if (def?.type === 'Variable' && def.node.id.type === 'Identifier') {
							return resolve(def.node.init);
						}
						break;
					}
					case 'TSAsExpression':
					case 'TSTypeAssertion':
						return receiverType(node.typeAnnotation) ?? resolve(node.expression);
					case 'TSNonNullExpression':
					case 'ChainExpression':
						return resolve(node.expression);
					case 'MemberExpression': {
						const prop = key(node.property, node.computed);
						const owner = resolve(node.object);
						if (owner === 'window' && prop === 'visualViewport') {
							return 'viewport';
						}
						if (owner === 'window' && prop === 'document') {
							return 'document';
						}
						if (
							owner === 'document' &&
							['documentElement', 'body', 'activeElement', 'scrollingElement'].includes(prop ?? '')
						) {
							return 'element';
						}
						if (owner === 'view' && prop === 'dom') {
							return 'element';
						}
						if (prop === 'current' && node.object.type === 'Identifier') {
							const def = definition(node.object);
							const init = def?.type === 'Variable' ? def.node.init : null;
							if (
								init?.type === 'CallExpression' &&
								imported(init.callee, fromReact) === 'useRef'
							) {
								return receiverType(init.typeArguments?.params[0]);
							}
						}
						break;
					}
					case 'NewExpression':
						if (imported(node.callee, fromPM) === 'EditorView') {
							return 'view';
						}
						if (
							node.callee.type === 'Identifier' &&
							node.callee.name === 'Range' &&
							!definition(node.callee)
						) {
							return 'range';
						}
						break;
					case 'CallExpression':
						if (node.callee.type === 'MemberExpression') {
							const method = key(node.callee.property, node.callee.computed);
							const owner = resolve(node.callee.object);
							if (owner === 'document' && method === 'createRange') {
								return 'range';
							}
							if (owner === 'document' && method === 'createElement') {
								const tag = key(node.arguments[0], true);
								return tag === 'input' || tag === 'textarea' ? 'form' : 'element';
							}
							if (
								(owner === 'document' || owner === 'element') &&
								['querySelector', 'getElementById', 'createElementNS', 'elementFromPoint'].includes(
									method ?? '',
								)
							) {
								return receiverType(node.typeArguments?.params[0]) ?? 'element';
							}
						}
						break;
					case 'ObjectExpression':
					case 'ArrayExpression':
					case 'Literal':
						return 'other';
				}
			}

			function register(
				node: Node | null | undefined,
				kind: 'hot' | 'observer' | 'settled' | 'ordinary',
				widgetFactory = false,
			) {
				if (node?.type === 'Identifier') {
					const def = definition(node);
					node =
						def?.type === 'Variable'
							? def.node.init
							: def?.type === 'FunctionName'
								? def.node
								: undefined;
				}
				// `useCallback(fn, deps)` runs `fn` as the handler.
				if (node?.type === 'CallExpression' && imported(node.callee, fromReact) === 'useCallback') {
					node = node.arguments[0];
				}
				if (isFunction(node)) {
					if (widgetFactory) {
						widgetFactories.add(node);
					}
					const current = callbacks.get(node);
					// A shared function called on both paths is still hot, and any non-settled
					// registration wins over a settled one regardless of source order.
					if (current === 'hot') {
						return;
					}
					if (
						kind === 'settled' ? !current : kind !== 'ordinary' || !current || current === 'settled'
					) {
						callbacks.set(node, kind);
					}
				}
			}

			// A `textarea`, or an `input` whose static `type` is missing or text-like.
			function isTextEditElement(element: TSESTree.JSXOpeningElement): boolean {
				if (element.name.type !== 'JSXIdentifier') {
					return false;
				}
				if (element.name.name === 'textarea') {
					return true;
				}
				if (element.name.name !== 'input') {
					return false;
				}
				const type = element.attributes.find(
					(attribute) => attribute.type === 'JSXAttribute' && attribute.name.name === 'type',
				);
				if (type?.type !== 'JSXAttribute' || !type.value) {
					return (
						!type &&
						!element.attributes.some((attribute) => attribute.type === 'JSXSpreadAttribute')
					);
				}
				const value =
					type.value.type === 'JSXExpressionContainer' ? type.value.expression : type.value;
				// A dynamic type is unknown, so keep it an ordinary handler.
				return (
					value.type === 'Literal' &&
					typeof value.value === 'string' &&
					textInputTypes.has(value.value)
				);
			}

			// A plugin `view` factory returns an object whose `update` runs on every view update.
			function pluginViewUpdate(
				factory: Node | undefined,
				methods: Set<string> = new Set(['update']),
			) {
				if (!isFunction(factory)) {
					return;
				}
				const returned =
					factory.body.type === 'BlockStatement'
						? factory.body.body.find((statement) => statement.type === 'ReturnStatement')?.argument
						: factory.body;
				if (returned?.type !== 'ObjectExpression') {
					return;
				}
				for (const property of returned.properties) {
					if (
						property.type === 'Property' &&
						methods.has(key(property.key, property.computed) ?? '')
					) {
						register(property.value, 'hot');
					}
				}
			}

			function pluginHandlers(object: Node | undefined, section = '') {
				if (object?.type !== 'ObjectExpression') {
					return;
				}
				for (const property of object.properties) {
					if (property.type !== 'Property') {
						continue;
					}
					const name = key(property.key, property.computed) ?? '';
					if (!section && name === 'view') {
						pluginViewUpdate(property.value);
					} else if (
						(!section && ['appendTransaction', 'filterTransaction'].includes(name)) ||
						(section === 'state' && name === 'apply') ||
						(section === 'props' && hotProps.has(name)) ||
						(section === 'handleDOMEvents' && hotEvents.has(name))
					) {
						register(property.value, 'hot');
					} else if (section === 'nodeViews') {
						pluginViewUpdate(property.value, nodeViewMethods);
					} else if (
						(!section && ['state', 'props'].includes(name)) ||
						(section === 'props' && ['handleDOMEvents', 'nodeViews'].includes(name))
					) {
						pluginHandlers(property.value, name);
					}
				}
			}

			// Only the observer callback itself is settled. Deferred callbacks inside it (timers,
			// animation frames, promises) run later, when layout can be dirty again.
			function isInSettledCallback(node: Node): boolean {
				for (let parent = node.parent; parent; parent = parent.parent) {
					if (!isFunction(parent)) {
						continue;
					}
					const kind = callbacks.get(parent);
					if (kind) {
						return kind === 'settled';
					}
					const owner = parent.parent;
					const isSyncIterator =
						owner?.type === 'CallExpression' &&
						owner.arguments[0] === parent &&
						owner.callee.type === 'MemberExpression' &&
						syncIterators.has(key(owner.callee.property, owner.callee.computed) ?? '');
					if (!isSyncIterator) {
						return false;
					}
				}
				return false;
			}

			// Only the factory body (and synchronous iterators in it) runs while the decoration is
			// created. Deferred callbacks inside it run later, so they are not reported.
			function isInWidgetFactory(node: Node): boolean {
				for (let parent = node.parent; parent; parent = parent.parent) {
					if (!isFunction(parent)) {
						continue;
					}
					if (widgetFactories.has(parent)) {
						return true;
					}
					const owner = parent.parent;
					const isSyncIterator =
						owner?.type === 'CallExpression' &&
						owner.arguments[0] === parent &&
						owner.callee.type === 'MemberExpression' &&
						syncIterators.has(key(owner.callee.property, owner.callee.computed) ?? '');
					if (!isSyncIterator) {
						return false;
					}
				}
				return false;
			}

			function isUnconditionalHotPath(node: Node): boolean {
				if (hasOptionalAccess(node)) {
					return false;
				}
				let child = node;
				for (let parent = node.parent; parent; parent = parent.parent) {
					if (!isFunction(parent)) {
						if (canSkipChild(parent, child)) {
							return false;
						}
						child = parent;
						continue;
					}
					const kind = callbacks.get(parent);
					if (kind) {
						return kind === 'hot';
					}
					const owner = parent.parent;
					// A synchronous array iterator runs in the enclosing callback.
					if (
						owner?.type === 'CallExpression' &&
						owner.arguments[0] === parent &&
						owner.callee.type === 'MemberExpression' &&
						syncIterators.has(key(owner.callee.property, owner.callee.computed) ?? '')
					) {
						child = parent;
						continue;
					}
					const effect =
						owner?.type === 'ReturnStatement'
							? owner.parent?.parent
							: owner?.type === 'ArrowFunctionExpression' && owner.body === parent
								? owner // Concise effect body: `useLayoutEffect(() => () => ...)`.
								: undefined;
					const effectCall = effect?.parent;
					if (
						isFunction(effect) &&
						callbacks.get(effect) === 'hot' &&
						effectCall?.type === 'CallExpression' &&
						effectCall.arguments[0] === effect &&
						hotEffectHooks.has(imported(effectCall.callee, fromReact) ?? '')
					) {
						// React effect cleanup, unless an earlier exit in the effect body can skip it.
						let cleanupChild: Node = parent;
						for (
							let ancestor: Node | undefined = parent.parent;
							ancestor && ancestor !== effect;
							ancestor = ancestor.parent
						) {
							if (canSkipChild(ancestor, cleanupChild)) {
								return false;
							}
							cleanupChild = ancestor;
						}
						return true;
					}
					if (owner?.type === 'MethodDefinition' && key(owner.key, owner.computed) === 'render') {
						const klass = owner.parent.parent;
						if (
							(klass.type === 'ClassDeclaration' || klass.type === 'ClassExpression') &&
							classComponents.has(imported(klass.superClass ?? undefined, fromReact) ?? '')
						) {
							return true;
						}
					}
					if (
						owner?.type === 'MethodDefinition' &&
						nodeViewMethods.has(key(owner.key, owner.computed) ?? '')
					) {
						const klass = owner.parent.parent;
						if (klass.type === 'ClassDeclaration' || klass.type === 'ClassExpression') {
							if (
								klass.implements?.some((item) => imported(item.expression, fromPM) === 'NodeView')
							) {
								return true;
							}
						}
					}
					const name =
						parent.type === 'FunctionDeclaration' || parent.type === 'FunctionExpression'
							? parent.id?.name
							: undefined;
					// Unwrap `memo(...)` / `forwardRef(...)` so a wrapped component keeps its binding name.
					let bound: Node | undefined = owner;
					let wrapped: Node = parent;
					while (
						bound?.type === 'CallExpression' &&
						bound.arguments[0] === wrapped &&
						componentWrappers.has(imported(bound.callee, fromReact) ?? '')
					) {
						wrapped = bound;
						bound = bound.parent;
					}
					const binding = bound?.type === 'VariableDeclarator' ? key(bound.id) : undefined;
					return (
						jsxFilePattern.test(context.filename ?? context.getFilename()) &&
						componentNamePattern.test(name ?? binding ?? '')
					);
				}
				return false;
			}

			return {
				NewExpression(node: TSESTree.NewExpression) {
					const { callee } = node;
					if (
						imported(callee, fromPM) === 'Plugin' ||
						imported(callee, fromSafePlugin) === 'SafePlugin'
					) {
						pluginHandlers(node.arguments[0]);
					}
					const observer =
						callee.type === 'Identifier' && !definition(callee)
							? callee.name
							: callee.type === 'MemberExpression' && receiver(callee.object) === 'window'
								? key(callee.property, callee.computed)
								: undefined;
					if (observer && settledObservers.has(observer)) {
						register(node.arguments[0], 'settled');
					} else if (observer && observers.has(observer)) {
						register(node.arguments[0], 'observer');
					}
				},
				CallExpression(node: TSESTree.CallExpression) {
					const { callee } = node;
					const hook = imported(callee, fromReact);
					if (hook && hotReactHooks.has(hook)) {
						register(node.arguments[0], 'hot');
					} else if (hook === 'useEffect') {
						register(node.arguments[0], 'ordinary');
					}
					const mount = imported(callee, fromReactDom);
					if (mount && reactMountApis.has(mount)) {
						mounts.push({ api: mount, node: callee });
					}
					if (
						callee.type === 'Identifier' &&
						callee.name === 'getComputedStyle' &&
						!definition(callee)
					) {
						matches.push({ access: node, node: callee, api: callee.name });
					}
					if (callee.type === 'MemberExpression') {
						const method = key(callee.property, callee.computed);
						if (method === 'widget' && imported(callee.object, fromPM) === 'Decoration') {
							register(node.arguments[1], 'hot', true);
						}
						if (method === 'addEventListener') {
							const event = key(node.arguments[0], true);
							register(node.arguments[1], event && hotEvents.has(event) ? 'hot' : 'ordinary');
						}
					}
				},
				JSXAttribute(node: TSESTree.JSXAttribute) {
					if (node.name.type !== 'JSXIdentifier' || node.value?.type !== 'JSXExpressionContainer') {
						return;
					}
					const name = node.name.name;
					if (name === 'ref' || jsxHandlerPattern.test(name)) {
						register(
							node.value.expression,
							name === 'ref' ||
								hotEvents.has(name.slice(2).replace(captureSuffixPattern, '').toLowerCase()) ||
								// React fires `onChange` on every edit of a text input or textarea.
								(name === 'onChange' && isTextEditElement(node.parent))
								? 'hot'
								: 'ordinary',
						);
					}
				},
				// An unshadowed bare global such as `innerWidth` is the same read as `window.innerWidth`.
				Identifier(node: TSESTree.Identifier) {
					if (!windowReads.has(node.name) || definition(node)) {
						return;
					}
					const parent = node.parent;
					// A shorthand `{ innerWidth }` reads the global through its value. Handle it before the
					// key check, which also covers parsers that share one node for key and value.
					if (parent.type === 'Property' && parent.shorthand && parent.value === node) {
						if (!reportedGlobals.has(node)) {
							reportedGlobals.add(node);
							matches.push({ access: node, node, api: node.name });
						}
						return;
					}
					if (
						(parent.type === 'MemberExpression' && parent.property === node && !parent.computed) ||
						((parent.type === 'Property' ||
							parent.type === 'PropertyDefinition' ||
							parent.type === 'MethodDefinition') &&
							parent.key === node &&
							!parent.computed) ||
						(parent.type === 'AssignmentExpression' && parent.left === node) ||
						(parent.type.startsWith('TS') && !tsValueWrappers.has(parent.type)) ||
						parent.type.startsWith('Import') ||
						parent.type.startsWith('Export')
					) {
						return;
					}
					matches.push({ access: node, node, api: node.name });
				},
				MemberExpression(node: TSESTree.MemberExpression) {
					const api = key(node.property, node.computed);
					if (!api) {
						return;
					}
					const parent = node.parent;
					const call = parent.type === 'CallExpression' && parent.callee === node;
					if (
						call
							? !elementCalls.has(api) &&
								!viewCalls.has(api) &&
								!['getComputedStyle', 'elementFromPoint', 'elementsFromPoint'].includes(api)
							: !elementReads.has(api) &&
								!windowReads.has(api) &&
								!viewportReads.has(api) &&
								!mouseReads.has(api) &&
								api !== 'scrollingElement'
					) {
						return;
					}
					if (
						!call &&
						parent.type === 'AssignmentExpression' &&
						parent.left === node &&
						parent.operator === '=' &&
						api !== 'scrollTop' &&
						api !== 'scrollLeft'
					) {
						return;
					}
					// `this.state.x` and `this.props.x` are React data, not DOM reads.
					if (
						node.object.type === 'MemberExpression' &&
						node.object.object.type === 'ThisExpression' &&
						['state', 'props'].includes(key(node.object.property, node.object.computed) ?? '')
					) {
						return;
					}
					// `Transaction.scrollIntoView()` takes no arguments, and a typed DOM element named `tr`
					// (a table row) keeps its element receiver, so only an untyped, no-argument call is exempt.
					if (
						api === 'scrollIntoView' &&
						parent.type === 'CallExpression' &&
						parent.arguments.length === 0 &&
						isTransaction(node.object) &&
						receiver(node.object) === undefined
					) {
						return;
					}
					const owner = receiver(node.object);
					if (!call && owner === undefined && isDeclaredPrimitiveField(node.object, api)) {
						return;
					}
					let match = false;
					if (call) {
						if (api === 'select') {
							match = owner === 'form';
						} else if (viewCalls.has(api)) {
							match = owner === 'view';
						} else if (api === 'getComputedStyle') {
							match = owner === 'window';
						} else if (api === 'elementFromPoint' || api === 'elementsFromPoint') {
							match = owner === 'document';
						} else if (elementCalls.has(api)) {
							match =
								owner === 'element' ||
								owner === 'form' ||
								owner === undefined ||
								(owner === 'window' && ['scrollBy', 'scrollTo'].includes(api)) ||
								(owner === 'range' && ['getClientRects', 'getBoundingClientRect'].includes(api));
						}
					} else {
						match =
							(owner === 'window' && windowReads.has(api)) ||
							(owner === 'document' && api === 'scrollingElement') ||
							(owner === 'viewport' && viewportReads.has(api)) ||
							(owner === 'mouse' && mouseReads.has(api)) ||
							((owner === 'element' || owner === 'form' || owner === undefined) &&
								elementReads.has(api));
					}
					if (match) {
						matches.push({ access: call ? parent : node, node: node.property, api });
					}
				},
				'Program:exit'() {
					for (const { api, node } of mounts) {
						if (isInWidgetFactory(node)) {
							context.report({ node, messageId: 'reactMount', data: { api } });
						}
					}
					for (const { access, node, api } of matches) {
						if (!isInSettledCallback(access) && isUnconditionalHotPath(access)) {
							context.report({ node, messageId: 'forcedLayout', data: { api } });
						}
					}
				},
			};
		},
	};
}

export const hotPathRule: TSESLint.RuleModule<MessageId> = createRule();
