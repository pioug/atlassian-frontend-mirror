import type { TSESTree } from '@typescript-eslint/utils';
import type { Rule } from 'eslint';

type RuleOptions = {
	allowCompoundComponents?: boolean;
	allowCompoundComponentNamespaces?: boolean;
	allowSweetStateActions?: boolean;
	allowRelayOperationBundles?: boolean;
	checkAllInlineFunctionObjects?: boolean;
	checkRelativeImportBarrels?: boolean;
	ignoredStaticProperties?: string[];
};

type Options = [RuleOptions?];

type LocalDeclKind =
	| 'function'
	| 'class'
	| 'hoc'
	| 'defineMessages'
	| 'graphql'
	| 'object'
	| 'array'
	| 'objectAssign'
	| 'iife'
	| 'other';

interface LocalDecl {
	kind: LocalDeclKind;
	node: TSESTree.Node;
	init?: TSESTree.Expression | null;
	typeAnnotation?: TSESTree.TSTypeAnnotation;
}

interface ResolvedOptions {
	allowCompoundComponents: boolean;
	allowCompoundComponentNamespaces: boolean;
	allowSweetStateActions: boolean;
	allowRelayOperationBundles: boolean;
	checkAllInlineFunctionObjects: boolean;
	checkRelativeImportBarrels: boolean;
	ignoredStaticProperties: Set<string>;
}

const DEFAULT_IGNORED_STATIC_PROPERTIES: readonly string[] = [
	'displayName',
	'defaultProps',
	'propTypes',
	'contextTypes',
	'childContextTypes',
	'getDerivedStateFromProps',
	'getDerivedStateFromError',
	'whyDidYouRender',
	'preload',
	'getAssetUrls',
	'moduleId',
	'override',
];

const HOC_OR_FACTORY_NAMES: ReadonlySet<string> = new Set([
	'memo',
	'forwardRef',
	'lazy',
	'connect',
	'injectable',
	'createStore',
	'createHook',
	'createActionsHook',
	'createStateHook',
	'createContainer',
	'createContext',
	'createSelector',
	'JSResource',
	'loadable',
	'lazyForPaint',
	'lazyAfterPaint',
	'withRouter',
	'withAnalyticsEvents',
	'withAnalyticsContext',
	'injectIntl',
]);

const SWEET_STATE_STORE_FACTORY_NAMES: ReadonlySet<string> = new Set([
	'createStore',
	'createHook',
	'createActionsHook',
	'createStateHook',
	'createContainer',
]);

const SWEET_STATE_ACTION_PARAMS: ReadonlySet<string> = new Set([
	'setState',
	'getState',
	'dispatch',
]);

const DOC_URL =
	'https://hello.atlassian.net/wiki/spaces/DevInfra/pages/6809881812/One+Export+Per+File';

const HOOK_NAME_REGEX = /^use[A-Z]/;
const UPPER_SNAKE_CASE_REGEX = /^[A-Z][A-Z0-9_]*$/;
const PASCAL_CASE_REGEX = /^[A-Z][a-zA-Z0-9]*$/;

function isHookName(name: string): boolean {
	return HOOK_NAME_REGEX.test(name);
}

function isUpperSnakeCase(name: string): boolean {
	return UPPER_SNAKE_CASE_REGEX.test(name);
}

function isPascalCase(name: string): boolean {
	return PASCAL_CASE_REGEX.test(name) && /[a-z]/.test(name);
}

function getPropertyKeyName(node: TSESTree.Node | null | undefined): string | null {
	if (!node) {
		return null;
	}

	if (node.type === 'Identifier') {
		return node.name;
	}

	if (
		node.type === 'Literal' &&
		(typeof node.value === 'string' || typeof node.value === 'number')
	) {
		return String(node.value);
	}

	return null;
}

function isObjectStaticCall(node: TSESTree.CallExpression, methodName: string): boolean {
	return (
		node.callee.type === 'MemberExpression' &&
		!node.callee.computed &&
		node.callee.object.type === 'Identifier' &&
		node.callee.object.name === 'Object' &&
		node.callee.property.type === 'Identifier' &&
		node.callee.property.name === methodName
	);
}

function unwrapExpression(
	node: TSESTree.Expression | null | undefined,
): TSESTree.Expression | null {
	let current = node ?? null;

	while (current) {
		if (
			current.type === 'TSAsExpression' ||
			current.type === 'TSTypeAssertion' ||
			current.type === 'TSSatisfiesExpression' ||
			current.type === 'TSNonNullExpression'
		) {
			current = current.expression;
			continue;
		}

		// Handle ParenthesizedExpression produced by some ESTree parsers (e.g. oxlint).
		if (
			(current as { type: string; expression?: TSESTree.Expression }).type ===
			'ParenthesizedExpression'
		) {
			const inner = (current as unknown as { expression?: TSESTree.Expression }).expression;
			if (inner) {
				current = inner;
				continue;
			}
		}

		if (
			current.type === 'CallExpression' &&
			(isObjectStaticCall(current, 'freeze') || isObjectStaticCall(current, 'seal')) &&
			current.arguments.length >= 1
		) {
			const firstArg = current.arguments[0];
			if (firstArg && firstArg.type !== 'SpreadElement') {
				current = firstArg;
				continue;
			}
		}

		break;
	}

	return current;
}

function getCalleeName(callee: TSESTree.Expression): string | null {
	const unwrapped = unwrapExpression(callee);
	if (!unwrapped) {
		return null;
	}

	if (unwrapped.type === 'Identifier') {
		return unwrapped.name;
	}

	if (
		unwrapped.type === 'MemberExpression' &&
		!unwrapped.computed &&
		unwrapped.property.type === 'Identifier'
	) {
		return unwrapped.property.name;
	}

	if (unwrapped.type === 'CallExpression') {
		return getCalleeName(unwrapped.callee);
	}

	return null;
}

