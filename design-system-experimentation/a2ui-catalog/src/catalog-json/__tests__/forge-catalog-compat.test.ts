import { execFileSync } from 'child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

import { buildCatalogJson } from '../build-catalog-json';
import { CATALOG_DEFINITIONS } from '../catalog-definitions';
import type { CatalogJsonDocument } from '../catalog-json-document';
import { jsonPointer } from '../json-pointer';
import type { JsonObject, JsonValue } from '../json-utils';

/**
 * Compares a previous version of a Forge catalog with the current one and lists every change
 * that could make a message that was valid before invalid now. It runs against the catalog at
 * the merge-base with master, so a pull request cannot break the hosts and Forge apps that
 * already depend on the catalog.
 *
 * Breaking: a removed or renamed component or prop, a narrowed type, a prop that becomes
 * required, a removed enum or `const` value, a `const` added or removed, a dropped `anyOf`
 * option, a tightened limit, a pattern added or changed, an object that stops accepting extra
 * keys, a prop newly declared on an object that accepted any extra key, and a changed
 * `catalogId`. Allowed: a new component, a new optional prop, a new enum
 * value, a looser limit, a removed pattern, and edits to `description`, `title` and `default`.
 *
 * A removed prop is breaking even though JSON Schema would accept old messages: the Forge
 * compiler builds its own schema for each component with `additionalProperties: false` (see
 * `validate-forge-catalog.ts`). Adding or removing `const` changes how it classifies a prop.
 *
 * It models only the keywords the Forge catalog allows (see `check-forge-catalog-syntax.ts`).
 * `$ref`s are resolved on both sides, so an edit to a shared definition, or to an `anyOf` option
 * that another prop points at by index, is reported on every prop it reaches. An old `anyOf`
 * option must be accepted by one single new option, so a rewrite that splits one option into
 * several covering ones is reported even though it is equivalent.
 */
type ForgeCompatFinding = {
	component: string;
	message: string;
	/** Dotted path from the component, for example `options[].label`. */
	property: string;
	/** Short stable code for the kind of change, for example `prop-removed`. */
	reason: string;
};

type Finding = Omit<ForgeCompatFinding, 'component'>;

type Context = {
	newRoot: JsonValue;
	oldRoot: JsonValue;
	out: Finding[];
};

const MAX_DEPTH = 24;

const isObject = (value: unknown): value is JsonObject =>
	value !== null && typeof value === 'object' && !Array.isArray(value);

const joinPath = (path: string, key: string): string => (path ? `${path}.${key}` : key);

const deepEqual = (a: JsonValue | undefined, b: JsonValue | undefined): boolean =>
	JSON.stringify(a) === JSON.stringify(b);

/**
 * Follows `$ref`s, merging sibling keywords over the target (the way the compiler does), so the
 * result has no `$ref`. Nested `$ref`s are resolved when their node is visited.
 */
const resolveRefs = (root: JsonValue, node: unknown, depth = 0): JsonObject => {
	if (!isObject(node)) {
		return {};
	}
	if (typeof node.$ref !== 'string' || depth > MAX_DEPTH) {
		return node;
	}
	const { $ref, ...siblings } = node;
	return { ...resolveRefs(root, jsonPointer.resolveLocalRef(root, $ref), depth + 1), ...siblings };
};

/** Flattens `anyOf` (through `$ref`s) into the concrete options. */
const optionsOf = (root: JsonValue, node: unknown, depth = 0): JsonObject[] => {
	const resolved = resolveRefs(root, node);
	if (Array.isArray(resolved.anyOf) && depth < MAX_DEPTH) {
		return resolved.anyOf.flatMap((option) => optionsOf(root, option, depth + 1));
	}
	return [resolved];
};

const matchesType = (value: JsonValue, type: string): boolean => {
	if (type === 'array') {
		return Array.isArray(value);
	}
	if (type === 'object') {
		return isObject(value);
	}
	if (type === 'integer') {
		return Number.isInteger(value);
	}
	return typeof value === type;
};

/** True when `value` is allowed by the const, enum and type of `node`. */
const valueAccepted = (node: JsonObject, value: JsonValue): boolean =>
	(!('const' in node) || deepEqual(node.const, value)) &&
	(!Array.isArray(node.enum) || node.enum.some((entry) => deepEqual(entry, value))) &&
	(typeof node.type !== 'string' || matchesType(value, node.type));

