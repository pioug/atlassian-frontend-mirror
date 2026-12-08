import { assertCatalogJsonRefsResolve } from './assert-catalog-json-refs-resolve';
import type { CatalogJsonDocument } from './catalog-json-document';
import { jsonPointer } from './json-pointer';
import type { JsonObject, JsonValue } from './json-utils';

/** Checks generated Forge component schemas and reports findings by component and property. */
export type ForgeAdmissionRule =
	| 'editable-initial-value'
	| 'editable-literal-type'
	| 'function-call-prop'
	| 'interactive-disabled'
	| 'interactive-event'
	| 'presentation-binding';

export type ForgeAdmissionFinding = {
	component: string;
	message: string;
	/** Dotted path from the component, e.g. `options[].label`. */
	property: string;
	rule: ForgeAdmissionRule;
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

/** Flattens `anyOf`/`oneOf` (through `$ref`s) into the concrete alternatives. */
const alternativesOf = (root: JsonValue, node: unknown, depth = 0): JsonObject[] => {
	const resolved = resolveNode(root, node);
	const union = resolved.anyOf ?? resolved.oneOf;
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
	if (Array.isArray(node.type)) {
		return node.type.filter((entry): entry is string => typeof entry === 'string');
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
 * 5. A plain data object that happens to contain a `path` key is fine. A data pointer
 *    is exactly `{ path: string }` and nothing more.
 */
export const validateForgeCatalogAdmission = (
	catalogJson: CatalogJsonDocument,
): ForgeAdmissionFinding[] => {
	assertCatalogJsonRefsResolve(catalogJson);
	const root = catalogJson as unknown as JsonValue;
	const findings: ForgeAdmissionFinding[] = [];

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
				...(Array.isArray(alternative.allOf) ? alternative.allOf : []),
			];
			return nested.some((child) => schemaContainsEvent(child, depth + 1));
		});
	};

	Object.entries(catalogJson.components).forEach(([component, schema]) => {
		const report = (property: string, rule: ForgeAdmissionRule, message: string): void => {
			findings.push({ component, property, rule, message });
		};

		/**
		 * Reports every binding / functionCall reachable below `node`. A binding at
		 * the root of an allowed property is the permitted editable/disabled path.
		 */
		// Rule 1 (and 5): find pointers and functionCalls that are not allowed.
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
			} else if (hasFunctionCall && !options.eventOwned) {
				report(
					path,
					'function-call-prop',
					'Accepts a raw functionCall. functionCall routing is not exposed as a Forge prop.',
				);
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
		eventProps.forEach((name) => {
			const alternatives = alternativesOf(root, properties[name]);
			const eventBranches = alternatives.filter(isEventAction);
			// A raw Action union is one event branch, optionally with the compatible
			// functionCall branch. That structure is separate from how many event props
			// a component has.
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
					name,
					'interactive-event',
					'Unsupported event shape. Expected an Action union containing exactly one { event: { name: string, context?: object } } branch (a functionCall branch is allowed).',
				);
			}
		});
	});

	return findings;
};