function isGraphqlTaggedTemplate(node: TSESTree.Expression | null | undefined): boolean {
	const unwrapped = unwrapExpression(node);
	if (!unwrapped || unwrapped.type !== 'TaggedTemplateExpression') {
		return false;
	}

	if (unwrapped.tag.type === 'Identifier') {
		return unwrapped.tag.name === 'graphql';
	}

	if (
		unwrapped.tag.type === 'MemberExpression' &&
		!unwrapped.tag.computed &&
		unwrapped.tag.property.type === 'Identifier'
	) {
		return unwrapped.tag.property.name === 'graphql';
	}

	return false;
}

function isPrimitiveOrFlagExpression(node: TSESTree.Expression | null | undefined): boolean {
	const unwrapped = unwrapExpression(node);
	if (!unwrapped) {
		return false;
	}

	switch (unwrapped.type) {
		case 'Literal':
			return true;
		case 'TemplateLiteral':
			return unwrapped.expressions.length === 0;
		case 'UnaryExpression':
			return (
				['+', '-', '~', '!'].includes(unwrapped.operator) &&
				isPrimitiveOrFlagExpression(unwrapped.argument)
			);
		case 'CallExpression': {
			const calleeName = getCalleeName(unwrapped.callee);
			return (
				calleeName === 'fg' ||
				calleeName === 'expVal' ||
				calleeName === 'expValEquals' ||
				calleeName === 'expValEqualsNoExposure' ||
				calleeName === 'getBooleanFF' ||
				calleeName === 'defineMessage' ||
				calleeName === 'defineMessages'
			);
		}
		default:
			return false;
	}
}

function classifyExpression(node: TSESTree.Expression | null | undefined): LocalDeclKind {
	const unwrapped = unwrapExpression(node);
	if (!unwrapped) {
		return 'other';
	}

	if (unwrapped.type === 'ArrowFunctionExpression' || unwrapped.type === 'FunctionExpression') {
		return 'function';
	}

	if (unwrapped.type === 'ClassExpression') {
		return 'class';
	}

	if (unwrapped.type === 'ObjectExpression') {
		return 'object';
	}

	if (unwrapped.type === 'ArrayExpression') {
		return 'array';
	}

	if (isGraphqlTaggedTemplate(unwrapped)) {
		return 'graphql';
	}

	if (unwrapped.type === 'CallExpression') {
		if (isObjectStaticCall(unwrapped, 'assign') && unwrapped.arguments.length >= 2) {
			return 'objectAssign';
		}

		const unwrappedCallee = unwrapExpression(unwrapped.callee);
		if (
			unwrappedCallee &&
			(unwrappedCallee.type === 'ArrowFunctionExpression' ||
				unwrappedCallee.type === 'FunctionExpression')
		) {
			return 'iife';
		}

		const calleeName = getCalleeName(unwrapped.callee);
		if (calleeName === 'defineMessage' || calleeName === 'defineMessages') {
			return 'defineMessages';
		}

		if (calleeName && HOC_OR_FACTORY_NAMES.has(calleeName)) {
			return 'hoc';
		}
	}

	return 'other';
}

function resolveLocalDeclKind(
	name: string,
	localDecls: ReadonlyMap<string, LocalDecl>,
	visited: Set<string> = new Set(),
): LocalDeclKind | null {
	if (visited.has(name)) {
		return null;
	}
	visited.add(name);

	const decl = localDecls.get(name);
	if (!decl) {
		return null;
	}

	if (decl.kind !== 'other') {
		return decl.kind;
	}

	const unwrappedInit = unwrapExpression(decl.init);
	if (unwrappedInit?.type === 'Identifier') {
		return resolveLocalDeclKind(unwrappedInit.name, localDecls, visited);
	}

	return 'other';
}

function isCurriedSweetStateAction(
	node: TSESTree.Node | null | undefined,
	localDecls: ReadonlyMap<string, LocalDecl>,
	visited: Set<string> = new Set(),
): boolean {
	if (!node) {
		return false;
	}

	if (node.type === 'Identifier') {
		if (visited.has(node.name)) {
			return false;
		}
		visited.add(node.name);
		const decl = localDecls.get(node.name);
		if (!decl) {
			return false;
		}
		return isCurriedSweetStateAction(decl.init ?? decl.node, localDecls, visited);
	}

	const unwrapped =
		node.type === 'FunctionDeclaration' ? node : unwrapExpression(node as TSESTree.Expression);
	if (!unwrapped) {
		return false;
	}

	if (
		unwrapped.type !== 'ArrowFunctionExpression' &&
		unwrapped.type !== 'FunctionExpression' &&
		unwrapped.type !== 'FunctionDeclaration'
	) {
		return false;
	}

	let innerFn: TSESTree.Expression | null = null;
	if (unwrapped.body.type === 'BlockStatement') {
		const returnStmt = unwrapped.body.body.find(
			(stmt): stmt is TSESTree.ReturnStatement => stmt.type === 'ReturnStatement',
		);
		innerFn = unwrapExpression(returnStmt?.argument);
	} else {
		innerFn = unwrapExpression(unwrapped.body);
	}

	if (
		!innerFn ||
		(innerFn.type !== 'ArrowFunctionExpression' && innerFn.type !== 'FunctionExpression')
	) {
		return false;
	}

	const firstParam = innerFn.params[0];
	if (!firstParam || firstParam.type !== 'ObjectPattern') {
		return false;
	}

	return firstParam.properties.some((prop) => {
		if (prop.type !== 'Property') {
			return false;
		}
		const keyName = getPropertyKeyName(prop.key);
		return keyName !== null && SWEET_STATE_ACTION_PARAMS.has(keyName);
	});
}

