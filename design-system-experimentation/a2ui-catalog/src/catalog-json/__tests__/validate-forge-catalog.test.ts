import { AGENTIC_FORGE_CATALOG_ID } from '../../agentic-forge-v0_9/catalog-id';
import { AGENTIC_JIRA_CATALOG_ID } from '../../agentic-jira-v0_9/catalog-id';
import { ADS_CATALOG_ID } from '../../v0_9/catalog-id';
import { buildCatalogJson } from '../build-catalog-json';
import { CATALOG_DEFINITIONS, type CatalogDefinition } from '../catalog-definitions';
import type { CatalogJsonDocument } from '../catalog-json-document';
import type { JsonObject } from '../json-utils';
import {
	type ForgeCatalogFinding,
	type ForgeCatalogRule,
	validateForgeCatalog,
} from '../validate-forge-catalog';

const BOUNDS_RULES = new Set<ForgeCatalogRule>(['event-name-pattern', 'missing-limit']);

const SYNTAX_RULES = new Set<ForgeCatalogRule>([
	'unsupported-keyword',
	'unsupported-pattern',
	'unsupported-type',
]);

/**
 * Structure rules only. The fixtures below have no limits and use shapes such as `default`, so
 * bounds and syntax are tested separately.
 */
const structuralFindings = (doc: CatalogJsonDocument): ForgeCatalogFinding[] =>
	validateForgeCatalog(doc).filter(
		({ rule }) => !BOUNDS_RULES.has(rule) && !SYNTAX_RULES.has(rule),
	);

/** Bounds rules only. */
const boundsFindings = (doc: CatalogJsonDocument): ForgeCatalogFinding[] =>
	validateForgeCatalog(doc).filter(({ rule }) => BOUNDS_RULES.has(rule));

/** Syntax rules only. */
const syntaxFindings = (doc: CatalogJsonDocument): ForgeCatalogFinding[] =>
	validateForgeCatalog(doc).filter(({ rule }) => SYNTAX_RULES.has(rule));

/**
 * Forge catalogs are discovered from the existing catalog definitions, never from
 * changed files: every component of every Forge catalog is validated on each run.
 */
const isForgeCatalog = ({ catalogId, slug }: CatalogDefinition): boolean =>
	/forge/i.test(catalogId) || /forge/i.test(slug);

const selectForgeCatalogs = (
	definitions: ReadonlyArray<CatalogDefinition>,
	predicate: (definition: CatalogDefinition) => boolean = isForgeCatalog,
): CatalogDefinition[] => definitions.filter(predicate);

/**
 * Independent evidence about selection, using the catalog id constants rather than
 * the predicate: the known Forge v1 catalog is selected and the known ADS and
 * Agentic Jira catalogs are not. It is deliberately not a complete allowlist, so
 * future Forge catalogs are still picked up automatically.
 */
const assertKnownSelection = (selected: ReadonlyArray<CatalogDefinition>): void => {
	const ids = selected.map(({ catalogId }) => catalogId);
	expect(ids).toContain(AGENTIC_FORGE_CATALOG_ID);
	expect(ids).not.toContain(ADS_CATALOG_ID);
	expect(ids).not.toContain(AGENTIC_JIRA_CATALOG_ID);
};

const forgeCatalogs = selectForgeCatalogs(CATALOG_DEFINITIONS);

