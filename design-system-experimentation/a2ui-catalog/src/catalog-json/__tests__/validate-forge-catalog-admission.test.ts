import type { CatalogJsonDocument } from '../catalog-json-document';
import type { JsonObject } from '../json-utils';
import {
	type ForgeAdmissionRule,
	validateForgeCatalogAdmission,
} from '../validate-forge-catalog-admission';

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
): Array<[string, string, ForgeAdmissionRule]> =>
	validateForgeCatalogAdmission(catalog(components)).map(
		({ component: name, property, rule }) =>
			[name, property, rule] as [string, string, ForgeAdmissionRule],
	);

/** A passing interactive component; tests mutate one aspect at a time. */
const interactiveProps = (): Record<string, JsonObject> => ({
	value: { anyOf: [{ type: 'array', items: { type: 'string' } }, binding] },
	disabled: dynamicBoolean,
	onChange: commitEvent,
	label: { type: 'string' },
});

describe('validateForgeCatalogAdmission', () => {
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
			expect(rulesFor({ Choice: component('Choice', interactiveProps(), ['value']) })).toEqual([]);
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
			expect(rulesFor({ Form: component('Form', props, ['value', 'title', 'count']) })).toEqual([]);
		});

		it('a default that sits beside a $ref rather than on its target', () => {
			const props = interactiveProps();
			props.value = { $ref: '#/$defs/DynamicString', default: '' };
			const doc = catalog({ Choice: component('Choice', props) });
			doc.$defs.DynamicString = dynamicString;
			expect(validateForgeCatalogAdmission(doc)).toEqual([]);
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

		it('treats nested button events as interactive so disabled can be a path binding', () => {
			expect(
				rulesFor({
					Panel: component('Panel', {
						actions: {
							type: 'array',
							items: {
								type: 'object',
								properties: {
									label: { type: 'string' },
									action: commitEvent,
								},
								required: ['label', 'action'],
								additionalProperties: false,
							},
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
			expect(validateForgeCatalogAdmission(doc)).toEqual([]);
		});
	});

	describe('rejects', () => {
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
			expect(
				validateForgeCatalogAdmission(doc).map(({ property, rule }) => [property, rule]),
			).toEqual([['rows[].text', 'presentation-binding']]);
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
			expect(
				validateForgeCatalogAdmission(doc).map(({ property, rule }) => [property, rule]),
			).toEqual([['value', 'editable-initial-value']]);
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
			['with a functionCall alternative', { anyOf: [{ type: 'boolean' }, binding, functionCall] }],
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
				validateForgeCatalogAdmission(doc).map(({ component: name, property, rule }) => [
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
			expect(validateForgeCatalogAdmission(doc)).toEqual([]);
		});

		it('a dangling $ref', () => {
			expect(() =>
				validateForgeCatalogAdmission(
					catalog({ Panel: component('Panel', { title: { $ref: '#/$defs/Missing' } }) }),
				),
			).toThrow(/Missing/);
		});
	});
});
