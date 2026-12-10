/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- Catalog schema file: one named `XxxSchema` export per component. Shared binding helpers stay co-located. */

/**
 * Zod schemas for the Agentic Forge v0.9 catalog
 * (`com.atlassian.agentic-forge/v0_9/v1`).
 *
 * `OutcomeCard` is a completed outcome: a heading, an optional subtitle,
 * status, and description. Every value is a literal. There is no action prop.
 * The host's tool-result envelope (`text`, `ui`, `completed`) stays outside
 * this schema.
 *
 * `ChoiceList` asks for one choice. `title` and `subtitle` are the card
 * heading. Each option is a numbered button. `value` (the picked option) and
 * `disabled` accept a `{ path }` binding. `onSelect` fires after the pick is
 * written. Labels and descriptions are literal.
 *
 * `ConfirmationPanel` asks for confirmation in the same card. `heading` is the
 * bold line under the header and `description` is the paragraph under that.
 * The confirm button fires `onConfirm`. An optional cancel button fires `onCancel`.
 * Button text is literal. `disabled` is a boolean or a `{ path }` binding.
 *
 * `BarChart`, `LineChart`, `StackBarChart`, and `DonutChart` match the Forge UI Kit
 * chart props.
 * `data` is an array of arrays or an array of objects, and accessors are a
 * column index or a property name. Titles, captions, colors, borders, and menus
 * are literals. The title and subtitle are the card heading,
 * not the plot's own title. There are no actions, `{ path }` bindings, or
 * accessibility props.
 *
 * `OutcomeCard`, `ChoiceList`, `ConfirmationPanel`, and the charts do not take
 * `accessibility`.
 * The shared `ComponentCommon` envelope still carries a dynamic accessibility
 * field; catalog JSON generation drops it for these components.
 */

import { z } from 'zod';

/*
 * Limits shared by every Forge prop. The catalog admission test fails when a string,
 * array, number or open object has no bound, so a new prop must pick one here or inline.
 */
const IDENTIFIER_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;
/**
 * Option ids written to the data model. They are opaque (for example an ARI), so any
 * run of non-whitespace characters is allowed. Empty means "nothing picked yet".
 */
const OPTION_VALUE_PATTERN = /^\S*$/;
/** A JSON pointer into the surface data model, for example `/choice`. */
const DATA_PATH_PATTERN = /^\/[^\n\r]*$/;

const EVENT_NAME_MAX = 128;
const IDENTIFIER_MAX = 100;
/** One option id: the same limit for `options[].value` and the selected `value`. */
const OPTION_VALUE_MAX = 100;
/** Generous on purpose: compiled events use 3 top-level keys. This only stops a runaway payload. */
const CONTEXT_MAX_PROPERTIES = 50;
const ROUTING_KEY_MAX = 256;
const TITLE_MAX = 200;
const TEXT_MAX = 2000;
const LIST_MAX = 10;
const CHART_DATA_MAX = 1000;

/**
 * Caps the number of keys. Zod cannot emit `maxProperties`, so the cap is enforced in two
 * places that must agree: a refinement for runtime parsing, and a `MAX_PROPERTIES:<n>|` tag
 * at the start of the description, which `build-catalog-json` turns into the keyword.
 */
const withMaxProperties = (
	schema: z.ZodType<object>,
	max: number,
	description: string,
): z.ZodType =>
	schema
		.refine((value) => Object.keys(value).length <= max, { message: `At most ${max} properties.` })
		.describe(`MAX_PROPERTIES:${max}|${description}`);

/** A JSON pointer binding. Its path is bounded and shaped like a pointer. */
const DataPathSchema: z.ZodObject<{ path: z.ZodString }> = z.object({
	path: z.string().min(1).max(200).regex(DATA_PATH_PATTERN),
});

/**
 * Event `context` stays open: the compiler owns it and may add keys, and its `values`
 * map holds nested `{ path }` bindings. Declared keys are typed, and every object has a
 * property cap so a runaway payload is bounded.
 */
