import { assertCatalogJsonRefsResolve } from './assert-catalog-json-refs-resolve';
import type { CatalogJsonDocument } from './catalog-json-document';
import { checkForgeCatalogSyntax } from './check-forge-catalog-syntax';
import { jsonPointer } from './json-pointer';
import type { JsonObject, JsonValue } from './json-utils';

/**
 * Validates the generated Forge catalog JSON in one pass. It checks three things, and reports
 * every finding by component and property:
 *
 * - syntax: that only JSON Schema keywords the Forge compiler supports are used;
 * - structure: what a prop may be (bindings, function calls, events, `disabled`);
 * - bounds: that everything a model can send is limited, and event names are identifiers.
 *
 * How the compiler treats the catalog (so the rules below make sense):
 *
 * The Forge compiler in ConvoAI (`ForgeA2UIComponentCompiler.kt`) does not run a JSON Schema
 * validator over this file. It reads each component's `properties` and `required`, resolves local
 * `$ref`s, and derives its own schema for the props a Forge app may send. That derived schema
 * always has `additionalProperties: false`, so a prop that is removed from this catalog is
 * rejected for apps that still send it. The catalog JSON itself does not close components, so
 * JSON Schema alone would call the removal harmless. The backward-compatibility check treats
 * removed props as breaking for this reason. It also throws at startup on any prop-level keyword
 * it does not support, which is what the syntax rules mirror. (Reported by the ConvoAI team on
 * 2026-12-17; it is not verified by anything in this repository.)
 *
 * TODO: emit closed components in the generated catalog so the JSON states the same rule, and
 * add a rule that every Forge component declares it. The compiler would still add its own.
 */
export type ForgeCatalogRule =
	| 'editable-initial-value'
	| 'editable-literal-type'
	| 'event-in-list'
	| 'event-name-pattern'
	| 'function-call-prop'
	| 'interactive-disabled'
	| 'interactive-event'
	| 'missing-limit'
	| 'presentation-binding'
	| 'unsupported-keyword'
	| 'unsupported-pattern'
	| 'unsupported-type';

export type ForgeCatalogFinding = {
	component: string;
	message: string;
	/** Dotted path from the component, e.g. `options[].label`. */
	property: string;
	rule: ForgeCatalogRule;
};

const MAX_DEPTH = 24;

const isObject = (value: unknown): value is JsonObject =>
	value !== null && typeof value === 'object' && !Array.isArray(value);

const resolveNode = (root: JsonValue, node: unknown): JsonObject => {
	let current: unknown = node;
	for (let hop = 0; hop < MAX_DEPTH; hop++) {
		if (isObject(current) && typeof current.$ref === 'string') {
			current = jsonPointer.resolveLocalRef(root, current.$ref);
		} else {
			break;
		}
	}
	return isObject(current) ? current : {};
};

/** Flattens `anyOf` (through `$ref`s) into the concrete alternatives. */
const alternativesOf = (root: JsonValue, node: unknown, depth = 0): JsonObject[] => {
	const resolved = resolveNode(root, node);
	const union = resolved.anyOf;
	if (Array.isArray(union) && depth < MAX_DEPTH) {
		return union.flatMap((alternative) => alternativesOf(root, alternative, depth + 1));
	}
	return [resolved];
};

const propertiesOf = (node: JsonObject): JsonObject =>
	isObject(node.properties) ? node.properties : {};

const requiredOf = (node: JsonObject): string[] =>
	Array.isArray(node.required)
		? node.required.filter((entry): entry is string => typeof entry === 'string')
		: [];

/** Exactly `{ path: string }`, closed. A business object with a `path` key is not a binding. */
const isBinding = (node: JsonObject): boolean => {
	const properties = propertiesOf(node);
	const keys = Object.keys(properties);
	return (
		node.type === 'object' &&
		keys.length === 1 &&
		keys[0] === 'path' &&
		requiredOf(node).includes('path') &&
		node.additionalProperties === false &&
		isObject(properties.path) &&
		properties.path.type === 'string'
	);
};

/** A bare `{ call, args }` or the Action wrapper `{ functionCall: { call, args } }`. */
const isFunctionCall = (node: JsonObject): boolean => {
	const properties = propertiesOf(node);
	return (
		node.type === 'object' &&
		(('call' in properties && 'args' in properties) || 'functionCall' in properties)
	);
};

const isEventAction = (node: JsonObject): boolean =>
	node.type === 'object' && 'event' in propertiesOf(node);