function typeAnnotationMentionsActions(
	typeAnnotation: TSESTree.TSTypeAnnotation | undefined,
): boolean {
	if (!typeAnnotation) {
		return false;
	}

	const checkType = (typeNode: TSESTree.TypeNode | undefined): boolean => {
		if (!typeNode) {
			return false;
		}
		if (typeNode.type === 'TSTypeReference') {
			if (typeNode.typeName.type === 'Identifier') {
				return /(?:^|[a-z0-9_])Actions?(?:Type|T)?$/.test(typeNode.typeName.name);
			}
		}
		if (typeNode.type === 'TSIntersectionType' || typeNode.type === 'TSUnionType') {
			return typeNode.types.some(checkType);
		}
		return false;
	};

	return checkType(typeAnnotation.typeAnnotation);
}

function containsSweetStateStoreFactory(
	obj: TSESTree.ObjectExpression,
	localDecls: ReadonlyMap<string, LocalDecl>,
): boolean {
	return obj.properties.some((prop) => {
		if (prop.type !== 'Property') {
			return false;
		}
		const val = unwrapExpression(prop.value as TSESTree.Expression);
		if (!val) {
			return false;
		}
		if (val.type === 'CallExpression') {
			const calleeName = getCalleeName(val.callee);
			return calleeName !== null && SWEET_STATE_STORE_FACTORY_NAMES.has(calleeName);
		}
		if (val.type === 'Identifier') {
			const decl = localDecls.get(val.name);
			const init = unwrapExpression(decl?.init);
			if (init?.type === 'CallExpression') {
				const calleeName = getCalleeName(init.callee);
				return calleeName !== null && SWEET_STATE_STORE_FACTORY_NAMES.has(calleeName);
			}
		}
		return false;
	});
}

function hasAnyHookProperty(
	obj: TSESTree.ObjectExpression,
	localDecls: ReadonlyMap<string, LocalDecl>,
	importedValues: ReadonlyMap<string, string>,
): boolean {
	return obj.properties.some((prop) => {
		if (prop.type !== 'Property') {
			return false;
		}
		const keyName = !prop.computed ? getPropertyKeyName(prop.key) : null;
		const val = unwrapExpression(prop.value as TSESTree.Expression);
		if (!val) {
			return false;
		}

		if (val.type === 'Identifier' && isHookName(val.name)) {
			if (localDecls.has(val.name)) {
				const kind = resolveLocalDeclKind(val.name, localDecls);
				return kind === 'function' || kind === 'hoc';
			}
			return importedValues.has(val.name);
		}

		if (keyName && isHookName(keyName)) {
			if (isPrimitiveOrFlagExpression(val)) {
				return false;
			}
			if (val.type === 'ArrowFunctionExpression' || val.type === 'FunctionExpression') {
				return true;
			}
			if (val.type === 'CallExpression') {
				const calleeName = getCalleeName(val.callee);
				return calleeName !== null && HOC_OR_FACTORY_NAMES.has(calleeName);
			}
			if (val.type === 'Identifier' && localDecls.has(val.name)) {
				const kind = resolveLocalDeclKind(val.name, localDecls);
				return kind === 'function' || kind === 'hoc';
			}
		}

		return false;
	});
}

function isSweetStateActionsObject(
	obj: TSESTree.ObjectExpression,
	exportName: string,
	filename: string,
	hasSweetStateImport: boolean,
	typeAnnotation: TSESTree.TSTypeAnnotation | undefined,
	localDecls: ReadonlyMap<string, LocalDecl>,
	importedValues: ReadonlyMap<string, string>,
): boolean {
	const valueProps = obj.properties.filter(
		(prop): prop is TSESTree.Property => prop.type === 'Property',
	);

	if (valueProps.length === 0) {
		return false;
	}

	if (valueProps.every((prop) => isCurriedSweetStateAction(prop.value, localDecls))) {
		return true;
	}

	if (
		hasAnyHookProperty(obj, localDecls, importedValues) ||
		containsSweetStateStoreFactory(obj, localDecls)
	) {
		return false;
	}

	const hasActionsType = typeAnnotationMentionsActions(typeAnnotation);
	const isActionsExportName = /^(?:actions|[A-Za-z0-9_]*[a-z0-9_]Actions)$/.test(exportName);
	const basename = filename.split(/[\\/]/).pop() ?? filename;
	const isActionsFilename =
		/(?:^|[._-])actions?(?:[._-]?main)?\.[a-z]+$/i.test(basename) ||
		/[a-z0-9_]Actions?(?:Main)?\.[a-z]+$/.test(basename);

	if (hasSweetStateImport) {
		return isActionsExportName || isActionsFilename || hasActionsType;
	}

	return hasActionsType || (isActionsExportName && isActionsFilename);
}

function isAllPascalCaseCompoundNamespace(
	obj: TSESTree.ObjectExpression,
	localDecls: ReadonlyMap<string, LocalDecl>,
	importedValues: ReadonlyMap<string, string>,
): boolean {
	if (obj.properties.length < 2) {
		return false;
	}

	if (hasAnyHookProperty(obj, localDecls, importedValues)) {
		return false;
	}

	return obj.properties.every((prop) => {
		if (prop.type !== 'Property' || prop.computed || prop.kind !== 'init') {
			return false;
		}
		const keyName = getPropertyKeyName(prop.key);
		if (!keyName || !isPascalCase(keyName)) {
			return false;
		}
		const val = unwrapExpression(prop.value as TSESTree.Expression);
		return val !== null && val.type === 'Identifier' && isPascalCase(val.name);
	});
}

function hasGraphqlProperty(
	obj: TSESTree.ObjectExpression,
	localDecls: ReadonlyMap<string, LocalDecl>,
): boolean {
	return obj.properties.some((prop) => {
		if (prop.type !== 'Property') {
			return false;
		}
		const val = unwrapExpression(prop.value as TSESTree.Expression);
		if (!val) {
			return false;
		}
		if (isGraphqlTaggedTemplate(val)) {
			return true;
		}
		if (val.type === 'Identifier') {
			return resolveLocalDeclKind(val.name, localDecls) === 'graphql';
		}
		return false;
	});
}