const EventContextSchema: z.ZodType = withMaxProperties(
	z
		.object({
			values: withMaxProperties(
				z.record(z.string().max(64), z.unknown()),
				CONTEXT_MAX_PROPERTIES,
				'Bindings written by the component.',
			).optional(),
			__a2uiHandle: z.string().max(ROUTING_KEY_MAX).optional(),
			__a2uiMessageId: z.string().max(ROUTING_KEY_MAX).optional(),
		})
		.catchall(z.unknown()),
	CONTEXT_MAX_PROPERTIES,
	'Host-owned event context.',
);

/**
 * Action shape mirrored from the ADS catalog. The adapter casts a resolved
 * action to `() => void` at call time. `event.name` becomes a handler name, so it is
 * an identifier. This is a catalog guardrail, not an RFC rule.
 */
const ActionSchema: z.ZodType = z
	.union([
		z.object({
			event: z.object({
				name: z.string().min(1).max(EVENT_NAME_MAX).regex(IDENTIFIER_PATTERN),
				context: EventContextSchema.optional(),
			}),
		}),
		z.object({
			functionCall: z.object({
				call: z.string().min(1).max(IDENTIFIER_MAX).regex(IDENTIFIER_PATTERN),
				args: withMaxProperties(
					z.record(z.string().max(64), z.unknown()),
					CONTEXT_MAX_PROPERTIES,
					'Arguments for the function.',
				),
				returnType: z.string().max(IDENTIFIER_MAX).regex(IDENTIFIER_PATTERN).optional(),
			}),
		}),
	])
	.describe('Action payload dispatched when the component is interacted with.');

const BooleanDynamicValueSchema: z.ZodUnion<[z.ZodBoolean, typeof DataPathSchema]> = z
	.union([z.boolean(), DataPathSchema])
	.describe('A literal boolean OR a `{ path }` JSON-pointer binding into the surface data model.');

/** A selected option id. Pass `{ path }` so the adapter can write the pick back. */
const StringDataBindingSchema: z.ZodType = z
	.union([z.string().max(OPTION_VALUE_MAX).regex(OPTION_VALUE_PATTERN), DataPathSchema])
	.describe(
		'The selected option value. A literal string, or { "path": "/pointer" } so the pick is written back.',
	);

const OutcomeStatusSchema: z.ZodObject<
	{
		appearance: z.ZodOptional<
			z.ZodEnum<['default', 'inprogress', 'moved', 'new', 'removed', 'success']>
		>;
		text: z.ZodString;
	},
	'strict'
> = z
	.object({
		text: z
			.string()
			.min(1)
			.max(100)
			.describe(
				'Short status label, for example "Published".',
			) satisfies z.ZodString as z.ZodString,
		appearance: z
			.enum(['default', 'inprogress', 'moved', 'new', 'removed', 'success'])
			.optional()
			.describe('Lozenge color. Omit it for the default color. success is the green state.'),
	})
	.strict();

type OutcomeCardFields = {
	description: z.ZodOptional<z.ZodString>;
	status: z.ZodOptional<typeof OutcomeStatusSchema>;
	subtitle: z.ZodOptional<z.ZodString>;
	title: z.ZodString;
};

/**
 * Agentic Forge v0.9 `OutcomeCard` schema.
 *
 * `title` is the heading. `subtitle` is the line under it. `status` is the
 * lozenge at the end of the header. `description` is the text under the
 * header. Unknown keys, including actions, are rejected.
 */
export const OutcomeCardSchema: z.ZodObject<OutcomeCardFields, 'strict'> = z
	.object({
		title: z.string().min(1).max(TITLE_MAX).describe('Card heading. A literal string.'),
		subtitle: z
			.string()
			.max(TITLE_MAX)
			.optional()
			.describe('Secondary line under the heading. A literal string.'),
		status: OutcomeStatusSchema.optional().describe(
			'Status lozenge at the end of the header. text and appearance are literals.',
		),
		description: z
			.string()
			.min(1)
			.max(TEXT_MAX)
			.optional()
			.describe('Text under the header. A literal string.'),
	})
	.strict();