/** Keywords that tighten when raised, with the value that means "no limit". */
const LOWER_BOUNDS: Array<[string, number]> = [
	['minLength', 0],
	['minItems', 0],
	['minimum', -Infinity],
];
/** Keywords that tighten when lowered. */
const UPPER_BOUNDS = ['maxLength', 'maxItems', 'maximum', 'maxProperties'];

const numberOr = (value: unknown, fallback: number): number =>
	typeof value === 'number' ? value : fallback;

/** An old schema is accepted when one new option accepts each of its options. */
const compareNode = (
	context: Context,
	oldNode: unknown,
	newNode: unknown,
	path: string,
	depth: number,
): void => {
	if (depth > MAX_DEPTH) {
		context.out.push({
			message: 'schema is nested too deeply to compare.',
			property: path,
			reason: 'too-deep',
		});
		return;
	}
	const oldOptions = optionsOf(context.oldRoot, oldNode);
	const newOptions = optionsOf(context.newRoot, newNode);

	oldOptions.forEach((oldOption, index) => {
		const attempts = newOptions.map((newOption) => {
			const attempt: Context = { ...context, out: [] };
			compareLeaf(attempt, oldOption, newOption, path, depth);
			return attempt.out;
		});
		if (attempts.some((findings) => findings.length === 0)) {
			return;
		}
		// Report the changes to the new option of the same type that came closest, so the path says
		// what changed. With no option of that type, the old option was dropped.
		const sameType = attempts.filter((_findings, at) => newOptions[at]!.type === oldOption.type);
		if (sameType.length > 0) {
			context.out.push(
				...sameType.reduce((best, findings) => (findings.length < best.length ? findings : best)),
			);
		} else if (oldOptions.length > 1) {
			context.out.push({
				message: `anyOf option ${index} is no longer accepted by any option.`,
				property: path,
				reason: 'option-dropped',
			});
		} else {
			context.out.push(...(attempts[0] ?? []));
		}
	});
};

const compareLeaf = (
	context: Context,
	oldLeaf: JsonObject,
	newLeaf: JsonObject,
	path: string,
	depth: number,
): void => {
	const report = (reason: string, message: string, property = path): void => {
		context.out.push({ message, property, reason });
	};

	// const and enum
	const oldHasConst = 'const' in oldLeaf;
	const newHasConst = 'const' in newLeaf;
	if (oldHasConst !== newHasConst) {
		report(
			'const-changed',
			`const was ${newHasConst ? 'added' : 'removed'}; the compiler treats a const prop as fixed by the platform.`,
		);
	}
	const oldValues = oldHasConst
		? [oldLeaf.const!]
		: Array.isArray(oldLeaf.enum)
			? oldLeaf.enum
			: undefined;
	if (oldValues !== undefined) {
		oldValues
			.filter((value) => !valueAccepted(newLeaf, value))
			.forEach((value) =>
				report('value-rejected', `${JSON.stringify(value)} is no longer accepted.`),
			);
	} else if (newHasConst || Array.isArray(newLeaf.enum)) {
		report('enum-added', 'the value is now restricted to a const or an enum.');
	}

	// type
	const oldType = oldLeaf.type;
	const newType = newLeaf.type;
	if (
		(oldType !== undefined && typeof oldType !== 'string') ||
		(newType !== undefined && typeof newType !== 'string')
	) {
		report('type-form', 'type is not a single string, so it cannot be compared.');
		return;
	}
	if (oldType !== undefined && newType !== undefined && oldType !== newType) {
		if (!(oldType === 'integer' && newType === 'number')) {
			report('type-changed', `type changed from ${oldType} to ${newType}.`);
			return;
		}
	} else if (oldType === undefined && newType !== undefined && oldValues === undefined) {
		report('type-narrowed', `type ${newType} was added to a schema that had none.`);
	}

	// limits
	LOWER_BOUNDS.forEach(([keyword, unbounded]) => {
		const before = numberOr(oldLeaf[keyword], unbounded);
		const after = numberOr(newLeaf[keyword], unbounded);
		if (after > before) {
			report(`${keyword}-tightened`, `${keyword} changed from ${before} to ${after}.`);
		}
	});
	UPPER_BOUNDS.forEach((keyword) => {
		const before = numberOr(oldLeaf[keyword], Infinity);
		const after = numberOr(newLeaf[keyword], Infinity);
		if (after < before) {
			report(
				`${keyword}-tightened`,
				`${keyword} changed from ${before === Infinity ? 'unbounded' : before} to ${after}.`,
			);
		}
	});

	// A removed pattern loosens; a changed one cannot be proven safe.
	if (newLeaf.pattern !== undefined && newLeaf.pattern !== oldLeaf.pattern) {
		report(
			oldLeaf.pattern === undefined ? 'pattern-added' : 'pattern-changed',
			`pattern is now ${String(newLeaf.pattern)} (was ${String(oldLeaf.pattern ?? 'none')}).`,
		);
	}

	// items
	if (isObject(newLeaf.items) && Object.keys(newLeaf.items).length > 0) {
		compareNode(
			context,
			isObject(oldLeaf.items) ? oldLeaf.items : {},
			newLeaf.items,
			`${path}[]`,
			depth + 1,
		);
	}

	// object keywords
	const oldProperties = isObject(oldLeaf.properties) ? oldLeaf.properties : {};
	const newProperties = isObject(newLeaf.properties) ? newLeaf.properties : {};
	Object.keys(oldProperties).forEach((name) => {
		if (name in newProperties) {
			compareNode(
				context,
				oldProperties[name],
				newProperties[name],
				joinPath(path, name),
				depth + 1,
			);
		} else {
			report(
				'prop-removed',
				`${joinPath(path, name)} was removed or renamed; apps that still send it are rejected.`,
				joinPath(path, name),
			);
		}
	});
	// A prop newly declared on an object that already accepted extra keys constrains values that
	// old messages could send under that name, so it is held to what extra keys used to allow.
	if (oldLeaf.additionalProperties !== false) {
		const oldExtraSchema = isObject(oldLeaf.additionalProperties)
			? oldLeaf.additionalProperties
			: {};
		Object.keys(newProperties)
			.filter((name) => !(name in oldProperties))
			.forEach((name) =>
				compareNode(context, oldExtraSchema, newProperties[name], joinPath(path, name), depth + 1),
			);
	}
	const oldRequired = new Set(Array.isArray(oldLeaf.required) ? oldLeaf.required : []);
	(Array.isArray(newLeaf.required) ? newLeaf.required : [])
		.filter((name) => !oldRequired.has(name))
		.forEach((name) =>
			report(
				'required-added',
				`${joinPath(path, String(name))} is now required.`,
				joinPath(path, String(name)),
			),
		);

	const oldExtra = oldLeaf.additionalProperties;
	const newExtra = newLeaf.additionalProperties;
	if (newExtra === false) {
		if (oldExtra !== false) {
			report('additional-properties-closed', 'extra keys were accepted and now are not.');
		}
	} else if (isObject(newExtra) && Object.keys(newExtra).length > 0 && oldExtra !== false) {
		compareNode(context, isObject(oldExtra) ? oldExtra : {}, newExtra, `${path}.*`, depth + 1);
	}
	if (newLeaf.propertyNames !== undefined) {
		compareNode(
			context,
			oldLeaf.propertyNames ?? {},
			newLeaf.propertyNames,
			`${path}{names}`,
			depth + 1,
		);
	}
};