function isRelativeImportSource(source: string): boolean {
	return source.startsWith('./') || source.startsWith('../');
}

function formatNameList(names: readonly string[]): string {
	const sample = names.slice(0, 5).join(', ');
	return names.length > 5 ? `${sample}, and ${names.length - 5} more` : sample;
}

function collectObjectBagSignals(
	obj: TSESTree.ObjectExpression,
	localDecls: ReadonlyMap<string, LocalDecl>,
	importedValues: ReadonlyMap<string, string>,
): { hooks: string[]; localBindings: string[] } {
	const hooks: string[] = [];
	const hooksSet = new Set<string>();
	const localBindings: string[] = [];
	const localBindingsSet = new Set<string>();
	const visitedDecls = new Set<string>();

	const recordHook = (name: string): void => {
		if (!hooksSet.has(name)) {
			hooksSet.add(name);
			hooks.push(name);
		}
	};

	const recordLocalBinding = (name: string): void => {
		if (!localBindingsSet.has(name)) {
			localBindingsSet.add(name);
			localBindings.push(name);
		}
	};

	const visitExpression = (
		expr: TSESTree.Expression | null | undefined,
		propertyKeyName: string | null,
	): void => {
		const unwrapped = unwrapExpression(expr);
		if (!unwrapped) {
			return;
		}

		if (unwrapped.type === 'ObjectExpression') {
			visitObject(unwrapped);
			return;
		}

		if (unwrapped.type === 'ArrayExpression') {
			for (const element of unwrapped.elements) {
				if (!element) {
					continue;
				}
				if (element.type === 'SpreadElement') {
					visitExpression(element.argument, null);
				} else {
					visitExpression(element, null);
				}
			}
			return;
		}

		if (unwrapped.type === 'Identifier') {
			const name = unwrapped.name;

			if (localDecls.has(name)) {
				const kind = resolveLocalDeclKind(name, localDecls);
				if (kind === 'defineMessages') {
					return;
				}

				if (kind === 'function' || kind === 'class' || kind === 'hoc') {
					if (isHookName(name)) {
						recordHook(name);
					} else if (propertyKeyName && isHookName(propertyKeyName)) {
						recordHook(propertyKeyName);
					}
					recordLocalBinding(name);
					return;
				}

				if ((kind === 'object' || kind === 'array') && !visitedDecls.has(name)) {
					visitedDecls.add(name);
					const decl = localDecls.get(name);
					visitExpression(decl?.init, null);
				}
				return;
			}

			if (isHookName(name) && importedValues.has(name)) {
				recordHook(name);
			}
			return;
		}

		if (propertyKeyName && isHookName(propertyKeyName) && !isPrimitiveOrFlagExpression(unwrapped)) {
			if (unwrapped.type === 'ArrowFunctionExpression' || unwrapped.type === 'FunctionExpression') {
				recordHook(propertyKeyName);
				return;
			}
			if (unwrapped.type === 'CallExpression') {
				const calleeName = getCalleeName(unwrapped.callee);
				if (calleeName && HOC_OR_FACTORY_NAMES.has(calleeName)) {
					recordHook(propertyKeyName);
				}
			}
		}
	};

	const visitObject = (objectNode: TSESTree.ObjectExpression): void => {
		for (const prop of objectNode.properties) {
			if (prop.type === 'SpreadElement') {
				visitExpression(prop.argument, null);
				continue;
			}

			const keyName = !prop.computed ? getPropertyKeyName(prop.key) : null;
			visitExpression(prop.value as TSESTree.Expression, keyName);
		}
	};

	visitObject(obj);

	return { hooks, localBindings };
}

function isAllInlineOrLocalFunctionsObject(
	obj: TSESTree.ObjectExpression,
	localDecls: ReadonlyMap<string, LocalDecl>,
): string[] | null {
	if (obj.properties.length < 2) {
		return null;
	}

	const names: string[] = [];
	for (const prop of obj.properties) {
		if (prop.type !== 'Property') {
			return null;
		}
		const val = unwrapExpression(prop.value as TSESTree.Expression);
		if (!val) {
			return null;
		}

		const isInlineFn = val.type === 'ArrowFunctionExpression' || val.type === 'FunctionExpression';
		const isLocalFnOrClass =
			val.type === 'Identifier' &&
			(() => {
				const kind = resolveLocalDeclKind(val.name, localDecls);
				return kind === 'function' || kind === 'class' || kind === 'hoc';
			})();

		if (!isInlineFn && !isLocalFnOrClass) {
			return null;
		}

		const keyName = getPropertyKeyName(prop.key);
		if (keyName) {
			names.push(keyName);
		}
	}

	return names.length >= 2 ? names : null;
}

function checkMixedRuntimeBag(
	obj: TSESTree.ObjectExpression,
	localDecls: ReadonlyMap<string, LocalDecl>,
	importedValues: ReadonlyMap<string, string>,
): string[] | null {
	if (obj.properties.length < 2) {
		return null;
	}

	const names: string[] = [];
	const uniqueNames = new Set<string>();
	let hasLocalBinding = false;
	let hasRelativeImport = false;

	for (const prop of obj.properties) {
		if (prop.type !== 'Property' || prop.kind !== 'init') {
			return null;
		}

		const val = unwrapExpression(prop.value as TSESTree.Expression);
		if (!val || val.type !== 'Identifier') {
			return null;
		}

		if (localDecls.has(val.name)) {
			const kind = resolveLocalDeclKind(val.name, localDecls);
			if (kind !== 'function' && kind !== 'class' && kind !== 'hoc') {
				continue;
			}
			hasLocalBinding = true;
		} else {
			const source = importedValues.get(val.name);
			if (!source) {
				return null;
			}
			if (!isRelativeImportSource(source) || isUpperSnakeCase(val.name)) {
				continue;
			}
			hasRelativeImport = true;
		}

		if (!uniqueNames.has(val.name)) {
			uniqueNames.add(val.name);
			names.push(val.name);
		}
	}

	return hasLocalBinding && hasRelativeImport && uniqueNames.size >= 2 ? names : null;
}