type ChoiceOptionFields = {
	description: z.ZodOptional<z.ZodString>;
	label: z.ZodString;
	value: z.ZodString;
};

const ChoiceOptionSchema: z.ZodObject<ChoiceOptionFields, 'strict'> = z
	.object({
		label: z.string().min(1).max(TITLE_MAX).describe('Bold label on the button. A literal string.'),
		value: z
			.string()
			.min(1)
			.max(OPTION_VALUE_MAX)
			.regex(OPTION_VALUE_PATTERN)
			.describe('Stable identifier written to the card value when this button is pressed.'),
		description: z
			.string()
			.min(1)
			.max(TEXT_MAX)
			.optional()
			.describe('Secondary line under the label. A literal string.'),
	})
	.strict();

type ChoiceListFields = {
	disabled: z.ZodOptional<typeof BooleanDynamicValueSchema>;
	onSelect: z.ZodOptional<z.ZodType>;
	options: z.ZodArray<typeof ChoiceOptionSchema>;
	subtitle: z.ZodOptional<z.ZodString>;
	title: z.ZodString;
	value: z.ZodType;
};

/**
 * Agentic Forge v0.9 `ChoiceList` schema.
 *
 * A card of numbered option buttons. `title` is the heading. `subtitle` is
 * the line under it. Pressing a button writes that option's `value` and fires
 * `onSelect`. The number is the option's position. Unknown keys are rejected.
 */
export const ChoiceListSchema: z.ZodObject<ChoiceListFields, 'strict'> = z
	.object({
		title: z.string().min(1).max(TITLE_MAX).describe('Card heading. A literal string.'),
		subtitle: z
			.string()
			.max(TITLE_MAX)
			.optional()
			.describe('Secondary line under the heading. A literal string.'),
		options: z
			.array(ChoiceOptionSchema)
			.min(1)
			.max(LIST_MAX)
			.describe('Buttons under the heading, in order. Each button shows its position as a number.'),
		value: StringDataBindingSchema,
		disabled: BooleanDynamicValueSchema.optional().describe(
			'When true, the buttons do not dispatch. A literal boolean or a { path } binding.',
		),
		onSelect: ActionSchema.optional().describe(
			'Fired after the picked value is written. It has no arguments. Read the value path to see the choice.',
		),
	})
	.strict();

type ConfirmationPanelFields = {
	cancelLabel: z.ZodOptional<z.ZodString>;
	confirmLabel: z.ZodString;
	description: z.ZodOptional<z.ZodString>;
	disabled: z.ZodOptional<typeof BooleanDynamicValueSchema>;
	heading: z.ZodOptional<z.ZodString>;
	onCancel: z.ZodOptional<z.ZodType>;
	onConfirm: z.ZodType;
	subtitle: z.ZodOptional<z.ZodString>;
	title: z.ZodString;
};

/**
 * Agentic Forge v0.9 `ConfirmationPanel` schema.
 *
 * `title` is the card heading. `subtitle` is the line under it. `heading` is
 * the bold line in the body. `description` is the paragraph under that.
 * The confirm button (`confirmLabel`) is the primary button and fires `onConfirm`.
 * The cancel button (`cancelLabel`) is optional and fires `onCancel`. The two
 * actions are fixed props, not a list, so each one is a named slot a host can wire.
 * Unknown keys are rejected.
 */
export const ConfirmationPanelSchema: z.ZodObject<ConfirmationPanelFields, 'strict'> = z
	.object({
		title: z.string().min(1).max(TITLE_MAX).describe('Card heading. A literal string.'),
		subtitle: z
			.string()
			.max(TITLE_MAX)
			.optional()
			.describe('Secondary line under the heading. A literal string.'),
		heading: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.optional()
			.describe('Bold line under the header. A literal string.'),
		description: z
			.string()
			.min(1)
			.max(TEXT_MAX)
			.optional()
			.describe('Paragraph under the bold line. A literal string.'),
		confirmLabel: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.describe('Label of the primary button that confirms. A literal string.'),
		onConfirm: ActionSchema.describe(
			'Fired when the confirm button is pressed. { "event": { "name", "context" } } or { "functionCall": { "call", "args" } }.',
		),
		cancelLabel: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.optional()
			.describe(
				'Label of the optional cancel button. It needs onCancel: without it no cancel button renders.',
			),
		onCancel: ActionSchema.optional().describe(
			'Fired when the cancel button is pressed. Send it together with cancelLabel. { "event": { "name", "context" } } or { "functionCall": { "call", "args" } }.',
		),
		disabled: BooleanDynamicValueSchema.optional().describe(
			'When true, the buttons do not dispatch. A literal boolean or a { path } binding.',
		),
	})
	.strict();