/** A component's props and required list, merged across its `allOf` branches. */
const flatten = (
	root: JsonValue,
	schema: unknown,
): { properties: Record<string, JsonValue>; required: Set<string> } => {
	const properties: Record<string, JsonValue> = {};
	const required = new Set<string>();
	const visit = (node: unknown, depth: number): void => {
		const resolved = resolveRefs(root, node);
		Object.assign(properties, isObject(resolved.properties) ? resolved.properties : {});
		(Array.isArray(resolved.required) ? resolved.required : []).forEach((name) => {
			required.add(String(name));
		});
		if (Array.isArray(resolved.allOf) && depth < MAX_DEPTH) {
			resolved.allOf.forEach((branch) => visit(branch, depth + 1));
		}
	};
	visit(schema, 0);
	return { properties, required };
};

/** Lists every change from `previous` to `current` that can break a message valid before. */
const compareForgeCatalogs = (
	previous: CatalogJsonDocument,
	current: CatalogJsonDocument,
): ForgeCompatFinding[] => {
	const findings: ForgeCompatFinding[] = [];
	const oldRoot = previous as unknown as JsonValue;
	const newRoot = current as unknown as JsonValue;

	if (previous.catalogId !== current.catalogId) {
		findings.push({
			component: '(catalog)',
			property: 'catalogId',
			reason: 'catalog-id-changed',
			message: `catalogId changed from ${previous.catalogId} to ${current.catalogId}; stored messages name the old id.`,
		});
	}

	Object.entries(previous.components).forEach(([component, oldSchema]) => {
		const newSchema = current.components[component];
		if (newSchema === undefined) {
			findings.push({
				component,
				property: '(component)',
				reason: 'component-removed',
				message: 'the component was removed or renamed.',
			});
			return;
		}
		const before = flatten(oldRoot, oldSchema);
		const after = flatten(newRoot, newSchema);
		const context: Context = { oldRoot, newRoot, out: [] };

		Object.keys(before.properties).forEach((name) => {
			if (name in after.properties) {
				compareNode(context, before.properties[name], after.properties[name], name, 0);
			} else {
				context.out.push({
					message: 'the prop was removed or renamed; apps that still send it are rejected.',
					property: name,
					reason: 'prop-removed',
				});
			}
		});
		after.required.forEach((name) => {
			if (!before.required.has(name)) {
				context.out.push({
					message: 'the prop is now required.',
					property: name,
					reason: 'required-added',
				});
			}
		});

		context.out.forEach((finding) => findings.push({ ...finding, component }));
	});

	return findings;
};
/**
 * The catalogs as they were at the merge-base with `origin/master`: the previous merged version
 * that a pull request is compared against. Nothing here fetches or writes; if the ref or its
 * history is missing (a shallow clone, a branch with no `origin/master`), it says so instead of
 * guessing, and the caller decides whether that is a skip (local) or a failure (CI).
 */