describe('validateForgeCatalog', () => {
	describe('structure', () => {
		const binding = { $ref: '#/$defs/DataBinding' };
		const dynamicBoolean = { anyOf: [{ type: 'boolean' }, binding] };
		const dynamicString = { anyOf: [{ type: 'string' }, binding] };
		const commitEvent = {
			type: 'object',
			properties: {
				event: {
					type: 'object',
					properties: { name: { type: 'string' }, context: { type: 'object' } },
					required: ['name'],
					additionalProperties: false,
				},
			},
			required: ['event'],
			additionalProperties: false,
		};
		const functionCall = {
			type: 'object',
			properties: { call: { type: 'string' }, args: { type: 'object' } },
			required: ['call', 'args'],
			additionalProperties: false,
		};

		const actionFunctionCall = {
			type: 'object',
			properties: { functionCall: functionCall },
			required: ['functionCall'],
			additionalProperties: false,
		};

		const component = (
			name: string,
			properties: Record<string, JsonObject>,
			required: string[] = [],
		): JsonObject => ({
			allOf: [
				{ $ref: '#/$defs/ComponentCommon' },
				{
					properties: { component: { const: name }, ...properties },
					required: ['component', ...required],
				},
			],
		});

		const catalog = (components: Record<string, JsonObject>): CatalogJsonDocument => ({
			$comment: 'fixture',
			$schema: 'https://json-schema.org/draft/2019-09/schema',
			catalogId: 'fixture/v1',
			title: 'Fixture',
			description: 'Fixture',
			instructions: 'Fixture',
			components,
			$defs: {
				ComponentCommon: {
					type: 'object',
					properties: { id: { type: 'string' } },
					required: ['id'],
				},
				DataBinding: {
					type: 'object',
					properties: { path: { type: 'string' } },
					required: ['path'],
					additionalProperties: false,
				},
			},
		});

		const rulesFor = (
			components: Record<string, JsonObject>,
		): Array<[string, string, ForgeCatalogRule]> =>
			structuralFindings(catalog(components)).map(
				({ component: name, property, rule }) =>
					[name, property, rule] as [string, string, ForgeCatalogRule],
			);

		/** A passing interactive component; tests mutate one aspect at a time. */
		const interactiveProps = (): Record<string, JsonObject> => ({
			value: { anyOf: [{ type: 'array', items: { type: 'string' } }, binding] },
			disabled: dynamicBoolean,
			onChange: commitEvent,
			label: { type: 'string' },
		});

		describe('admits', () => {
			it('a read-only component with literal presentation and no event or disabled', () => {
				expect(
					rulesFor({
						Panel: component(
							'Panel',
							{ title: { type: 'string' }, summary: { type: 'string', minLength: 1 } },
							['title', 'summary'],
						),
					}),
				).toEqual([]);
			});

			it('a read-only business object that contains a path key (not a binding)', () => {
				expect(
					rulesFor({
						Files: component('Files', {
							entry: {
								type: 'object',
								properties: { path: { type: 'string' }, line: { type: 'number' } },
								required: ['path'],
								additionalProperties: false,
							},
							open: {
								type: 'object',
								properties: { path: { type: 'string' }, extra: { type: 'string' } },
								required: ['path'],
							},
						}),
					}),
				).toEqual([]);
			});

			it('an interactive component with one editable field, raw disabled and an event', () => {
				expect(rulesFor({ Choice: component('Choice', interactiveProps(), ['value']) })).toEqual(
					[],
				);
			});

			it('an editable field that has a typed default instead of being required', () => {
				const props = interactiveProps();
				props.value = {
					anyOf: [{ type: 'string' }, binding],
					default: '',
				};
				expect(rulesFor({ Choice: component('Choice', props) })).toEqual([]);
			});

			it('several required binding-capable fields with an event', () => {
				const props = interactiveProps();
				props.title = { anyOf: [{ type: 'string' }, binding] };
				props.count = { anyOf: [{ type: 'number' }, binding] };
				expect(rulesFor({ Form: component('Form', props, ['value', 'title', 'count']) })).toEqual(
					[],
				);
			});

			it('a default that sits beside a $ref rather than on its target', () => {
				const props = interactiveProps();
				props.value = { $ref: '#/$defs/DynamicString', default: '' };
				const doc = catalog({ Choice: component('Choice', props) });
				doc.$defs.DynamicString = dynamicString;
				expect(structuralFindings(doc)).toEqual([]);
			});

			it('several distinct named event props on one component, such as onSkip and onSubmit', () => {
				const props = interactiveProps();
				props.onSkip = commitEvent;
				props.onSubmit = { anyOf: [commitEvent, actionFunctionCall] };
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([]);
			});

			it('a raw Action union that keeps its functionCall branch next to the event', () => {
				const props = interactiveProps();
				props.onChange = { anyOf: [commitEvent, actionFunctionCall] };
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([]);
			});

			it('treats an event nested in an object as interactive so disabled can be a path binding', () => {
				expect(
					rulesFor({
						Panel: component('Panel', {
							footer: {
								type: 'object',
								properties: {
									label: { type: 'string' },
									action: commitEvent,
								},
								required: ['label', 'action'],
								additionalProperties: false,
							},
							disabled: dynamicBoolean,
						}),
					}),
				).toEqual([]);
			});

			it('an event nested in an object with a functionCall branch beside it', () => {
				expect(
					rulesFor({
						Panel: component('Panel', {
							footer: {
								type: 'object',
								properties: { action: { anyOf: [commitEvent, actionFunctionCall] } },
								additionalProperties: false,
							},
							disabled: dynamicBoolean,
						}),
					}),
				).toEqual([]);
			});

			it('resolves $ref chains for disabled, the editable binding and the event', () => {
				const doc = catalog({
					Choice: component(
						'Choice',
						{
							value: { anyOf: [{ type: 'string' }, { $ref: '#/$defs/DataBinding' }] },
							disabled: { $ref: '#/$defs/DynamicBoolean' },
							onChange: { $ref: '#/$defs/CommitEvent' },
						},
						['value'],
					),
				});
				doc.$defs.DynamicBoolean = dynamicBoolean;
				doc.$defs.CommitEvent = commitEvent;
				expect(structuralFindings(doc)).toEqual([]);
			});
		});

		describe('rejects', () => {
			it.each([
				['an event with extra keys', { ...commitEvent, additionalProperties: true }],
				['two event branches', { anyOf: [commitEvent, commitEvent] }],
				[
					'a non-string name',
					{
						...commitEvent,
						properties: {
							event: {
								type: 'object',
								properties: { name: { type: 'number' } },
								required: ['name'],
								additionalProperties: false,
							},
						},
					},
				],
			])('a nested event that is not the standard shape: %s', (_label, action) => {
				expect(
					rulesFor({
						Panel: component('Panel', {
							footer: {
								type: 'object',
								properties: { action },
								additionalProperties: false,
							},
							disabled: dynamicBoolean,
						}),
					}),
				).toEqual([['Panel', 'footer.action', 'interactive-event']]);
			});

			it('an event inside a map value (additionalProperties)', () => {
				expect(
					rulesFor({
						Panel: component('Panel', {
							handlers: { type: 'object', additionalProperties: commitEvent },
							disabled: dynamicBoolean,
						}),
					}),
				).toEqual([['Panel', 'handlers.*', 'event-in-list']]);
			});

			it('an event inside a list item, even a standard one', () => {
				expect(
					rulesFor({
						Panel: component('Panel', {
							actions: {
								type: 'array',
								items: {
									type: 'object',
									properties: { label: { type: 'string' }, action: commitEvent },
									additionalProperties: false,
								},
							},
							disabled: dynamicBoolean,
						}),
					}),
				).toEqual([['Panel', 'actions[].action', 'event-in-list']]);
			});

			it('presentation bindings nested in a read-only component, including via $ref', () => {
				const doc = catalog({
					Panel: component('Panel', {
						title: { type: 'string' },
						rows: {
							type: 'array',
							items: { type: 'object', properties: { text: { $ref: '#/$defs/DynamicString' } } },
						},
					}),
				});
				doc.$defs.DynamicString = dynamicString;
				expect(structuralFindings(doc).map(({ property, rule }) => [property, rule])).toEqual([
					['rows[].text', 'presentation-binding'],
				]);
			});

			it('optional bindings next to the starting field have no initial value, one finding each', () => {
				const props = interactiveProps();
				props.label = dynamicString;
				props.placeholder = dynamicString;
				props.invalid = dynamicBoolean;
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'label', 'editable-initial-value'],
					['Choice', 'placeholder', 'editable-initial-value'],
					['Choice', 'invalid', 'editable-initial-value'],
				]);
			});

			it('a binding with a functionCall on the same property is one finding', () => {
				const props = interactiveProps();
				props.nested = {
					type: 'object',
					properties: { text: { anyOf: [{ type: 'string' }, binding, functionCall] } },
				};
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'nested.text', 'presentation-binding'],
				]);
			});

			it('a required binding-capable field in a component with no event is interactive and needs one', () => {
				const props = interactiveProps();
				delete props.onChange;
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', '(event)', 'interactive-event'],
				]);
			});

			it('an editable field that accepts more than one literal type', () => {
				const props = interactiveProps();
				props.value = { anyOf: [{ type: 'string' }, { type: 'number' }, binding] };
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'value', 'editable-literal-type'],
				]);
			});

			it('an editable field whose default does not match its literal type', () => {
				const props = interactiveProps();
				props.value = { anyOf: [{ type: 'string' }, binding], default: 3 };
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'value', 'editable-initial-value'],
				]);
			});

			it('a default beside a $ref that does not match the literal type', () => {
				const props = interactiveProps();
				props.value = { $ref: '#/$defs/DynamicString', default: 3 };
				const doc = catalog({ Choice: component('Choice', props) });
				doc.$defs.DynamicString = dynamicString;
				expect(structuralFindings(doc).map(({ property, rule }) => [property, rule])).toEqual([
					['value', 'editable-initial-value'],
				]);
			});

			it('a binding-capable field with no starting value (not required, no default)', () => {
				const props = interactiveProps();
				props.value = { anyOf: [{ type: 'string' }, binding] };
				expect(rulesFor({ Choice: component('Choice', props) })).toEqual([
					['Choice', 'value', 'editable-initial-value'],
				]);
			});

			it.each([
				['missing', undefined],
				['literal-only', { type: 'boolean' }],
				['a string', { type: 'string' }],
				['binding-only', binding],
				[
					'with a functionCall alternative',
					{ anyOf: [{ type: 'boolean' }, binding, functionCall] },
				],
			])('interactive disabled that is %s', (_label, disabled) => {
				const props = interactiveProps();
				if (disabled === undefined) {
					delete props.disabled;
				} else {
					props.disabled = disabled as JsonObject;
				}
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'disabled', 'interactive-disabled'],
				]);
			});

			it.each([
				['a foreign alternative', { anyOf: [commitEvent, { type: 'string' }] }],
				['two event branches', { anyOf: [commitEvent, commitEvent] }],
				[
					'an event without a string name',
					{ ...commitEvent, properties: { event: { type: 'object', properties: {} } } },
				],
				['extra keys beside event', { ...commitEvent, additionalProperties: true }],
			])('unsupported event shape: %s', (_label, onChange) => {
				const props = interactiveProps();
				props.onChange = onChange as JsonObject;
				const findings = rulesFor({ Choice: component('Choice', props, ['value']) });
				expect(findings).toContainEqual(['Choice', 'onChange', 'interactive-event']);
				// The event rule owns these props; no separate function-call-prop finding.
				expect(findings.filter(([, , rule]) => rule === 'function-call-prop')).toEqual([]);
			});

			it.each([
				['bare functionCall', functionCall],
				['Action-wrapped functionCall', actionFunctionCall],
			])('a functionCall-only action (%s) is public functionCall authoring', (_label, action) => {
				const props = interactiveProps();
				props.onChange = action;
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'onChange', 'function-call-prop'],
					['Choice', '(event)', 'interactive-event'],
				]);
			});

			it('an interactive component with no event', () => {
				const noEvent = interactiveProps();
				delete noEvent.onChange;
				expect(rulesFor({ Choice: component('Choice', noEvent, ['value']) })).toEqual([
					['Choice', '(event)', 'interactive-event'],
				]);
			});

			it('a malformed event is reported even when another event prop is valid', () => {
				const props = interactiveProps();
				props.onSkip = commitEvent;
				props.onSubmit = { ...commitEvent, additionalProperties: true };
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'onSubmit', 'interactive-event'],
				]);
			});

			it('an event prop with a foreign alternative is rejected independently of other events', () => {
				const props = interactiveProps();
				props.onSkip = { anyOf: [commitEvent, { type: 'string' }] };
				props.onSubmit = commitEvent;
				expect(rulesFor({ Choice: component('Choice', props, ['value']) })).toEqual([
					['Choice', 'onSkip', 'interactive-event'],
				]);
			});

			it('a raw functionCall exposed as a prop on a read-only component', () => {
				expect(rulesFor({ Panel: component('Panel', { compute: functionCall }) })).toEqual([
					['Panel', 'compute', 'function-call-prop'],
				]);
			});

			it('bindings inherited through a shared definition, naming the failing property', () => {
				const doc = catalog({ Panel: component('Panel', { title: { type: 'string' } }) });
				doc.$defs.ComponentCommon = {
					type: 'object',
					properties: {
						id: { type: 'string' },
						accessibility: {
							type: 'object',
							properties: { label: { $ref: '#/$defs/DynamicString' } },
						},
					},
					required: ['id'],
				};
				doc.$defs.DynamicString = { anyOf: [{ type: 'string' }, binding, functionCall] };
				expect(
					structuralFindings(doc).map(({ component: name, property, rule }) => [
						name,
						property,
						rule,
					]),
				).toEqual([['Panel', 'accessibility.label', 'presentation-binding']]);
			});

			it('admits a component that narrows an inherited dynamic property to a literal', () => {
				const doc = catalog({
					Panel: component('Panel', {
						title: { type: 'string' },
						accessibility: {
							type: 'object',
							properties: { label: { type: 'string' } },
							additionalProperties: false,
						},
					}),
				});
				doc.$defs.ComponentCommon = {
					type: 'object',
					properties: {
						id: { type: 'string' },
						accessibility: {
							type: 'object',
							properties: { label: { anyOf: [{ type: 'string' }, binding] } },
						},
					},
					required: ['id'],
				};
				expect(structuralFindings(doc)).toEqual([]);
			});

			it('a dangling $ref', () => {
				expect(() =>
					structuralFindings(
						catalog({ Panel: component('Panel', { title: { $ref: '#/$defs/Missing' } }) }),
					),
				).toThrow(/Missing/);
			});
		});
	});

	describe('syntax', () => {
		const catalog = (
			components: Record<string, JsonObject>,
			extra: Partial<Record<string, unknown>> = {},
		): CatalogJsonDocument =>
			({
				$comment: 'fixture',
				$schema: 'https://json-schema.org/draft/2019-09/schema',
				catalogId: 'fixture/v1',
				title: 'Fixture',
				description: 'Fixture',
				instructions: 'Fixture',
				components,
				$defs: { Label: { type: 'string', maxLength: 10 } },
				...extra,
			}) as CatalogJsonDocument;

		const component = (properties: Record<string, JsonObject>): JsonObject => ({
			allOf: [
				{ type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
				{ properties: { component: { const: 'Fixture' }, ...properties } },
			],
		});

		const findingsFor = (properties: Record<string, JsonObject>): Array<[string, string]> =>
			syntaxFindings(catalog({ Fixture: component(properties) })).map(({ property, message }) => [
				property,
				message,
			]);

		const rulesOf = (properties: Record<string, JsonObject>): ForgeCatalogRule[] =>
			syntaxFindings(catalog({ Fixture: component(properties) })).map(({ rule }) => rule);

		describe('admits', () => {
			it('every supported keyword, including $ref siblings and keyword-like names and data', () => {
				expect(
					findingsFor({
						// Property names are not keywords, and const/enum/default values are data.
						format: { type: 'string', maxLength: 5, default: 'x' },
						oneOf: { type: 'string', enum: ['not', 'if', 'format'], maxLength: 5 },
						kind: { const: { format: 'uri', oneOf: [] } },
						text: { type: 'string', minLength: 1, maxLength: 10, pattern: '^[a-z]+$' },
						count: { type: 'integer', minimum: 0, maximum: 5 },
						list: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'string' } },
						bag: {
							type: 'object',
							maxProperties: 3,
							propertyNames: { type: 'string', maxLength: 5 },
							additionalProperties: { type: 'string', maxLength: 5 },
						},
						closed: { type: 'object', additionalProperties: false, properties: {} },
						label: { $ref: '#/$defs/Label', description: 'a label' },
						either: {
							anyOf: [{ type: 'string' }, { type: 'boolean' }],
							description: 'x',
							default: 'a',
						},
						open: { type: 'object', additionalProperties: true },
						noWhitespace: { type: 'string', maxLength: 5, pattern: '^\\S*$' },
					}),
				).toEqual([]);
			});
		});

		describe('rejects', () => {
			it.each([
				'format',
				'oneOf',
				'not',
				'if',
				'patternProperties',
				'unevaluatedProperties',
				'exclusiveMinimum',
				'exclusiveMaximum',
				'uniqueItems',
				'multipleOf',
				'minProperties',
				'examples',
				'contentEncoding',
				'$anchor',
				'x-extension',
			])('the %s keyword on a prop', (keyword) => {
				expect(findingsFor({ title: { type: 'string', maxLength: 10, [keyword]: 'x' } })).toEqual([
					['title', `"${keyword}" is not supported by the Forge compiler.`],
				]);
			});

			it('a keyword hidden in $defs, items, anyOf, additionalProperties and propertyNames', () => {
				const doc = catalog(
					{
						Fixture: component({
							list: { type: 'array', maxItems: 1, items: { type: 'string', format: 'uri' } },
							either: { anyOf: [{ type: 'string' }, { type: 'number', multipleOf: 2 }] },
							bag: {
								type: 'object',
								additionalProperties: { type: 'string', format: 'uri' },
								propertyNames: { type: 'string', format: 'uri' },
							},
						}),
					},
					{ $defs: { Label: { type: 'string', format: 'uri' } } },
				);
				expect(
					syntaxFindings(doc).map(({ component: name, property }) => `${name}:${property}`),
				).toEqual([
					'$defs:Label',
					'Fixture:list[]',
					'Fixture:either',
					'Fixture:bag.*',
					'Fixture:bag{names}',
				]);
			});

			it('a type array, type null and an unknown type', () => {
				expect(
					rulesOf({
						a: { type: ['string', 'number'] } as unknown as JsonObject,
						b: { type: 'null' },
						c: { type: 'date' },
					}),
				).toEqual(['unsupported-type', 'unsupported-type', 'unsupported-type']);
			});

			it('tuple and boolean items', () => {
				expect(
					findingsFor({
						a: { type: 'array', items: [{ type: 'string' }] } as unknown as JsonObject,
						b: { type: 'array', items: true } as unknown as JsonObject,
					}).map(([property]) => property),
				).toEqual(['a', 'b']);
			});

			it('a validation keyword next to anyOf, but not description or default', () => {
				expect(
					findingsFor({
						a: { anyOf: [{ type: 'string' }], maxLength: 5 },
						b: { anyOf: [{ type: 'string' }], description: 'ok', default: 'a' },
					}),
				).toEqual([
					[
						'a',
						'"maxLength" next to anyOf is never validated by the compiler. Put it inside each option.',
					],
				]);
			});

			it('allOf inside a prop or inside a component branch', () => {
				const nested = syntaxFindings(
					catalog({
						Fixture: component({ a: { allOf: [{ type: 'string' }] } }),
						Other: {
							allOf: [
								{ type: 'object' },
								{ allOf: [], properties: { component: { const: 'Other' } } },
							],
						},
					}),
				).map(({ component: name, message }) => `${name}: ${message}`);
				expect(nested).toEqual([
					'Fixture: allOf is only supported at the top of a component.',
					'Other: allOf is only supported at the top of a component.',
				]);
			});

			it('keys at component level and in the document that the compiler ignores', () => {
				const doc = catalog(
					{
						Fixture: {
							...component({}),
							additionalProperties: false,
							unevaluatedProperties: false,
						},
					},
					{ definitions: {} },
				);
				expect(
					syntaxFindings(doc).map(({ component: name, property }) => `${name}:${property}`),
				).toEqual(['(catalog):definitions', 'Fixture:(component)', 'Fixture:(component)']);
			});

			it.each([
				['a whitespace class', '^\\s+$'],
				['a non-whitespace class', '^\\S+$'],
				['a lookahead', '^(?=a)a$'],
				['a quoted block', '^\\Qa\\E$'],
				['an empty negated class', '^[^]$'],
				['a nested class', '^[[a]]$'],
				['an empty class', '^[]$'],
				['an intersection', '^[a&&b]$'],
				['a dollar before the end', '^a$b'],
				['an invalid expression', '^(a'],
			])('a pattern with %s', (_label, pattern) => {
				expect(rulesOf({ title: { type: 'string', maxLength: 10, pattern } })).toEqual([
					'unsupported-pattern',
				]);
			});
		});
	});

	describe('bounds', () => {
		const catalog = (components: Record<string, JsonObject>): CatalogJsonDocument => ({
			$comment: 'fixture',
			$schema: 'https://json-schema.org/draft/2019-09/schema',
			catalogId: 'fixture/v1',
			title: 'Fixture',
			description: 'Fixture',
			instructions: 'Fixture',
			components,
			$defs: { Label: { type: 'string' } },
		});

		const component = (properties: Record<string, JsonObject>): JsonObject => ({
			allOf: [
				{ type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
				{ properties: { component: { const: 'Fixture' }, ...properties } },
			],
		});

		const findingsFor = (properties: Record<string, JsonObject>): Array<[string, string]> =>
			boundsFindings(catalog({ Fixture: component(properties) })).map(({ property, message }) => [
				property,
				message,
			]);

		describe('admits', () => {
			it('bounded strings, arrays, numbers and open objects', () => {
				expect(
					findingsFor({
						title: { type: 'string', maxLength: 100 },
						items: { type: 'array', maxItems: 5, items: { type: 'string', maxLength: 10 } },
						height: { type: 'number', minimum: 1, maximum: 500 },
						context: { type: 'object', additionalProperties: {}, maxProperties: 10 },
					}),
				).toEqual([]);
			});

			it('enums, consts, booleans and closed objects without limits', () => {
				expect(
					findingsFor({
						appearance: { type: 'string', enum: ['a', 'b'] },
						kind: { type: 'string', const: 'x' },
						flag: { type: 'boolean' },
						box: {
							type: 'object',
							additionalProperties: false,
							properties: { on: { type: 'boolean' } },
						},
					}),
				).toEqual([]);
			});

			it('an untyped schema such as items: {}', () => {
				expect(findingsFor({ data: { type: 'array', maxItems: 10, items: {} } })).toEqual([]);
			});

			it('the shared id and component props, but not a nested id', () => {
				expect(
					findingsFor({
						rows: {
							type: 'array',
							maxItems: 3,
							items: {
								type: 'object',
								properties: { id: { type: 'string' } },
								additionalProperties: false,
							},
						},
					}),
				).toEqual([['rows[].id', 'string has no maxLength.']]);
			});
		});

		describe('rejects', () => {
			it('a string with no maxLength', () => {
				expect(findingsFor({ title: { type: 'string', minLength: 1 } })).toEqual([
					['title', 'string has no maxLength.'],
				]);
			});

			it('an array with no maxItems, and strings inside its items', () => {
				expect(findingsFor({ options: { type: 'array', items: { type: 'string' } } })).toEqual([
					['options', 'array has no maxItems.'],
					['options[]', 'string has no maxLength.'],
				]);
			});

			it('a number with only one bound or none', () => {
				expect(
					findingsFor({
						width: { type: 'number' },
						height: { type: 'number', minimum: 1 },
						depth: { type: 'integer', maximum: 9 },
					}),
				).toEqual([
					['width', 'number has no minimum and maximum.'],
					['height', 'number has no minimum and maximum.'],
					['depth', 'number has no minimum and maximum.'],
				]);
			});

			it('a number bounded only by exclusive bounds, which the compiler does not support', () => {
				expect(
					findingsFor({ ratio: { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1 } }),
				).toEqual([['ratio', 'number has no minimum and maximum.']]);
			});

			it('an object that accepts any extra keys without maxProperties', () => {
				expect(findingsFor({ context: { type: 'object', additionalProperties: {} } })).toEqual([
					['context', 'object accepts any extra keys and has no maxProperties.'],
				]);
			});

			it('an object with additionalProperties but no type, and a schema nested too deeply', () => {
				expect(findingsFor({ bag: { additionalProperties: {} } })).toEqual([
					['bag', 'object accepts any extra keys and has no maxProperties.'],
				]);
				const deep = Array.from({ length: 30 }).reduce<JsonObject>(
					(inner) => ({ type: 'object', additionalProperties: false, properties: { next: inner } }),
					{ type: 'boolean' },
				);
				expect(findingsFor({ deep }).map(([, message]) => message)).toContain(
					'schema is nested too deeply to check its limits.',
				);
			});

			it('an event name without an anchored identifier pattern', () => {
				const event = (name: JsonObject): JsonObject => ({
					type: 'object',
					properties: {
						event: { type: 'object', properties: { name }, additionalProperties: false },
					},
					additionalProperties: false,
				});
				const findings = (name: JsonObject): Array<[string, string]> =>
					findingsFor({ onPick: event(name) }).filter(([, message]) =>
						message.startsWith('event name'),
					);
				expect(findings({ type: 'string', maxLength: 64 })).toHaveLength(1);
				expect(findings({ type: 'string', maxLength: 64, pattern: '^[A-Za-z0-9_]+' })).toHaveLength(
					1,
				);
				expect(
					findings({ type: 'string', maxLength: 64, pattern: '^[A-Za-z0-9_./-]+$' }),
				).toHaveLength(1);
				expect(
					findings({ type: 'string', maxLength: 64, pattern: '^[A-Za-z][A-Za-z0-9_]*$' }),
				).toEqual([]);
			});

			it('strings reached through anyOf and $ref', () => {
				expect(
					findingsFor({
						a: { anyOf: [{ type: 'string' }, { type: 'boolean' }] },
						b: { $ref: '#/$defs/Label' },
					}),
				).toEqual([
					['a', 'string has no maxLength.'],
					['b', 'string has no maxLength.'],
				]);
			});

			it('an object with properties but no additionalProperties, which JSON Schema leaves open', () => {
				const messages = (extra: JsonObject): string[] =>
					findingsFor({
						card: {
							type: 'object',
							properties: { on: { type: 'boolean' } },
							...extra,
						},
					}).map(([, message]) => message);
				expect(messages({})).toEqual(['object accepts any extra keys and has no maxProperties.']);
				expect(messages({ additionalProperties: false })).toEqual([]);
				expect(messages({ maxProperties: 5 })).toEqual([]);
			});

			it('every missing limit on a nested button list, reported by path', () => {
				expect(
					findingsFor({
						actions: {
							type: 'array',
							items: {
								type: 'object',
								additionalProperties: false,
								properties: {
									label: { type: 'string' },
									action: {
										type: 'object',
										additionalProperties: false,
										properties: {
											event: {
												type: 'object',
												additionalProperties: false,
												properties: { name: { type: 'string' } },
											},
										},
									},
								},
							},
						},
					}).map(([property]) => property),
				).toEqual([
					'actions',
					'actions[].label',
					'actions[].action.event.name',
					'actions[].action.event.name',
				]);
			});
		});
	});

	describe('real Forge catalogs', () => {
		it('discovers at least one Forge catalog (a rename must not silently disable the check)', () => {
			expect(forgeCatalogs.map(({ slug }) => slug)).not.toHaveLength(0);
		});

		it('selects the known Forge v1 catalog and excludes the known ADS and Agentic Jira catalogs', () => {
			// The known definitions exist, so the assertion below is not vacuous.
			expect(CATALOG_DEFINITIONS.map(({ catalogId }) => catalogId)).toEqual(
				expect.arrayContaining([AGENTIC_FORGE_CATALOG_ID, ADS_CATALOG_ID, AGENTIC_JIRA_CATALOG_ID]),
			);
			assertKnownSelection(forgeCatalogs);
		});

		it.each([
			['selects everything', () => true],
			['selects nothing', () => false],
			['also selects Agentic Jira', ({ slug }: CatalogDefinition) => /forge|jira/i.test(slug)],
		])('the selection assertion detects a bad predicate that %s', (_label, predicate) => {
			expect(() =>
				assertKnownSelection(selectForgeCatalogs(CATALOG_DEFINITIONS, predicate)),
			).toThrow();
		});

		describe.each(forgeCatalogs.map((definition) => [definition.catalogId, definition] as const))(
			'%s',
			(_catalogId, definition) => {
				it('validates every component of the generated schema with zero findings', () => {
					const catalogJson = buildCatalogJson(definition);
					expect(Object.keys(catalogJson.components)).not.toHaveLength(0);
					const diagnostics = validateForgeCatalog(catalogJson).map(
						({ component, property, rule, message }) =>
							`${definition.catalogId} ${component}.${property} [${rule}] ${message}`,
					);
					expect(diagnostics).toEqual([]);
				});
			},
		);
	});
});