/** A column index or an object property name. Functions are not accepted. */
const ChartAccessorSchema: z.ZodUnion<[z.ZodNumber, z.ZodString]> = z
	.union([z.number().int().min(0).max(100), z.string().min(1).max(100)])
	.describe('A column index or an object property name. Not a function.');

const ChartColorEntrySchema: z.ZodObject<{ key: z.ZodString; value: z.ZodString }, 'strict'> = z
	.object({
		key: z.string().max(64) satisfies z.ZodString as z.ZodString,
		value: z.string().max(64) satisfies z.ZodString as z.ZodString,
	})
	.strict();

const ChartColorPaletteSchema: z.ZodUnion<
	[z.ZodArray<z.ZodString>, z.ZodArray<typeof ChartColorEntrySchema>]
> = z
	.union([z.array(z.string().max(64)).max(20), z.array(ChartColorEntrySchema).max(20)])
	.describe(
		'Colors for the series. A list of color strings, or { key, value } pairs that map a category to a color.',
	);

type ChartCardFields = {
	caption: z.ZodOptional<z.ZodString>;
	captionSubtitle: z.ZodOptional<z.ZodString>;
	colorPalette: z.ZodOptional<typeof ChartColorPaletteSchema>;
	height: z.ZodOptional<z.ZodNumber>;
	hideMenu: z.ZodOptional<z.ZodBoolean>;
	showBorder: z.ZodOptional<z.ZodBoolean>;
	subtitle: z.ZodOptional<z.ZodString>;
	title: z.ZodOptional<z.ZodString>;
	width: z.ZodOptional<z.ZodNumber>;
};

type CartesianChartFields = ChartCardFields & {
	colorAccessor: z.ZodOptional<typeof ChartAccessorSchema>;
	data: z.ZodArray<z.ZodUnknown>;
	xAccessor: typeof ChartAccessorSchema;
	yAccessor: typeof ChartAccessorSchema;
};

type StackBarChartFields = ChartCardFields & {
	colorAccessor: typeof ChartAccessorSchema;
	data: z.ZodArray<z.ZodUnknown>;
	xAccessor: typeof ChartAccessorSchema;
	yAccessor: typeof ChartAccessorSchema;
};

type DonutChartFields = ChartCardFields & {
	colorAccessor: typeof ChartAccessorSchema;
	data: z.ZodArray<z.ZodUnknown>;
	innerRadius: z.ZodOptional<z.ZodNumber>;
	labelAccessor: typeof ChartAccessorSchema;
	outerRadius: z.ZodOptional<z.ZodNumber>;
	showMarkLabels: z.ZodOptional<z.ZodBoolean>;
	valueAccessor: typeof ChartAccessorSchema;
};

const chartCardShape = {
	title: z
		.string()
		.max(TITLE_MAX)
		.optional()
		.describe('Card heading. A literal string. This is not drawn inside the plot.'),
	subtitle: z
		.string()
		.max(TITLE_MAX)
		.optional()
		.describe('Secondary line under the card heading. A literal string.'),
	caption: z
		.string()
		.max(TEXT_MAX)
		.optional()
		.describe('Bold line under the plot, for example a team and date range. A literal string.'),
	captionSubtitle: z
		.string()
		.max(TITLE_MAX)
		.optional()
		.describe('Secondary line under the caption. A literal string.'),
	width: z
		.number()
		.min(1)
		.max(2000)
		.optional()
		.describe('Plot width in pixels. Omit it for a responsive width.'),
	height: z
		.number()
		.min(1)
		.max(2000)
		.optional()
		.describe('Plot height in pixels. Defaults to 400 when omitted.'),
	showBorder: z
		.boolean()
		.optional()
		.describe('Draw a border around the plot. Defaults to false because the card is the frame.'),
	hideMenu: z.boolean().optional().describe('Hide the plot menu in the top right corner.'),
	colorPalette: ChartColorPaletteSchema.optional(),
};