type BaselineCatalogs =
	| {
			/** Catalog JSON by slug, for every directory under `catalogs/` at the merge-base. */
			catalogs: Record<string, CatalogJsonDocument>;
			mergeBase: string;
			status: 'ok';
	  }
	| { reason: string; status: 'unavailable' };

const BASE_REF = 'origin/master';

const readBaselineCatalogs = (packageRoot: string): BaselineCatalogs => {
	const git = (...args: string[]): string =>
		// oxlint-disable-next-line @atlaskit/platform/no-subprocess-in-tests -- MAGMA-9461
		execFileSync('git', args, {
			cwd: packageRoot,
			encoding: 'utf8',
			maxBuffer: 32 * 1024 * 1024,
			stdio: ['ignore', 'pipe', 'pipe'],
			timeout: 30000,
			// Never fetch missing blobs from a partial clone's remote.
			env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
		});

	try {
		git('rev-parse', '--verify', '--quiet', `${BASE_REF}^{commit}`);
	} catch {
		return { status: 'unavailable', reason: `${BASE_REF} is not available in this clone.` };
	}

	let mergeBase: string;
	try {
		mergeBase = git('merge-base', BASE_REF, 'HEAD').trim();
	} catch {
		return {
			status: 'unavailable',
			reason: `no merge-base between ${BASE_REF} and HEAD (a shallow clone?).`,
		};
	}

	try {
		const slugs = git('ls-tree', '-d', '--name-only', mergeBase, 'catalogs/')
			.split('\n')
			.filter(Boolean)
			.map((entry) => entry.slice(entry.lastIndexOf('/') + 1));
		const catalogs: Record<string, CatalogJsonDocument> = {};
		slugs.forEach((slug) => {
			catalogs[slug] = JSON.parse(
				git('show', `${mergeBase}:./catalogs/${slug}/catalog.json`),
			) as CatalogJsonDocument;
		});
		return { status: 'ok', mergeBase, catalogs };
	} catch (error) {
		return {
			status: 'unavailable',
			reason: `could not read catalogs at ${mergeBase}: ${(error as Error).message.split('\n')[0]}`,
		};
	}
};

const packageRoot = resolve(__dirname, '../../..');

/** Forge catalogs are found from the definitions, never from changed files. */
const forgeDefinitions = CATALOG_DEFINITIONS.filter(
	({ catalogId, slug }) => /forge/i.test(catalogId) || /forge/i.test(slug),
);

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** `reason@component.property` for each finding, which is what the tests below assert on. */
const summary = (findings: ForgeCompatFinding[]): string[] =>
	findings.map(({ component, property, reason }) => `${reason}@${component}.${property}`);