function checkRelativeImportBarrel(
	obj: TSESTree.ObjectExpression,
	importedValues: ReadonlyMap<string, string>,
): string[] | null {
	if (obj.properties.length < 2) {
		return null;
	}

	const importedNames: string[] = [];
	const uniqueImportedNames = new Set<string>();
	let hasNonUpperSnakeCase = false;

	for (const prop of obj.properties) {
		if (prop.type !== 'Property' || prop.kind !== 'init') {
			return null;
		}

		const val = unwrapExpression(prop.value as TSESTree.Expression);
		if (!val || val.type !== 'Identifier') {
			return null;
		}

		const source = importedValues.get(val.name);
		if (!source || !isRelativeImportSource(source)) {
			return null;
		}

		if (!uniqueImportedNames.has(val.name)) {
			uniqueImportedNames.add(val.name);
			importedNames.push(val.name);
		}
		if (!isUpperSnakeCase(val.name)) {
			hasNonUpperSnakeCase = true;
		}
	}

	return uniqueImportedNames.size >= 2 && hasNonUpperSnakeCase ? importedNames : null;
}

function getIifeReturnedObjectAndDecls(
	callExpr: TSESTree.CallExpression,
	outerLocalDecls: ReadonlyMap<string, LocalDecl>,
): { obj: TSESTree.ObjectExpression; localDecls: Map<string, LocalDecl> } | null {
	const callee = unwrapExpression(callExpr.callee);
	if (
		!callee ||
		(callee.type !== 'ArrowFunctionExpression' && callee.type !== 'FunctionExpression')
	) {
		return null;
	}

	if (callee.body.type !== 'BlockStatement') {
		const returned = unwrapExpression(callee.body);
		if (returned?.type === 'ObjectExpression') {
			return { obj: returned, localDecls: new Map(outerLocalDecls) };
		}
		return null;
	}

	const mergedDecls = new Map(outerLocalDecls);
	let returnedObj: TSESTree.ObjectExpression | null = null;

	for (const stmt of callee.body.body) {
		collectStatementLocalDecl(stmt, mergedDecls);
		if (stmt.type === 'ReturnStatement') {
			const arg = unwrapExpression(stmt.argument);
			if (arg?.type === 'ObjectExpression') {
				returnedObj = arg;
			}
		}
	}

	return returnedObj ? { obj: returnedObj, localDecls: mergedDecls } : null;
}

function collectStatementLocalDecl(stmt: TSESTree.Node, localDecls: Map<string, LocalDecl>): void {
	if (stmt.type === 'FunctionDeclaration' && stmt.id) {
		localDecls.set(stmt.id.name, { kind: 'function', node: stmt });
		return;
	}

	if (stmt.type === 'ClassDeclaration' && stmt.id) {
		localDecls.set(stmt.id.name, { kind: 'class', node: stmt });
		return;
	}

	if (stmt.type === 'VariableDeclaration') {
		for (const declarator of stmt.declarations) {
			if (declarator.id.type === 'Identifier') {
				localDecls.set(declarator.id.name, {
					kind: classifyExpression(declarator.init),
					node: declarator,
					init: declarator.init,
					typeAnnotation: declarator.id.typeAnnotation,
				});
			}
		}
	}
}

function isStaticOnlyUtilityClass(
	classNode: TSESTree.ClassDeclaration | TSESTree.ClassExpression,
): boolean {
	if (classNode.superClass) {
		return false;
	}

	const members = classNode.body.body;
	if (members.length < 2) {
		return false;
	}

	return members.every((member) => {
		if (member.type === 'MethodDefinition') {
			return member.static === true && member.kind !== 'constructor';
		}
		if (member.type === 'PropertyDefinition') {
			return member.static === true;
		}
		return false;
	});
}

function getNamespaceName(id: TSESTree.TSModuleDeclaration['id'] | TSESTree.EntityName): string {
	if (id.type === 'Identifier') {
		return id.name;
	}
	if (id.type === 'Literal') {
		return String(id.value);
	}
	if (id.type === 'ThisExpression') {
		return 'this';
	}
	return `${getNamespaceName(id.left)}.${id.right.name}`;
}

function isRuntimeNamespace(node: TSESTree.TSModuleDeclaration): boolean {
	if (node.declare) {
		return false;
	}

	const checkBody = (body: TSESTree.Node | null | undefined): boolean => {
		if (!body) {
			return false;
		}
		if (body.type === 'TSModuleDeclaration') {
			return checkBody(body.body);
		}
		if (body.type === 'TSModuleBlock') {
			return body.body.some((stmt) => {
				if (stmt.type === 'ExportNamedDeclaration') {
					if (stmt.exportKind === 'type') {
						return false;
					}
					const decl = stmt.declaration;
					if (!decl) {
						return stmt.specifiers.some(
							(spec) => spec.type === 'ExportSpecifier' && spec.exportKind !== 'type',
						);
					}
					if (decl.type === 'TSModuleDeclaration') {
						return isRuntimeNamespace(decl);
					}
					return (
						decl.type === 'VariableDeclaration' ||
						decl.type === 'FunctionDeclaration' ||
						decl.type === 'ClassDeclaration' ||
						decl.type === 'TSEnumDeclaration'
					);
				}
				if (stmt.type === 'TSModuleDeclaration') {
					return isRuntimeNamespace(stmt);
				}
				return (
					stmt.type === 'VariableDeclaration' ||
					stmt.type === 'FunctionDeclaration' ||
					stmt.type === 'ClassDeclaration' ||
					stmt.type === 'TSEnumDeclaration' ||
					stmt.type === 'ExpressionStatement'
				);
			});
		}
		return false;
	};

	return checkBody(node.body);
}