const literalTypesOf = (node: JsonObject): string[] => {
	if (typeof node.type === 'string') {
		return [node.type];
	}
	if ('const' in node) {
		return [node.const === null ? 'null' : typeof node.const];
	}
	if (Array.isArray(node.enum) && node.enum.length > 0) {
		return [...new Set(node.enum.map((entry) => (entry === null ? 'null' : typeof entry)))];
	}
	return [];
};

const matchesLiteralType = (value: JsonValue | undefined, type: string): boolean => {
	if (value === undefined) {
		return false;
	}
	if (type === 'array') {
		return Array.isArray(value);
	}
	if (type === 'null') {
		return value === null;
	}
	if (type === 'object') {
		return isObject(value);
	}
	if (type === 'integer') {
		return Number.isInteger(value);
	}
	return typeof value === type;
};

/**
 * Merges `properties` / `required` across a component's `allOf` branches. A later
 * branch that redeclares a property narrows the earlier one (JSON Schema `allOf`
 * intersects them), so the last declaration is the one validated. This is how a
 * component narrows a shared envelope property such as `accessibility`.
 */
const collectComponent = (
	root: JsonValue,
	schema: JsonObject,
): { properties: Record<string, JsonObject>; required: Set<string> } => {
	const properties: Record<string, JsonObject> = {};
	const required = new Set<string>();
	const visit = (node: unknown, depth: number): void => {
		const resolved = resolveNode(root, node);
		Object.entries(propertiesOf(resolved)).forEach(([name, value]) => {
			properties[name] = isObject(value) ? value : {};
		});
		requiredOf(resolved).forEach((name) => required.add(name));
		if (Array.isArray(resolved.allOf) && depth < MAX_DEPTH) {
			resolved.allOf.forEach((branch) => visit(branch, depth + 1));
		}
	};
	visit(schema, 0);
	return { properties, required };
};

const join = (path: string, key: string): string => (path ? `${path}.${key}` : key);

/** Props every component shares. They are the same across catalogs and are not Forge-owned. */
const ENVELOPE_PROPERTIES = new Set(['id', 'component']);

/** The catalog allows `type` only as a single string; the syntax rules reject any other form. */
const typesOf = (node: JsonObject): string[] => (typeof node.type === 'string' ? [node.type] : []);

const isFixedValue = (node: JsonObject): boolean =>
	'const' in node || (Array.isArray(node.enum) && node.enum.length > 0);

const hasBound = (node: JsonObject, keywords: string[]): boolean =>
	keywords.some((keyword) => typeof node[keyword] === 'number');

/** Characters an event name must never accept: it names a handler, so no path or punctuation. */
const FORBIDDEN_NAME_SAMPLES = ['a/b', 'a.b', 'a-b', 'a b', 'a\nb', '<a>', '../a'];

/** True when `pattern` is anchored at both ends and rejects every forbidden sample. */
const isStrictNamePattern = (pattern: unknown): boolean => {
	if (typeof pattern !== 'string' || !pattern.startsWith('^') || !pattern.endsWith('$')) {
		return false;
	}
	try {
		const regex = new RegExp(pattern);
		return FORBIDDEN_NAME_SAMPLES.every((sample) => !regex.test(sample));
	} catch {
		return false;
	}
};

// ---- Structure ----

/**
 * The rules, in plain words (the check only looks at the shape of the schema):
 *
 * 1. Labels, text and starting values must be plain values: a string, a number or
 *    true/false. They may not point at data (`{ "path": "/x" }`) or call a function
 *    (`functionCall`). The only exceptions are the fields in rules 2 and 3.
 * 2. A field that is allowed to point at data (for example `value`) must also accept
 *    exactly one ordinary type, and it must have a starting value: either it is
 *    required, or it has a `default` of that type.
 * 3. A component is "interactive" if it has such a field or any event, including an
 *    event nested on a button in a list. An interactive component needs a `disabled`
 *    prop (true/false or `{ "path": ... }`) and at least one event. A component with
 *    neither is read-only and needs no `disabled` or event.
 * 4. Every event prop looks like `{ event: { name, context? } }`. It may sit next to a
 *    `functionCall` option in the same union, but nothing else. A prop that only
 *    offers `functionCall` is rejected. A component may have several event props; each
 *    is checked on its own.
 * 5. An event never sits inside a list item (`items[].action`) or a map value. Hosts wire a fixed, named
 *    top-level action prop, so a dynamic list of actions has nothing to bind to.
 * 6. A plain data object that happens to contain a `path` key is fine. A data pointer
 *    is exactly `{ path: string }` and nothing more.
 */