describe('compareForgeCatalogs', () => {
	describe('on small catalogs', () => {
		const catalog = (components: Record<string, JsonObject>, catalogId = 'fixture/v1') =>
			({
				$comment: 'fixture',
				$schema: 'https://json-schema.org/draft/2019-09/schema',
				catalogId,
				title: 'Fixture',
				description: 'Fixture',
				instructions: 'Fixture',
				components,
				$defs: {},
			}) as unknown as CatalogJsonDocument;

		const panel = (properties: JsonObject, required: string[] = []): JsonObject => ({
			allOf: [
				{ type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
				{
					properties: { component: { const: 'Panel' }, ...properties },
					required: ['component', ...required],
				},
			],
		});

		const compare = (before: JsonObject, after: JsonObject): string[] =>
			summary(compareForgeCatalogs(catalog({ Panel: before }), catalog({ Panel: after })));

		const text = (extra: JsonObject = {}): JsonObject => ({
			type: 'string',
			maxLength: 10,
			...extra,
		});

		describe('allows', () => {
			it('no change, a new component, a new optional prop and edits to descriptions', () => {
				const before = catalog({ Panel: panel({ title: text() }) });
				expect(compareForgeCatalogs(before, clone(before))).toEqual([]);
				expect(
					compareForgeCatalogs(
						before,
						catalog({
							Panel: panel({ title: text({ description: 'A title' }), subtitle: text() }),
							Other: panel({}),
						}),
					),
				).toEqual([]);
			});

			it('a new enum value, looser limits, a removed pattern and a required prop that becomes optional', () => {
				expect(
					compare(
						panel(
							{
								status: text({ enum: ['a', 'b'] }),
								label: text({ minLength: 2, pattern: '^[a-z]+$' }),
								count: { type: 'integer', minimum: 1, maximum: 5 },
								list: { type: 'array', minItems: 1, maxItems: 2, items: text() },
								name: text(),
							},
							['name'],
						),
						panel({
							status: text({ enum: ['a', 'b', 'c'] }),
							label: text({ minLength: 1, maxLength: 20 }),
							count: { type: 'number', minimum: 0, maximum: 9 },
							list: { type: 'array', minItems: 0, maxItems: 4, items: text() },
							name: text(),
						}),
					),
				).toEqual([]);
			});

			it('an extra anyOf option, options in another order, and a closed object that becomes open', () => {
				const a = { type: 'string', maxLength: 5 };
				const b = { type: 'boolean' };
				const c = { type: 'integer', minimum: 0, maximum: 5 };
				expect(
					compare(
						panel({
							v: { anyOf: [a, b] },
							box: { type: 'object', additionalProperties: false, properties: {} },
						}),
						panel({ v: { anyOf: [b, a, c] }, box: { type: 'object', properties: {} } }),
					),
				).toEqual([]);
			});

			it('a dropped keyword that only restricted, such as format', () => {
				expect(compare(panel({ c: text({ format: 'uri' }) }), panel({ c: text() }))).toEqual([]);
			});
		});

		describe('rejects', () => {
			it('a removed or renamed component', () => {
				expect(
					summary(
						compareForgeCatalogs(catalog({ Panel: panel({}) }), catalog({ Card: panel({}) })),
					),
				).toEqual(['component-removed@Panel.(component)']);
			});

			it('a changed catalogId', () => {
				expect(
					summary(
						compareForgeCatalogs(
							catalog({ Panel: panel({}) }),
							catalog({ Panel: panel({}) }, 'fixture/v2'),
						),
					),
				).toEqual(['catalog-id-changed@(catalog).catalogId']);
			});

			it('a removed or renamed prop, at the top and nested', () => {
				expect(
					compare(
						panel({ title: text(), box: { type: 'object', properties: { label: text() } } }),
						panel({ heading: text(), box: { type: 'object', properties: { name: text() } } }),
					),
				).toEqual([
					'prop-removed@Panel.title',
					'prop-removed@Panel.box.label',
					// The box was open, so its new prop `name` also constrains what could be sent before.
					'type-narrowed@Panel.box.name',
					'maxLength-tightened@Panel.box.name',
				]);
			});

			it('an optional prop that becomes required, and a new required prop', () => {
				expect(
					compare(
						panel({ title: text() }),
						panel({ title: text(), subtitle: text() }, ['title', 'subtitle']),
					),
				).toEqual(['required-added@Panel.title', 'required-added@Panel.subtitle']);
			});

			it('a narrowed type', () => {
				expect(
					compare(
						panel({ a: { type: 'number', minimum: 0, maximum: 1 } }),
						panel({ a: { type: 'integer', minimum: 0, maximum: 1 } }),
					),
				).toEqual(['type-changed@Panel.a']);
				expect(compare(panel({ a: {} }), panel({ a: text() }))).toEqual([
					'type-narrowed@Panel.a',
					'maxLength-tightened@Panel.a',
				]);
			});

			it('tightened limits in both directions, and limits added where there were none', () => {
				expect(
					compare(
						panel({
							s: text({ minLength: 1, maxLength: 10 }),
							n: { type: 'number', minimum: 0, maximum: 10 },
							l: { type: 'array', minItems: 1, maxItems: 5, items: text() },
							o: { type: 'object', maxProperties: 5, additionalProperties: {} },
							u: { type: 'string' },
						}),
						panel({
							s: text({ minLength: 2, maxLength: 5 }),
							n: { type: 'number', minimum: 1, maximum: 9 },
							l: { type: 'array', minItems: 2, maxItems: 4, items: text() },
							o: { type: 'object', maxProperties: 4, additionalProperties: {} },
							u: text(),
						}),
					),
				).toEqual([
					'minLength-tightened@Panel.s',
					'maxLength-tightened@Panel.s',
					'minimum-tightened@Panel.n',
					'maximum-tightened@Panel.n',
					'minItems-tightened@Panel.l',
					'maxItems-tightened@Panel.l',
					'maxProperties-tightened@Panel.o',
					'maxLength-tightened@Panel.u',
				]);
			});

			it('a removed enum value, an enum added to a free value, and a changed const', () => {
				expect(
					compare(
						panel({
							a: text({ enum: ['x', 'y'] }),
							b: text(),
							c: text({ const: 'k' }),
						}),
						panel({
							a: text({ enum: ['x'] }),
							b: text({ enum: ['x'] }),
							c: text({ const: 'z' }),
						}),
					),
				).toEqual(['value-rejected@Panel.a', 'enum-added@Panel.b', 'value-rejected@Panel.c']);
			});

			it('a const that is added or removed, because the compiler classifies the prop by it', () => {
				expect(
					compare(panel({ a: text({ const: 'k' }) }), panel({ a: text({ enum: ['k', 'm'] }) })),
				).toEqual(['const-changed@Panel.a']);
				expect(
					compare(panel({ a: text({ enum: ['k'] }) }), panel({ a: text({ const: 'k' }) })),
				).toEqual(['const-changed@Panel.a']);
			});

			it('a dropped anyOf option', () => {
				expect(
					compare(
						panel({ v: { anyOf: [{ type: 'string', maxLength: 5 }, { type: 'boolean' }] } }),
						panel({ v: { anyOf: [{ type: 'string', maxLength: 5 }] } }),
					),
				).toEqual(['option-dropped@Panel.v']);
			});

			it('an object that becomes closed, or restricts its extra keys', () => {
				expect(
					compare(
						panel({
							a: { type: 'object', additionalProperties: {} },
							b: { type: 'object', additionalProperties: {} },
						}),
						panel({
							a: { type: 'object', additionalProperties: false },
							b: { type: 'object', additionalProperties: text() },
						}),
					),
				).toEqual([
					'additional-properties-closed@Panel.a',
					'type-narrowed@Panel.b.*',
					'maxLength-tightened@Panel.b.*',
				]);
			});

			it('a prop newly declared on an open object, but not on a closed one', () => {
				const box = (properties: JsonObject, closed = false): JsonObject => ({
					type: 'object',
					properties,
					...(closed ? { additionalProperties: false } : {}),
				});
				expect(
					compare(
						panel({ open: box({}), closed: box({}, true) }),
						panel({
							open: box({ a: text({ maxLength: 3 }) }),
							closed: box({ a: text({ maxLength: 3 }) }, true),
						}),
					),
				).toEqual(['type-narrowed@Panel.open.a', 'maxLength-tightened@Panel.open.a']);
			});

			it('a pattern that is added or changed', () => {
				expect(
					compare(
						panel({ a: text({ pattern: '^a$' }), b: text() }),
						panel({ a: text({ pattern: '^b$' }), b: text({ pattern: '^b$' }) }),
					),
				).toEqual(['pattern-changed@Panel.a', 'pattern-added@Panel.b']);
			});
		});
	});

	describe('on the real Forge catalog', () => {
		const base = buildCatalogJson(forgeDefinitions[0]!);
		const mutate = (change: (doc: CatalogJsonDocument) => void): ForgeCompatFinding[] => {
			const doc = clone(base);
			change(doc);
			return compareForgeCatalogs(base, doc);
		};
		const own = (doc: CatalogJsonDocument, name: string): JsonObject =>
			(doc.components[name]!.allOf as JsonObject[])[1]!;
		const props = (doc: CatalogJsonDocument, name: string): Record<string, JsonObject> =>
			own(doc, name).properties as Record<string, JsonObject>;

		it('finds no change in itself', () => {
			expect(compareForgeCatalogs(base, clone(base))).toEqual([]);
		});

		it('reports every prop that points at an anyOf option that shifted, not only the edited one', () => {
			const findings = mutate((doc) => {
				const onConfirm = props(doc, 'ConfirmationPanel').onConfirm as { anyOf: JsonObject[] };
				// A new first option widens onConfirm, but onCancel refers to its options by index.
				onConfirm.anyOf.unshift({ type: 'object', properties: {}, additionalProperties: false });
			});
			const properties = findings.map(({ property }) => property);
			expect(properties.some((property) => property.startsWith('onCancel'))).toBe(true);
			expect(properties.some((property) => property.startsWith('onConfirm'))).toBe(false);
		});

		it('reports a tightened shared definition on every component that uses it', () => {
			const findings = mutate((doc) => {
				doc.$defs.ComponentId = { type: 'string', maxLength: 4 };
			});
			expect(findings.map(({ component }) => component).sort()).toEqual(
				Object.keys(base.components).sort(),
			);
			expect(new Set(findings.map(({ reason }) => reason))).toEqual(
				new Set(['maxLength-tightened']),
			);
		});

		it('reports a nested object that stops accepting extra keys', () => {
			const findings = mutate((doc) => {
				const onConfirm = props(doc, 'ConfirmationPanel').onConfirm as { anyOf: JsonObject[] };
				const event = (onConfirm.anyOf[0]!.properties as JsonObject).event as JsonObject;
				((event.properties as JsonObject).context as JsonObject).additionalProperties = false;
			});
			expect(summary(findings)).toContain(
				'additional-properties-closed@ConfirmationPanel.onConfirm.event.context',
			);
		});

		it('reports a removed prop, a removed enum value and a renamed component', () => {
			const findings = mutate((doc) => {
				delete props(doc, 'BarChart').height;
				const appearance = (props(doc, 'StatusCard').status!.properties as JsonObject)
					.appearance as { enum: string[] };
				appearance.enum = appearance.enum.filter((value) => value !== 'success');
				doc.components.RenamedCard = doc.components.TaskTracker!;
				delete doc.components.TaskTracker;
			});
			expect(summary(findings)).toEqual([
				'prop-removed@BarChart.height',
				'value-rejected@StatusCard.status.appearance',
				'component-removed@TaskTracker.(component)',
			]);
		});

		it('reports a prop that becomes required', () => {
			const findings = mutate((doc) => {
				(own(doc, 'ChoiceList').required as string[]).push('description');
			});
			expect(summary(findings)).toContain('required-added@ChoiceList.description');
		});

		it('allows a new component, a new optional prop and a new description', () => {
			const findings = mutate((doc) => {
				doc.components.Extra = clone(doc.components.StatusCard!);
				props(doc, 'StatusCard').note = { type: 'string', maxLength: 10 };
				props(doc, 'BarChart').height!.description = 'edited';
			});
			expect(findings).toEqual([]);
		});
	});
});

describe('readBaselineCatalogs', () => {
	let root: string;
	const git = (...args: string[]): string =>
		// oxlint-disable-next-line @atlaskit/platform/no-subprocess-in-tests -- MAGMA-9461
		execFileSync(
			'git',
			[
				'-c',
				'user.name=test',
				'-c',
				'user.email=test@example.com',
				'-c',
				'commit.gpgsign=false',
				...args,
			],
			{ cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
		);
	const writeCatalog = (catalogId: string): void => {
		mkdirSync(join(root, 'pkg/catalogs/forge-v1'), { recursive: true });
		writeFileSync(join(root, 'pkg/catalogs/forge-v1/catalog.json'), JSON.stringify({ catalogId }));
	};
	const commit = (message: string): void => {
		git('add', '.');
		git('commit', '--quiet', '-m', message);
	};

	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), 'forge-baseline-'));
		git('init', '--quiet', '--initial-branch=main');
	});

	afterEach(() => {
		rmSync(root, { recursive: true, force: true });
	});

	it('is unavailable when there is no origin/master', () => {
		writeCatalog('a');
		commit('one');
		expect(readBaselineCatalogs(join(root, 'pkg'))).toEqual({
			status: 'unavailable',
			reason: expect.stringContaining('origin/master'),
		});
	});

	it('reads the catalogs as they were at the merge-base, from a subdirectory', () => {
		writeCatalog('at-merge-base');
		commit('base');
		const base = git('rev-parse', 'HEAD').trim();
		git('update-ref', 'refs/remotes/origin/master', base);
		git('checkout', '--quiet', '-b', 'feature');
		writeCatalog('changed');
		commit('change');
		// master moves on after the branch point; the baseline must not follow it.
		git('checkout', '--quiet', 'main');
		writeCatalog('master-moved-on');
		commit('master');
		git('update-ref', 'refs/remotes/origin/master', git('rev-parse', 'HEAD').trim());
		git('checkout', '--quiet', 'feature');

		expect(readBaselineCatalogs(join(root, 'pkg'))).toEqual({
			status: 'ok',
			mergeBase: base,
			catalogs: { 'forge-v1': { catalogId: 'at-merge-base' } },
		});
	});
});