function getOffendingObjectAssignProperty(
	callExpr: TSESTree.CallExpression,
	exportName: string,
	localDecls: ReadonlyMap<string, LocalDecl>,
	options: ResolvedOptions,
): string | null {
	const rawTarget = callExpr.arguments[0];
	if (!rawTarget || rawTarget.type === 'SpreadElement') {
		return null;
	}

	const target = unwrapExpression(rawTarget);
	if (!target) {
		return null;
	}

	// `Object.assign({}, a, b)` is shallow cloning, not static property attachment.
	if (target.type === 'ObjectExpression' && target.properties.length === 0) {
		return null;
	}

	const targetName = target.type === 'Identifier' ? target.name : exportName;
	const targetIsPascal = isPascalCase(targetName) || isPascalCase(exportName);

	for (let index = 1; index < callExpr.arguments.length; index += 1) {
		const rawSource = callExpr.arguments[index];
		if (!rawSource || rawSource.type === 'SpreadElement') {
			continue;
		}

		let sourceExpr = unwrapExpression(rawSource);
		if (sourceExpr?.type === 'Identifier') {
			const decl = localDecls.get(sourceExpr.name);
			if (decl) {
				sourceExpr = unwrapExpression(decl.init);
			}
		}

		if (!sourceExpr || sourceExpr.type !== 'ObjectExpression') {
			continue;
		}

		for (const prop of sourceExpr.properties) {
			if (prop.type !== 'Property' || prop.computed) {
				continue;
			}
			const propName = getPropertyKeyName(prop.key);
			if (!propName || options.ignoredStaticProperties.has(propName)) {
				continue;
			}

			if (isPrimitiveOrFlagExpression(prop.value as TSESTree.Expression)) {
				continue;
			}

			if (
				options.allowCompoundComponents &&
				targetIsPascal &&
				isPascalCase(propName) &&
				!isHookName(propName)
			) {
				continue;
			}

			return propName;
		}
	}

	return null;
}

