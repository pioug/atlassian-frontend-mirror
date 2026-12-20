import type { TSESTree } from '@typescript-eslint/utils';
import type { Rule } from 'eslint';

import { getScope } from '../util/context-compat';

const blockedReactApis = new Set([
	'Activity',
	'ViewTransition',
	'use',
	'useActionState',
	'useOptimistic',
	'cache',
	'useEffectEvent',
	'cacheSignal',
	'addTransitionType',
	'createFactory',
	'UNSAFE_componentWillMount',
	'UNSAFE_componentWillReceiveProps',
	'UNSAFE_componentWillUpdate',
	'componentWillMount',
	'componentWillReceiveProps',
	'componentWillUpdate',
]);

const blockedReactDomApis = new Set([
	'useFormStatus',
	'requestFormReset',
	'preload',
	'preloadModule',
	'preinit',
	'preinitModule',
	'preconnect',
	'prefetchDNS',
	'browser',
	'render',
	'hydrate',
	'unmountComponentAtNode',
	'findDOMNode',
	'unstable_renderSubtreeIntoContainer',
	'unstable_flushControlled',
	'unstable_createEventHandle',
	'unstable_runWithPriority',
	'prerender',
	'prerenderToNodeStream',
]);

// The legacy React 19 package ratchet covers styled-components and react-loadable.
// Keep both out of this React API ESLint rule for now.
const blockedPackages = new Set([
	'prop-types',
	'react-dom/test-utils',
	'enzyme',
	'react-transition-group',
	'react-uid',
	'react-lifecycles-compat',
	'scheduler',
	'react-reconciler',
	'react-test-renderer',
	'react-test-renderer/shallow',
	'react-shallow-renderer',
	're-resizable',
	'react-beautiful-dnd',
	'react-router-redux',
	'react-virtualized',
	'react-onclickoutside',
	'react-base-table',
	'react-autosize-textarea',
	'react-custom-scrollbars',
	'@atlaskit/analytics',
]);

const blockedAnalyticsApis = new Set(['AnalyticsDecorator', 'AnalyticsDelegate', 'withAnalytics']);