/**
 * Agentic Forge v0.9 `BarChart` schema. Data and accessors match Forge UI Kit.
 * The surrounding title, subtitle, and caption are card text, not plot chrome.
 */
export const BarChartSchema: z.ZodObject<CartesianChartFields, 'strict'> = z
	.object({
		...chartCardShape,
		data: z
			.array(z.unknown())
			.min(1)
			.max(CHART_DATA_MAX)
			.describe('Rows as an array of arrays or an array of objects. At least one row.'),
		xAccessor: ChartAccessorSchema.describe('Column or property for the x axis.'),
		yAccessor: ChartAccessorSchema.describe('Column or property for the y axis.'),
		colorAccessor: ChartAccessorSchema.optional().describe(
			'Column or property for the series color.',
		),
	})
	.strict();

/**
 * Agentic Forge v0.9 `LineChart` schema. Same props as `BarChart`.
 */
export const LineChartSchema: z.ZodObject<CartesianChartFields, 'strict'> = z
	.object({
		...chartCardShape,
		data: z
			.array(z.unknown())
			.min(1)
			.max(CHART_DATA_MAX)
			.describe('Rows as an array of arrays or an array of objects. At least one row.'),
		xAccessor: ChartAccessorSchema.describe('Column or property for the x axis.'),
		yAccessor: ChartAccessorSchema.describe('Column or property for the y axis.'),
		colorAccessor: ChartAccessorSchema.optional().describe(
			'Column or property for the series color.',
		),
	})
	.strict();

/**
 * Agentic Forge v0.9 `StackBarChart` schema. Same card props as `BarChart`.
 * `colorAccessor` is required because each stack segment is a series.
 */
export const StackBarChartSchema: z.ZodObject<StackBarChartFields, 'strict'> = z
	.object({
		...chartCardShape,
		data: z
			.array(z.unknown())
			.min(1)
			.max(CHART_DATA_MAX)
			.describe('Rows as an array of arrays or an array of objects. At least one row.'),
		xAccessor: ChartAccessorSchema.describe('Column or property for the x axis.'),
		yAccessor: ChartAccessorSchema.describe('Column or property for the y axis.'),
		colorAccessor: ChartAccessorSchema.describe(
			'Column or property for the stack series. Each distinct value is one segment.',
		),
	})
	.strict();

/**
 * Agentic Forge v0.9 `DonutChart` schema. Slice accessors match Forge UI Kit.
 */
export const DonutChartSchema: z.ZodObject<DonutChartFields, 'strict'> = z
	.object({
		...chartCardShape,
		data: z
			.array(z.unknown())
			.min(1)
			.max(CHART_DATA_MAX)
			.describe('Slices as an array of arrays or an array of objects. At least one slice.'),
		colorAccessor: ChartAccessorSchema.describe('Column or property for the slice color.'),
		valueAccessor: ChartAccessorSchema.describe('Column or property for the slice size.'),
		labelAccessor: ChartAccessorSchema.describe('Column or property for the slice label.'),
		showMarkLabels: z
			.boolean()
			.optional()
			.describe('Show the value on each slice. Defaults to false.'),
		innerRadius: z
			.number()
			.min(0)
			.max(1000)
			.optional()
			.describe('Radius of the inner circle in pixels. Omit it for a responsive radius.'),
		outerRadius: z
			.number()
			.min(0)
			.max(1000)
			.optional()
			.describe('Radius of the outer circle in pixels. Omit it for a responsive radius.'),
	})
	.strict();
