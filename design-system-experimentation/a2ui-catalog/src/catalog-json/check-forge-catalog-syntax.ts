import type { CatalogJsonDocument } from './catalog-json-document';
import type { JsonObject } from './json-utils';
import type { ForgeCatalogFinding, ForgeCatalogRule } from './validate-forge-catalog';

/**
 * Checks that a generated Forge catalog only uses JSON Schema syntax the Forge compiler supports.
 *
 * The compiler (ConvoAI, `ForgeA2UIComponentCompiler.kt`) is a hand-written walker, not a JSON
 * Schema library. It throws at startup on a prop-level keyword it does not know, so a keyword
 * that slips into the catalog (for example from a Zod `.url()`, which emits `format`) would stop
 * ConvoAI from booting on its next catalog bump. The allowlists below mirror what the ConvoAI
 * team reported on 2026-12-17. Allow a keyword here only once the compiler supports it.
 *
 * - document level: a fixed set of keys;
 * - component level: only `allOf` (the envelope and the component's own branch), `$ref`, `properties`,
 *   `required`, `type` and `description`. The compiler reads only `properties` and `required`,
 *   so any other key would be silently ignored;
 * - prop level: the keyword set below, with `type` a single string, `items` a single schema,
 *   no keyword next to `anyOf` other than `description` and `default`, no nested `allOf`, and
 *   patterns limited to what the compiler can translate.
 *
 * Keywords inside `const`, `enum` and `default` are data, and the keys under `properties` and
 * `$defs` are names, so neither is checked as a keyword.
 */
const MAX_DEPTH = 24;

const DOCUMENT_KEYWORDS = new Set([
	'$schema',
	'$comment',
	'title',
	'description',
	'catalogId',
	'instructions',
	'components',
	'$defs',
]);

/** Keys the generator emits on a component and on each branch of its `allOf`. */
const COMPONENT_KEYWORDS = new Set([
	'allOf',
	'properties',
	'required',
	'type',
	'description',
	'$ref',
]);

const PROP_KEYWORDS = new Set([
	'$ref',
	'additionalProperties',
	'anyOf',
	'const',
	'default',
	'description',
	'enum',
	'items',
	'maxItems',
	'maxLength',
	'maxProperties',
	'maximum',
	'minItems',
	'minLength',
	'minimum',
	'pattern',
	'propertyNames',
	'properties',
	'required',
	'type',
]);

/** Keywords that may sit next to `anyOf`. The compiler never runs any other sibling. */
const ANY_OF_SIBLINGS = new Set(['$ref', 'anyOf', 'default', 'description']);

const PROP_TYPES = new Set(['array', 'boolean', 'integer', 'number', 'object', 'string']);

/** Pieces the compiler cannot translate to a Kotlin regular expression. */
const UNSUPPORTED_PATTERN_PIECES = ['\\s', '\\S', '(?', '\\Q', '[^]', '[[', '[]', '&&'];

/** The one pattern with `\S` the compiler translates specially. */
const NO_WHITESPACE_PATTERN = '^\\S*$';

const isObject = (value: unknown): value is JsonObject =>
	value !== null && typeof value === 'object' && !Array.isArray(value);

const join = (path: string, key: string): string => (path ? `${path}.${key}` : key);

const patternProblem = (pattern: string): string | undefined => {
	if (pattern === NO_WHITESPACE_PATTERN) {
		return undefined;
	}
	const piece = UNSUPPORTED_PATTERN_PIECES.find((candidate) => pattern.includes(candidate));
	if (piece !== undefined) {
		return `pattern uses "${piece}", which the compiler rejects.`;
	}
	const dollar = pattern.indexOf('$');
	if (dollar !== -1 && dollar !== pattern.length - 1) {
		return 'pattern has "$" before its last character; the compiler accepts "$" only at the end.';
	}
	try {
		new RegExp(pattern);
	} catch {
		return 'pattern is not a valid regular expression.';
	}
	return undefined;
};