/**
 * Compares every Forge catalog in `baseline` with the current one from `current(slug)`. A slug
 * with no current catalog is reported, because a removal or rename would otherwise look like a
 * new catalog with nothing to compare.
 */
const compareWithBaseline = (
	baseline: Record<string, CatalogJsonDocument>,
	current: (slug: string) => CatalogJsonDocument | undefined,
): { findings: ForgeCompatFinding[]; forgeSlugs: string[] } => {
	const forgeSlugs = Object.keys(baseline).filter(
		(slug) => /forge/i.test(slug) || /forge/i.test(baseline[slug]!.catalogId),
	);
	const findings = forgeSlugs.flatMap((slug): ForgeCompatFinding[] => {
		const now = current(slug);
		return now === undefined
			? [
					{
						component: '(catalog)',
						property: slug,
						reason: 'catalog-removed',
						message: 'the catalog was removed or its slug renamed.',
					},
				]
			: compareForgeCatalogs(baseline[slug]!, now);
	});
	return { findings, forgeSlugs };
};

describe('compareWithBaseline', () => {
	const doc = (catalogId: string, props: JsonObject = {}): CatalogJsonDocument =>
		({
			catalogId,
			components: {
				Panel: {
					allOf: [{}, { properties: { component: { const: 'Panel' }, ...props }, required: [] }],
				},
			},
			$defs: {},
		}) as unknown as CatalogJsonDocument;

	it('reports a Forge catalog whose slug is gone, tagged with that slug', () => {
		const { findings, forgeSlugs } = compareWithBaseline(
			{ 'forge-v1': doc('forge/v1') },
			() => undefined,
		);
		expect(forgeSlugs).toEqual(['forge-v1']);
		expect(summary(findings)).toEqual(['catalog-removed@(catalog).forge-v1']);
	});

	it('finds a Forge catalog by its catalogId when the slug does not say forge', () => {
		const { forgeSlugs } = compareWithBaseline(
			{ x: doc('com.atlassian.forge/v1') },
			() => undefined,
		);
		expect(forgeSlugs).toEqual(['x']);
	});

	it('ignores non-Forge catalogs and compares the rest', () => {
		const before = { 'forge-v1': doc('forge/v1', { a: { type: 'string' } }), jira: doc('jira/v1') };
		const { findings, forgeSlugs } = compareWithBaseline(before, (slug) =>
			slug === 'forge-v1' ? doc('forge/v1') : undefined,
		);
		expect(forgeSlugs).toEqual(['forge-v1']);
		expect(summary(findings)).toEqual(['prop-removed@Panel.a']);
	});
});