const rule: Rule.RuleModule = {
	meta: {
		type: 'suggestion',
		docs: {
			description:
				'Disallow bundling multiple runtime exports into wrapper objects, static attachments, static-only classes, or runtime namespaces.',
			category: 'Best Practices',
			recommended: false,
		},
		schema: [
			{
				type: 'object',
				properties: {
					allowCompoundComponents: {
						type: 'boolean',
						description:
							'Allow PascalCase React compound components via Object.assign(Card, { Header }) or Card.Header = Header. Defaults to true.',
					},
					allowCompoundComponentNamespaces: {
						type: 'boolean',
						description:
							'Allow all-PascalCase compound component object namespaces such as export const Foo = { Root, Close }. Defaults to true.',
					},
					allowSweetStateActions: {
						type: 'boolean',
						description: 'Allow react-sweet-state actions objects. Defaults to true.',
					},
					allowRelayOperationBundles: {
						type: 'boolean',
						description:
							'Allow exported objects containing a graphql tagged template alongside multiple local helper functions. Defaults to false.',
					},
					checkAllInlineFunctionObjects: {
						type: 'boolean',
						description:
							'Also report exported objects whose properties are all inline functions/methods. Defaults to false.',
					},
					checkRelativeImportBarrels: {
						type: 'boolean',
						description:
							'Report exported objects that solely re-export relative imports. Defaults to true.',
					},
					ignoredStaticProperties: {
						type: 'array',
						items: { type: 'string' },
						description:
							'Static property names ignored on Object.assign and static property attachments.',
					},
				},
				additionalProperties: false,
			},
		],
		messages: {
			noLocalExportBag: `Avoid bundling multiple runtime exports ({{names}}) into exported object '{{exportName}}'. Split each value into its own file instead. ${DOC_URL}`,
			noHookInExportObject: `Avoid exporting React hook '{{hookName}}' inside object '{{exportName}}'. Export the hook directly from its own file instead. ${DOC_URL}`,
			noImportBarrelObject: `Avoid re-exporting imported values ({{names}}) through wrapper object '{{exportName}}'. Import directly from the owning modules instead. ${DOC_URL}`,
			noStaticAttachmentBag: `Avoid attaching runtime export '{{propName}}' onto '{{exportName}}'. Split it into its own file instead. ${DOC_URL}`,
			noStaticOnlyClassExport: `Avoid using a static-only class ('{{exportName}}') to group multiple exports in one file. Split each export into its own file instead. ${DOC_URL}`,
			noRuntimeNamespaceExport: `Avoid using a runtime namespace ('{{exportName}}') to group multiple exports in one file. Split each export into its own file instead. ${DOC_URL}`,
		},
	},
	create(context) {
		const rawOptions = (context.options as Options)[0] ?? {};
		const options: ResolvedOptions = {
			allowCompoundComponents: rawOptions.allowCompoundComponents ?? true,
			allowCompoundComponentNamespaces: rawOptions.allowCompoundComponentNamespaces ?? true,
			allowSweetStateActions: rawOptions.allowSweetStateActions ?? true,
			allowRelayOperationBundles: rawOptions.allowRelayOperationBundles ?? false,
			checkAllInlineFunctionObjects: rawOptions.checkAllInlineFunctionObjects ?? false,
			checkRelativeImportBarrels: rawOptions.checkRelativeImportBarrels ?? true,
			ignoredStaticProperties: new Set(
				rawOptions.ignoredStaticProperties ?? DEFAULT_IGNORED_STATIC_PROPERTIES,
			),
		};

		const filename = context.filename ?? context.getFilename();

		return {
			Program(programNode) {
				const program = programNode as unknown as TSESTree.Program;
				const importedValues = new Map<string, string>();
				const localDecls = new Map<string, LocalDecl>();
				const exportedLocalNames = new Map<string, string>();
				let hasSweetStateImport = false;

				const exportsToInspect: Array<{
					reportNode: TSESTree.Node;
					exportName: string;
					expr?: TSESTree.Expression | null;
					typeAnnotation?: TSESTree.TSTypeAnnotation;
					classDecl?: TSESTree.ClassDeclaration;
					namespaceDecl?: TSESTree.TSModuleDeclaration;
				}> = [];

				for (const stmt of program.body) {
					if (stmt.type === 'ImportDeclaration') {
						if (stmt.source.value.includes('react-sweet-state')) {
							hasSweetStateImport = true;
						}
						if (stmt.importKind === 'type') {
							continue;
						}
						for (const spec of stmt.specifiers) {
							if (spec.type === 'ImportSpecifier' && spec.importKind === 'type') {
								continue;
							}
							importedValues.set(spec.local.name, stmt.source.value);
						}
						continue;
					}

					if (stmt.type === 'ExportNamedDeclaration') {
						if (stmt.source || stmt.exportKind === 'type') {
							continue;
						}

						if (stmt.declaration) {
							const decl = stmt.declaration;
							if (decl.type === 'VariableDeclaration') {
								collectStatementLocalDecl(decl, localDecls);
								for (const declarator of decl.declarations) {
									if (declarator.id.type === 'Identifier') {
										exportedLocalNames.set(declarator.id.name, declarator.id.name);
										exportsToInspect.push({
											reportNode: declarator.id,
											exportName: declarator.id.name,
											expr: declarator.init,
											typeAnnotation: declarator.id.typeAnnotation,
										});
									}
								}
							} else if (decl.type === 'FunctionDeclaration' && decl.id) {
								collectStatementLocalDecl(decl, localDecls);
								exportedLocalNames.set(decl.id.name, decl.id.name);
							} else if (decl.type === 'ClassDeclaration') {
								collectStatementLocalDecl(decl, localDecls);
								if (decl.id) {
									exportedLocalNames.set(decl.id.name, decl.id.name);
								}
								exportsToInspect.push({
									reportNode: decl.id ?? stmt,
									exportName: decl.id?.name ?? 'default',
									classDecl: decl,
								});
							} else if (decl.type === 'TSModuleDeclaration') {
								const nsName = getNamespaceName(decl.id);
								exportsToInspect.push({
									reportNode: decl.id,
									exportName: nsName,
									namespaceDecl: decl,
								});
							}
						}

						for (const spec of stmt.specifiers) {
							if (spec.type !== 'ExportSpecifier' || spec.exportKind === 'type') {
								continue;
							}
							const localName = getPropertyKeyName(spec.local);
							if (!localName) {
								continue;
							}
							const exportedName = getPropertyKeyName(spec.exported) ?? localName;
							exportedLocalNames.set(localName, exportedName);
							exportsToInspect.push({
								reportNode: spec,
								exportName: exportedName,
								expr: spec.local as TSESTree.Expression,
							});
						}
						continue;
					}

					if (stmt.type === 'ExportDefaultDeclaration') {
						const decl = stmt.declaration;
						if (decl.type === 'FunctionDeclaration') {
							if (decl.id) {
								collectStatementLocalDecl(decl, localDecls);
								exportedLocalNames.set(decl.id.name, decl.id.name);
							}
						} else if (decl.type === 'ClassDeclaration') {
							if (decl.id) {
								collectStatementLocalDecl(decl, localDecls);
								exportedLocalNames.set(decl.id.name, decl.id.name);
							}
							exportsToInspect.push({
								reportNode: decl.id ?? stmt,
								exportName: decl.id?.name ?? 'default',
								classDecl: decl,
							});
						} else if (
							decl.type !== 'TSInterfaceDeclaration' &&
							decl.type !== 'TSDeclareFunction'
						) {
							const expr = decl as TSESTree.Expression;
							const unwrapped = unwrapExpression(expr);
							if (unwrapped?.type === 'Identifier') {
								exportedLocalNames.set(unwrapped.name, unwrapped.name);
							}
							exportsToInspect.push({
								reportNode: stmt,
								exportName: unwrapped?.type === 'Identifier' ? unwrapped.name : 'default',
								expr,
							});
						}
						continue;
					}

					collectStatementLocalDecl(stmt, localDecls);
				}

				if (exportsToInspect.length === 0 && exportedLocalNames.size === 0) {
					return;
				}

				const inspectObjectExpression = (
					obj: TSESTree.ObjectExpression,
					reportNode: TSESTree.Node,
					exportName: string,
					typeAnnotation: TSESTree.TSTypeAnnotation | undefined,
					activeLocalDecls: ReadonlyMap<string, LocalDecl>,
				): void => {
					if (
						options.allowSweetStateActions &&
						isSweetStateActionsObject(
							obj,
							exportName,
							filename,
							hasSweetStateImport,
							typeAnnotation,
							activeLocalDecls,
							importedValues,
						)
					) {
						return;
					}

					if (
						options.allowCompoundComponentNamespaces &&
						isAllPascalCaseCompoundNamespace(obj, activeLocalDecls, importedValues)
					) {
						return;
					}

					if (options.allowRelayOperationBundles && hasGraphqlProperty(obj, activeLocalDecls)) {
						return;
					}

					const { hooks, localBindings } = collectObjectBagSignals(
						obj,
						activeLocalDecls,
						importedValues,
					);

					if (hooks.length >= 1) {
						context.report({
							node: reportNode as unknown as Rule.Node,
							messageId: 'noHookInExportObject',
							data: {
								hookName: hooks[0] ?? 'useHook',
								exportName,
							},
						});
						return;
					}

					if (localBindings.length >= 2) {
						context.report({
							node: reportNode as unknown as Rule.Node,
							messageId: 'noLocalExportBag',
							data: {
								names: formatNameList(localBindings),
								exportName,
							},
						});
						return;
					}

					const mixedBagNames = checkMixedRuntimeBag(obj, activeLocalDecls, importedValues);
					if (mixedBagNames) {
						context.report({
							node: reportNode as unknown as Rule.Node,
							messageId: 'noLocalExportBag',
							data: {
								names: formatNameList(mixedBagNames),
								exportName,
							},
						});
						return;
					}

					if (options.checkAllInlineFunctionObjects) {
						const inlineFnNames = isAllInlineOrLocalFunctionsObject(obj, activeLocalDecls);
						if (inlineFnNames) {
							context.report({
								node: reportNode as unknown as Rule.Node,
								messageId: 'noLocalExportBag',
								data: {
									names: formatNameList(inlineFnNames),
									exportName,
								},
							});
							return;
						}
					}

					if (options.checkRelativeImportBarrels) {
						const importedNames = checkRelativeImportBarrel(obj, importedValues);
						if (importedNames) {
							context.report({
								node: reportNode as unknown as Rule.Node,
								messageId: 'noImportBarrelObject',
								data: {
									names: formatNameList(importedNames),
									exportName,
								},
							});
						}
					}
				};

				const inspectExportedExpression = (
					expr: TSESTree.Expression | null | undefined,
					reportNode: TSESTree.Node,
					exportName: string,
					typeAnnotation: TSESTree.TSTypeAnnotation | undefined,
					visited: Set<string> = new Set(),
				): void => {
					const unwrapped = unwrapExpression(expr);
					if (!unwrapped) {
						return;
					}

					if (unwrapped.type === 'Identifier') {
						if (visited.has(unwrapped.name)) {
							return;
						}
						visited.add(unwrapped.name);
						const decl = localDecls.get(unwrapped.name);
						if (!decl) {
							return;
						}
						if (decl.node.type === 'ClassDeclaration') {
							if (isStaticOnlyUtilityClass(decl.node)) {
								context.report({
									node: reportNode as unknown as Rule.Node,
									messageId: 'noStaticOnlyClassExport',
									data: { exportName },
								});
							}
							return;
						}
						inspectExportedExpression(
							decl.init,
							reportNode,
							exportName,
							typeAnnotation ?? decl.typeAnnotation,
							visited,
						);
						return;
					}

					if (unwrapped.type === 'ObjectExpression') {
						inspectObjectExpression(unwrapped, reportNode, exportName, typeAnnotation, localDecls);
						return;
					}

					if (unwrapped.type === 'ClassExpression') {
						if (isStaticOnlyUtilityClass(unwrapped)) {
							context.report({
								node: reportNode as unknown as Rule.Node,
								messageId: 'noStaticOnlyClassExport',
								data: { exportName },
							});
						}
						return;
					}

					if (unwrapped.type === 'CallExpression') {
						if (isObjectStaticCall(unwrapped, 'assign') && unwrapped.arguments.length >= 2) {
							const offendingProp = getOffendingObjectAssignProperty(
								unwrapped,
								exportName,
								localDecls,
								options,
							);
							if (offendingProp) {
								context.report({
									node: reportNode as unknown as Rule.Node,
									messageId: 'noStaticAttachmentBag',
									data: {
										propName: offendingProp,
										exportName,
									},
								});
							}
							return;
						}

						const iifeResult = getIifeReturnedObjectAndDecls(unwrapped, localDecls);
						if (iifeResult) {
							inspectObjectExpression(
								iifeResult.obj,
								reportNode,
								exportName,
								typeAnnotation,
								iifeResult.localDecls,
							);
						}
					}
				};

				for (const item of exportsToInspect) {
					if (item.classDecl) {
						if (isStaticOnlyUtilityClass(item.classDecl)) {
							context.report({
								node: item.reportNode as unknown as Rule.Node,
								messageId: 'noStaticOnlyClassExport',
								data: { exportName: item.exportName },
							});
						}
						continue;
					}

					if (item.namespaceDecl) {
						if (isRuntimeNamespace(item.namespaceDecl)) {
							context.report({
								node: item.reportNode as unknown as Rule.Node,
								messageId: 'noRuntimeNamespaceExport',
								data: { exportName: item.exportName },
							});
						}
						continue;
					}

					inspectExportedExpression(
						item.expr,
						item.reportNode,
						item.exportName,
						item.typeAnnotation,
					);
				}

				// Vector 3b: top-level post-declaration static property attachments (`Exported.prop = value`).
				if (exportedLocalNames.size > 0) {
					for (const stmt of program.body) {
						if (stmt.type !== 'ExpressionStatement') {
							continue;
						}
						const expr = stmt.expression;
						if (expr.type !== 'AssignmentExpression' || expr.operator !== '=') {
							continue;
						}
						if (
							expr.left.type !== 'MemberExpression' ||
							expr.left.computed ||
							expr.left.object.type !== 'Identifier' ||
							expr.left.property.type !== 'Identifier'
						) {
							continue;
						}

						const targetName = expr.left.object.name;
						const exportName = exportedLocalNames.get(targetName);
						if (!exportName) {
							continue;
						}

						const propName = expr.left.property.name;
						if (options.ignoredStaticProperties.has(propName)) {
							continue;
						}

						if (isPrimitiveOrFlagExpression(expr.right)) {
							continue;
						}

						const targetIsPascal = isPascalCase(targetName) || isPascalCase(exportName);
						if (
							options.allowCompoundComponents &&
							targetIsPascal &&
							isPascalCase(propName) &&
							!isHookName(propName)
						) {
							continue;
						}

						context.report({
							node: stmt as unknown as Rule.Node,
							messageId: 'noStaticAttachmentBag',
							data: {
								propName,
								exportName,
							},
						});
					}
				}
			},
		};
	},
};

export default rule;