export const checkForgeCatalogSyntax = (
	catalogJson: CatalogJsonDocument,
): ForgeCatalogFinding[] => {
	const findings: ForgeCatalogFinding[] = [];

	const checkSchema = (component: string, node: unknown, path: string, depth: number): void => {
		const report = (rule: ForgeCatalogRule, message: string): void => {
			findings.push({ component, property: path || '(schema)', rule, message });
		};
		if (depth > MAX_DEPTH) {
			report('unsupported-keyword', 'schema is nested too deeply to check its keywords.');
			return;
		}
		if (!isObject(node)) {
			report('unsupported-keyword', 'schema must be an object, not a boolean or a list.');
			return;
		}

		Object.keys(node).forEach((keyword) => {
			if (!PROP_KEYWORDS.has(keyword)) {
				report(
					'unsupported-keyword',
					keyword === 'allOf'
						? 'allOf is only supported at the top of a component.'
						: `"${keyword}" is not supported by the Forge compiler.`,
				);
			}
		});

		if ('type' in node) {
			const type = node.type;
			if (typeof type !== 'string' || !PROP_TYPES.has(type)) {
				report(
					'unsupported-type',
					`type must be one of ${[...PROP_TYPES].join(', ')}; found ${JSON.stringify(type)}.`,
				);
			}
		}

		if (typeof node.pattern === 'string') {
			const problem = patternProblem(node.pattern);
			if (problem !== undefined) {
				report('unsupported-pattern', problem);
			}
		}

		if (Array.isArray(node.anyOf)) {
			Object.keys(node)
				.filter((keyword) => PROP_KEYWORDS.has(keyword) && !ANY_OF_SIBLINGS.has(keyword))
				.forEach((keyword) => {
					report(
						'unsupported-keyword',
						`"${keyword}" next to anyOf is never validated by the compiler. Put it inside each option.`,
					);
				});
			node.anyOf.forEach((option) => checkSchema(component, option, path, depth + 1));
		}

		if (isObject(node.properties)) {
			Object.entries(node.properties).forEach(([name, child]) =>
				checkSchema(component, child, join(path, name), depth + 1),
			);
		}
		if ('items' in node) {
			if (isObject(node.items)) {
				checkSchema(component, node.items, `${path}[]`, depth + 1);
			} else {
				report('unsupported-keyword', 'items must be a single schema object (no tuple form).');
			}
		}
		if (isObject(node.additionalProperties)) {
			checkSchema(component, node.additionalProperties, `${path}.*`, depth + 1);
		} else if ('additionalProperties' in node && typeof node.additionalProperties !== 'boolean') {
			report('unsupported-keyword', 'additionalProperties must be a boolean or a schema.');
		}
		if ('propertyNames' in node) {
			checkSchema(component, node.propertyNames, `${path}{names}`, depth + 1);
		}
	};

	Object.keys(catalogJson).forEach((key) => {
		if (!DOCUMENT_KEYWORDS.has(key)) {
			findings.push({
				component: '(catalog)',
				property: key,
				rule: 'unsupported-keyword',
				message: `"${key}" is not a supported catalog document key.`,
			});
		}
	});

	Object.entries(catalogJson.$defs ?? {}).forEach(([name, schema]) =>
		checkSchema('$defs', schema, name, 0),
	);

	Object.entries(catalogJson.components).forEach(([component, schema]) => {
		const checkComponentNode = (node: unknown, isBranch: boolean): void => {
			if (!isObject(node)) {
				findings.push({
					component,
					property: '(component)',
					rule: 'unsupported-keyword',
					message: 'component schema must be an object.',
				});
				return;
			}
			Object.keys(node).forEach((keyword) => {
				if (isBranch && keyword === 'allOf') {
					findings.push({
						component,
						property: '(component)',
						rule: 'unsupported-keyword',
						message: 'allOf is only supported at the top of a component.',
					});
				} else if (!COMPONENT_KEYWORDS.has(keyword)) {
					findings.push({
						component,
						property: '(component)',
						rule: 'unsupported-keyword',
						message: `"${keyword}" at component level is ignored by the Forge compiler, which reads only properties and required.`,
					});
				}
			});
			if (isObject(node.properties)) {
				Object.entries(node.properties).forEach(([name, child]) =>
					checkSchema(component, child, name, 0),
				);
			}
			if (Array.isArray(node.allOf)) {
				node.allOf.forEach((branch) => checkComponentNode(branch, true));
			}
		};
		checkComponentNode(schema, false);
	});

	return findings;
};