/**
 * The real check: the generated Forge catalogs must not break the previous merged version, which
 * is the catalog at the merge-base with origin/master. For an intended break, add a new catalog
 * version instead (see `agentic-forge-v0_9/catalog-id.ts`).
 *
 * Where the baseline cannot be read this skips locally, and fails in CI so that it cannot pass
 * without checking anything. Run `git fetch origin master` to enable it locally.
 */
describe('Forge catalogs against the merge-base with origin/master', () => {
	const baseline = readBaselineCatalogs(packageRoot);
	const inCi = Boolean(process.env.CI) || Boolean(process.env.BITBUCKET_BUILD_NUMBER);

	if (baseline.status === 'unavailable') {
		const reason = `Cannot compare the Forge catalog with its previous version: ${baseline.reason}`;
		if (inCi) {
			it('has a baseline to compare against', () => {
				throw new Error(reason);
			});
		} else {
			// eslint-disable-next-line no-console
			console.warn(`${reason} Skipping the backward-compatibility check.`);
			it.skip('has a baseline to compare against', () => {});
		}
		return;
	}

	const { findings, forgeSlugs } = compareWithBaseline(baseline.catalogs, (slug) => {
		const definition = CATALOG_DEFINITIONS.find((candidate) => candidate.slug === slug);
		return definition && buildCatalogJson(definition);
	});

	it('finds the previous version of at least one Forge catalog', () => {
		expect(forgeSlugs).not.toHaveLength(0);
	});

	it(`does not break the previous version (merge-base ${baseline.mergeBase.slice(0, 12)})`, () => {
		expect(
			findings.map(
				({ component, property, reason, message }) =>
					`${component}.${property} [${reason}] ${message}`,
			),
		).toEqual([]);
	});
});