const checkStructure = (
	catalogJson: CatalogJsonDocument,
	root: JsonValue,
): ForgeCatalogFinding[] => {
	const findings: ForgeCatalogFinding[] = [];

	/** True when an `{ event }` action is this node or nested under it. */
	const schemaContainsEvent = (node: unknown, depth = 0): boolean => {
		if (depth > MAX_DEPTH) {
			return false;
		}
		return alternativesOf(root, node).some((alternative) => {
			if (isEventAction(alternative)) {
				return true;
			}
			const nested = [
				...Object.values(propertiesOf(alternative)),
				...(alternative.items !== undefined ? [alternative.items] : []),
				...(isObject(alternative.additionalProperties) ? [alternative.additionalProperties] : []),
				...(Array.isArray(alternative.allOf) ? alternative.allOf : []),
			];
			return nested.some((child) => schemaContainsEvent(child, depth + 1));
		});
	};

	Object.entries(catalogJson.components).forEach(([component, schema]) => {
		const report = (property: string, rule: ForgeCatalogRule, message: string): void => {
			findings.push({ component, property, rule, message });
		};

		/**
		 * Reports an event that is not exactly one { event: { name: string, context?: object } }
		 * branch, optionally next to a functionCall branch. It runs for every event the walk
		 * reaches, so an event nested in an array item is checked like a top-level prop.
		 */
		const checkEventShape = (path: string, alternatives: JsonObject[]): void => {
			const eventBranches = alternatives.filter(isEventAction);
			const foreign = alternatives.filter(
				(alternative) => !isEventAction(alternative) && !isFunctionCall(alternative),
			);
			const action = eventBranches[0];
			const eventProperties = action
				? propertiesOf(resolveNode(root, propertiesOf(action).event))
				: {};
			const standard =
				eventBranches.length === 1 &&
				foreign.length === 0 &&
				action !== undefined &&
				Object.keys(propertiesOf(action)).length === 1 &&
				requiredOf(action).includes('event') &&
				action.additionalProperties === false &&
				isObject(eventProperties.name) &&
				eventProperties.name.type === 'string' &&
				(eventProperties.context === undefined ||
					resolveNode(root, eventProperties.context).type === 'object');
			if (!standard) {
				report(
					path,
					'interactive-event',
					'Unsupported event shape. Expected an Action union containing exactly one { event: { name: string, context?: object } } branch (a functionCall branch is allowed).',
				);
			}
		};

		/**
		 * Rules 1 and 6: reports every binding / functionCall reachable below `node`. A binding
		 * at the root of an allowed property is the permitted editable/disabled path. A
		 * functionCall next to an event branch is the standard Action union and is allowed.
		 */
		const walk = (
			node: unknown,
			path: string,
			depth: number,
			options: { allowRootBinding: boolean; eventOwned: boolean },
		): void => {
			if (depth > MAX_DEPTH) {
				return;
			}
			const alternatives = alternativesOf(root, node);
			const hasBinding = alternatives.some(isBinding);
			const hasFunctionCall = alternatives.some(isFunctionCall);
			if (hasBinding && !(depth === 0 && options.allowRootBinding)) {
				report(
					path,
					'presentation-binding',
					`Accepts a { path } binding${
						hasFunctionCall ? ' and a functionCall' : ''
					}. Presentation and initial values must be literal JSON.`,
				);
			} else if (hasFunctionCall && !options.eventOwned && !alternatives.some(isEventAction)) {
				report(
					path,
					'function-call-prop',
					'Accepts a raw functionCall. functionCall routing is not exposed as a Forge prop.',
				);
			}
			if (alternatives.some(isEventAction)) {
				if (path.includes('[]') || path.includes('.*')) {
					report(
						path,
						'event-in-list',
						'An event inside a list item or a map value is not supported. Use a named top-level action prop, such as onConfirm.',
					);
				}
				checkEventShape(path, alternatives);
			}
			alternatives.forEach((alternative) => {
				if (isEventAction(alternative) || isBinding(alternative) || isFunctionCall(alternative)) {
					return;
				}
				const children = { allowRootBinding: false, eventOwned: options.eventOwned };
				Object.entries(propertiesOf(alternative)).forEach(([key, child]) =>
					walk(child, join(path, key), depth + 1, children),
				);
				if (alternative.items !== undefined) {
					walk(alternative.items, `${path}[]`, depth + 1, children);
				}
				if (isObject(alternative.additionalProperties)) {
					walk(alternative.additionalProperties, `${path}.*`, depth + 1, children);
				}
				if (Array.isArray(alternative.allOf)) {
					alternative.allOf.forEach((branch) => walk(branch, path, depth + 1, options));
				}
			});
		};

		const { properties, required } = collectComponent(root, schema);
		const names = Object.keys(properties);

		const isBindingCapable = (name: string): boolean =>
			alternativesOf(root, properties[name]).some(isBinding);
		const eventProps = names.filter((name) =>
			alternativesOf(root, properties[name]).some(isEventAction),
		);
		// A `default` may sit beside a `$ref` (the property) or on the `$ref` target.
		const defaultOf = (name: string): JsonValue | undefined => {
			const own = properties[name];
			if (own !== undefined && 'default' in own) {
				return own.default;
			}
			return resolveNode(root, own).default;
		};
		const hasDefault = (name: string): boolean =>
			'default' in properties[name]! || 'default' in resolveNode(root, properties[name]);

		// Rules 2 and 3: fields that can point at data make the component interactive.
		// An event nested on a button counts too, so that button's panel can bind `disabled`.
		const bindingFields = names.filter((name) => name !== 'disabled' && isBindingCapable(name));
		const nestedEventProps = names.filter(
			(name) => !eventProps.includes(name) && schemaContainsEvent(properties[name]!),
		);
		const interactive =
			bindingFields.length > 0 || eventProps.length > 0 || nestedEventProps.length > 0;

		bindingFields.forEach((name) => {
			const literalTypes = [
				...new Set(
					alternativesOf(root, properties[name])
						.filter((alternative) => !isBinding(alternative) && !isFunctionCall(alternative))
						.flatMap(literalTypesOf),
				),
			];
			if (literalTypes.length !== 1) {
				report(
					name,
					'editable-literal-type',
					`Binding-capable field must accept exactly one literal type next to its { path } binding; found ${
						literalTypes.length === 0 ? 'none' : literalTypes.join(', ')
					}.`,
				);
			} else if (hasDefault(name) && !matchesLiteralType(defaultOf(name), literalTypes[0]!)) {
				report(
					name,
					'editable-initial-value',
					`default is not a ${literalTypes[0]}. A starting value must match the field's literal type.`,
				);
			} else if (!required.has(name) && !hasDefault(name)) {
				report(
					name,
					'editable-initial-value',
					'Binding-capable field has no starting value. Make it required or give it a default of its literal type, or make it literal.',
				);
			}
		});

		names.forEach((name) =>
			walk(properties[name], name, 0, {
				allowRootBinding: bindingFields.includes(name) || (interactive && name === 'disabled'),
				eventOwned: eventProps.includes(name) || (interactive && name === 'disabled'),
			}),
		);

		if (!interactive) {
			return;
		}

		// Rule 3: interactive components need `disabled` as a boolean or `{ path }`.
		if (properties.disabled === undefined) {
			report(
				'disabled',
				'interactive-disabled',
				'Interactive component has no disabled prop. Add disabled as a boolean or { path } binding.',
			);
		} else {
			const alternatives = alternativesOf(root, properties.disabled);
			const hasBoolean = alternatives.some((alternative) => alternative.type === 'boolean');
			const hasBinding = alternatives.some(isBinding);
			const hasOther = alternatives.some(
				(alternative) => alternative.type !== 'boolean' && !isBinding(alternative),
			);
			if (!hasBoolean || !hasBinding || hasOther) {
				report(
					'disabled',
					'interactive-disabled',
					'disabled must accept exactly a literal boolean and a { path } binding (DynamicBoolean) with no other alternative.',
				);
			}
		}

		// Rules 3 and 4: at least one event, and each event prop is checked on its own.
		// The number of event props is not limited.
		if (eventProps.length === 0 && nestedEventProps.length === 0) {
			report(
				'(event)',
				'interactive-event',
				'Interactive component (it has a binding-capable field or an event) has no event. Add an { event: { name, context? } } action prop.',
			);
		}
	});

	return findings;
};