const rule: Rule.RuleModule = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Prevent React APIs and packages that block React 19 adoption while local consumers require React 18.',
			recommended: false,
		},
		messages: {
			unsafe:
				"'{{name}}' is not safe for AFM's React 19 migration. Use the supported Platform API or remove the dependency; see https://hello.atlassian.net/wiki/spaces/JFP/pages/6105238475/.",
		},
		schema: [],
	},
	create(context) {
		// Type declarations describe APIs; they do not execute unsafe React APIs.
		if ((context.filename ?? context.getFilename()).endsWith('.d.ts')) return {};

		const reactNamespaces = new Set(['React']);
		const reactDomNamespaces = new Set(['ReactDOM']);
		const fragments = new Set(['Fragment']);
		const report = (node: unknown, name: string) => {
			context.report({ node: node as Rule.Node, messageId: 'unsafe', data: { name } });
		};
		const variableFor = (node: import('estree').Identifier) => {
			let scope: import('eslint').Scope.Scope | null = getScope(context, node);
			while (scope) {
				const variable = scope.set.get(node.name);
				if (variable) return variable;
				scope = scope.upper;
			}
			return undefined;
		};
		const isNamespace = (node: import('estree').Identifier, names: Set<string>, source: string) => {
			if (!names.has(node.name)) return false;
			const variable = variableFor(node);
			return (
				!variable ||
				variable.defs.some((definition) => {
					if (definition.type === 'ImportBinding') return definition.parent.source.value === source;
					if (definition.type !== 'Variable') return false;
					const init = definition.node.init;
					return (
						init?.type === 'CallExpression' &&
						init.callee.type === 'Identifier' &&
						init.callee.name === 'require' &&
						init.arguments[0]?.type === 'Literal' &&
						init.arguments[0].value === source
					);
				})
			);
		};
		const isClearlyNonComponent = (node: import('estree').MemberExpression['object']) => {
			if (node.type !== 'Identifier') return false;

			// Factories, imports, and aliases can all produce React components.
			const definitions = variableFor(node)?.defs;
			if (definitions?.length !== 1) return false;

			const [definition] = definitions;
			if (
				// @ts-expect-error - TS18048 - Value is possibly undefined.
				definition.type !== 'Variable' ||
				// @ts-expect-error - TS18047/TS18048/TS2339 - Multiple new diagnostics on this line: TS18047, TS18048, TS2339.
				definition.parent.kind !== 'const' ||
				// @ts-expect-error - TS18048 - Value is possibly undefined.
				definition.node.id.type !== 'Identifier'
			) {
				return false;
			}

			// @ts-expect-error - TS18048 - Value is possibly undefined.
			const init = definition.node.init;
			return (
				init?.type === 'ObjectExpression' ||
				init?.type === 'ArrayExpression' ||
				init?.type === 'Literal'
			);
		};

		const isClassDefaultProps = (node: import('estree').MemberExpression) => {
			return (
				node.object.type === 'Identifier' &&
				variableFor(node.object)?.defs.some(
					(definition) =>
						definition.type === 'ClassName' ||
						(definition.type === 'Variable' && definition.node.init?.type === 'ClassExpression'),
				)
			);
		};

		return {
			ImportDeclaration(node: import('estree').ImportDeclaration) {
				const source = node.source.value;
				if (typeof source !== 'string') return;

				if (blockedPackages.has(source)) {
					report(node.source, source);
					return;
				}
				if (source === '@atlaskit/analytics-next') {
					for (const specifier of node.specifiers) {
						if (
							specifier.type === 'ImportSpecifier' &&
							blockedAnalyticsApis.has(specifier.imported.name)
						) {
							report(specifier, 'legacy analytics API');
						}
					}
					return;
				}

				const isReact = source === 'react';
				const isReactDom = source === 'react-dom';
				const isReactDomStatic = source === 'react-dom/static';
				if (!isReact && !isReactDom && !isReactDomStatic) return;

				for (const specifier of node.specifiers) {
					if (specifier.type === 'ImportNamespaceSpecifier') {
						(isReact ? reactNamespaces : reactDomNamespaces).add(specifier.local.name);
						continue;
					}
					if (specifier.type === 'ImportDefaultSpecifier') {
						(isReact ? reactNamespaces : reactDomNamespaces).add(specifier.local.name);
						continue;
					}
					const imported = specifier.imported.name;
					const unsafe = isReact
						? blockedReactApis.has(imported)
						: isReactDomStatic
							? imported === 'prerender' || imported === 'prerenderToNodeStream'
							: blockedReactDomApis.has(imported);
					if (unsafe) report(specifier, imported);
					if (isReact && imported === 'Fragment') fragments.add(specifier.local.name);
				}
			},
			CallExpression(node: import('estree').CallExpression) {
				const callee = node.callee;
				if (
					callee.type === 'Identifier' &&
					callee.name === 'require' &&
					node.arguments[0]?.type === 'Literal' &&
					typeof node.arguments[0].value === 'string' &&
					blockedPackages.has(node.arguments[0].value)
				) {
					report(node.arguments[0], node.arguments[0].value);
				}
			},
			VariableDeclarator(node: import('estree').VariableDeclarator) {
				const init = node.init;
				if (
					init?.type !== 'CallExpression' ||
					init.callee.type !== 'Identifier' ||
					init.callee.name !== 'require' ||
					init.arguments[0]?.type !== 'Literal'
				)
					return;
				const source = init.arguments[0].value;
				const isAnalyticsNext = source === '@atlaskit/analytics-next';
				if (
					source !== 'react' &&
					source !== 'react-dom' &&
					source !== 'react-dom/static' &&
					!isAnalyticsNext
				)
					return;
				if (node.id.type === 'Identifier') {
					if (!isAnalyticsNext)
						(source === 'react' ? reactNamespaces : reactDomNamespaces).add(node.id.name);
				} else if (node.id.type === 'ObjectPattern') {
					for (const property of node.id.properties) {
						if (property.type !== 'Property' || property.key.type !== 'Identifier') continue;
						const name = property.key.name;
						if (isAnalyticsNext) {
							if (blockedAnalyticsApis.has(name)) report(property, 'legacy analytics API');
							continue;
						}
						if (source === 'react' && name === 'Fragment' && property.value.type === 'Identifier')
							fragments.add(property.value.name);
						if ((source === 'react' ? blockedReactApis : blockedReactDomApis).has(name))
							report(property, name);
					}
				}
			},
			MemberExpression(node: import('estree').MemberExpression) {
				const name = getPropertyName(node);
				const parent = (node as unknown as TSESTree.MemberExpression).parent;
				if (node.object.type === 'Identifier') {
					if (isNamespace(node.object, reactNamespaces, 'react') && blockedReactApis.has(name)) {
						report(node, name);
					}
					if (
						(isNamespace(node.object, reactDomNamespaces, 'react-dom') ||
							isNamespace(node.object, reactDomNamespaces, 'react-dom/static')) &&
						blockedReactDomApis.has(name)
					) {
						report(node, name);
					}
				}
				if (
					[
						'propTypes',
						'defaultProps',
						'contextTypes',
						'childContextTypes',
						'getChildContext',
					].includes(name) &&
					parent.type === 'AssignmentExpression' &&
					parent.left === (node as unknown as TSESTree.MemberExpression) &&
					!isClearlyNonComponent(node.object) &&
					!(name === 'defaultProps' && isClassDefaultProps(node))
				) {
					report(node, name);
				}
				if (name === 'refs' && node.object.type === 'ThisExpression') {
					report(node, 'this.refs');
				}
			},
			MethodDefinition(node: import('estree').MethodDefinition) {
				const key = node.key as unknown as { name?: string; value?: unknown };
				const name = key.name ?? (typeof key.value === 'string' ? key.value : '');
				if (
					/^(UNSAFE_)?componentWill(Mount|ReceiveProps|Update)$/.test(name) ||
					['contextTypes', 'childContextTypes', 'getChildContext'].includes(name)
				) {
					report(node, name);
				}
			},
			PropertyDefinition(node: TSESTree.PropertyDefinition) {
				const key = node.key;
				const name = key.type === 'Identifier' ? key.name : key.type === 'Literal' ? key.value : '';
				if (
					typeof name === 'string' &&
					(/^(UNSAFE_)?componentWill(Mount|ReceiveProps|Update)$/.test(name) ||
						['propTypes', 'contextTypes', 'childContextTypes', 'getChildContext'].includes(name))
				)
					report(node, name);
			},
			JSXAttribute(node: TSESTree.JSXAttribute) {
				if (node.name.name !== 'ref' || node.value?.type !== 'Literal') return;
				if (typeof node.value.value === 'string') report(node, 'string refs');
			},
			JSXOpeningElement(node: TSESTree.JSXOpeningElement) {
				const name = node.name;
				const isFragment =
					(name.type === 'JSXIdentifier' &&
						isNamespace(name as unknown as import('estree').Identifier, fragments, 'react')) ||
					(name.type === 'JSXMemberExpression' &&
						name.property.name === 'Fragment' &&
						name.object.type === 'JSXIdentifier' &&
						isNamespace(
							name.object as unknown as import('estree').Identifier,
							reactNamespaces,
							'react',
						));
				if (
					isFragment &&
					node.attributes.some(
						(attribute) => attribute.type === 'JSXAttribute' && attribute.name.name === 'ref',
					)
				) {
					report(node, 'React.Fragment ref');
				}
			},
		} as unknown as Rule.RuleListener;
	},
};

function getPropertyName(node: import('estree').MemberExpression): string {
	if (!node.computed && node.property.type === 'Identifier') return node.property.name;
	if (
		node.computed &&
		node.property.type === 'Literal' &&
		typeof node.property.value === 'string'
	) {
		return node.property.value;
	}
	return '';
}

export default rule;