// ---- Bounds ----

/**
 * Checks that every Forge component bounds what a model can send:
 *
 * 1. A string has `maxLength`, unless it is an `enum` or `const`.
 * 2. An array has `maxItems`.
 * 3. A number or integer has both a lower and an upper bound.
 * 4. An object that accepts extra keys (`additionalProperties` is anything but an explicit
 *    `false`, including absent) has `maxProperties`.
 *
 * 5. An event's `name` has an anchored `pattern` that rejects `/`, `.`, `-`, spaces and
 *    markup. The name becomes a handler name, so it must be an identifier.
 *
 * A schema with no `type` and no object keywords (for example the `{}` in `items: {}`) is not checked.
 * It has no shape the rule can bound.
 */
const checkBounds = (catalogJson: CatalogJsonDocument, root: JsonValue): ForgeCatalogFinding[] => {
	const findings: ForgeCatalogFinding[] = [];

	Object.entries(catalogJson.components).forEach(([component, schema]) => {
		const seen = new Set<string>();
		const report = (property: string, rule: ForgeCatalogRule, message: string): void => {
			const key = `${property}|${rule}|${message}`;
			if (!seen.has(key)) {
				seen.add(key);
				findings.push({
					component,
					property,
					rule,
					message,
				});
			}
		};

		const visit = (node: unknown, path: string, depth: number): void => {
			if (depth > MAX_DEPTH) {
				report(path, 'missing-limit', 'schema is nested too deeply to check its limits.');
				return;
			}
			const resolved = resolveNode(root, node);
			const types = typesOf(resolved);
			// A schema with object keywords but no `type` is still an object.
			const isObjectLike =
				types.includes('object') ||
				(types.length === 0 &&
					(resolved.additionalProperties !== undefined || isObject(resolved.properties)));

			if (
				types.includes('string') &&
				!isFixedValue(resolved) &&
				!hasBound(resolved, ['maxLength'])
			) {
				report(path, 'missing-limit', 'string has no maxLength.');
			}
			if (types.includes('array')) {
				if (!hasBound(resolved, ['maxItems'])) {
					report(path, 'missing-limit', 'array has no maxItems.');
				}
				if (resolved.items !== undefined) {
					visit(resolved.items, `${path}[]`, depth + 1);
				}
			}
			if (
				(types.includes('number') || types.includes('integer')) &&
				!isFixedValue(resolved) &&
				!(hasBound(resolved, ['minimum']) && hasBound(resolved, ['maximum']))
			) {
				report(path, 'missing-limit', 'number has no minimum and maximum.');
			}
			if (isObject(resolved.properties) && 'event' in resolved.properties) {
				const eventSchema = resolveNode(root, resolved.properties.event);
				const nameSchema = resolveNode(root, propertiesOf(eventSchema).name);
				if (!isStrictNamePattern(nameSchema.pattern)) {
					report(
						join(path, 'event.name'),
						'event-name-pattern',
						'event name needs an anchored pattern that allows only identifier characters.',
					);
				}
			}
			if (isObjectLike) {
				const extra = resolved.additionalProperties;
				// JSON Schema leaves an object open unless `additionalProperties` is explicitly false.
				// The component's own top-level schema is the shared envelope and is not checked.
				const isOpen = path !== '' && extra !== false;
				if (isOpen && !hasBound(resolved, ['maxProperties'])) {
					report(path, 'missing-limit', 'object accepts any extra keys and has no maxProperties.');
				}
				if (isObject(extra)) {
					visit(extra, `${path}.*`, depth + 1);
				}
			}

			if (isObject(resolved.properties)) {
				Object.entries(resolved.properties).forEach(([name, child]) => {
					if (path !== '' || !ENVELOPE_PROPERTIES.has(name)) {
						visit(child, join(path, name), depth + 1);
					}
				});
			}
			['anyOf', 'allOf'].forEach((keyword) => {
				const branches = resolved[keyword];
				if (Array.isArray(branches)) {
					branches.forEach((branch) => visit(branch, path, depth + 1));
				}
			});
		};

		visit(schema, '', 0);
	});

	return findings;
};

/** Validates every component of a generated Forge catalog. An empty result means it passes. */
export const validateForgeCatalog = (catalogJson: CatalogJsonDocument): ForgeCatalogFinding[] => {
	assertCatalogJsonRefsResolve(catalogJson);
	const root = catalogJson as unknown as JsonValue;
	return [
		...checkForgeCatalogSyntax(catalogJson),
		...checkStructure(catalogJson, root),
		...checkBounds(catalogJson, root),
	];
};
