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
 * Each action is a button. Button text is literal. `disabled` is a boolean or
 * a `{ path }` binding.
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

/**
 * Action shape mirrored from the ADS catalog. The adapter casts a resolved
 * action to `() => void` at call time.
 */
const ActionSchema: z.ZodType = z
	.union([
		z.object({
			event: z.object({
				name: z.string(),
				context: z.record(z.string(), z.unknown()).optional(),
			}),
		}),
		z.object({
			functionCall: z.object({
				call: z.string(),
				args: z.record(z.string(), z.unknown()),
				returnType: z.string().optional(),
			}),
		}),
	])
	.describe('Action payload dispatched when the component is interacted with.');

const BooleanDynamicValueSchema: z.ZodUnion<[z.ZodBoolean, z.ZodObject<{ path: z.ZodString }>]> = z
	.union([z.boolean(), z.object({ path: z.string() })])
	.describe('A literal boolean OR a `{ path }` JSON-pointer binding into the surface data model.');

/** A selected option id. Pass `{ path }` so the adapter can write the pick back. */
const StringDataBindingSchema: z.ZodType = z
	.union([z.string(), z.object({ path: z.string() })])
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
		title: z.string().min(1).describe('Card heading. A literal string.'),
		subtitle: z.string().optional().describe('Secondary line under the heading. A literal string.'),
		status: OutcomeStatusSchema.optional().describe(
			'Status lozenge at the end of the header. text and appearance are literals.',
		),
		description: z.string().min(1).optional().describe('Text under the header. A literal string.'),
	})
	.strict();

type ChoiceOptionFields = {
	description: z.ZodOptional<z.ZodString>;
	label: z.ZodString;
	value: z.ZodString;
};

const ChoiceOptionSchema: z.ZodObject<ChoiceOptionFields, 'strict'> = z
	.object({
		label: z.string().min(1).describe('Bold label on the button. A literal string.'),
		value: z
			.string()
			.min(1)
			.describe('Stable identifier written to the card value when this button is pressed.'),
		description: z
			.string()
			.min(1)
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
		title: z.string().min(1).describe('Card heading. A literal string.'),
		subtitle: z.string().optional().describe('Secondary line under the heading. A literal string.'),
		options: z
			.array(ChoiceOptionSchema)
			.min(1)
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

/**
 * A button action. A union so the binder turns it into a function. Both
 * branches are `{ event }` so Forge admission does not see a functionCall.
 */
const ConfirmationActionSchema: z.ZodType = z.union([
	z
		.object({
			event: z
				.object({
					name: z.string().min(1),
					context: z.record(z.string(), z.unknown()).optional(),
				})
				.strict(),
		})
		.strict(),
	z
		.object({
			event: z
				.object({
					name: z.string().min(1),
				})
				.strict(),
		})
		.strict(),
]);

type ConfirmationButtonFields = {
	action: z.ZodType;
	appearance: z.ZodOptional<z.ZodEnum<['default', 'primary', 'subtle']>>;
	label: z.ZodString;
};

const ConfirmationButtonSchema: z.ZodObject<ConfirmationButtonFields, 'strict'> = z
	.object({
		label: z.string().min(1).describe('Button label. A literal string.'),
		appearance: z
			.enum(['default', 'primary', 'subtle'])
			.optional()
			.describe('Button color. Omit it for the default button. primary is the blue button.'),
		action: ConfirmationActionSchema.describe(
			'Dispatched when the button is pressed. { "event": { "name", "context" } }.',
		),
	})
	.strict();

type ConfirmationPanelFields = {
	actions: z.ZodArray<typeof ConfirmationButtonSchema>;
	description: z.ZodOptional<z.ZodString>;
	disabled: z.ZodOptional<typeof BooleanDynamicValueSchema>;
	heading: z.ZodOptional<z.ZodString>;
	subtitle: z.ZodOptional<z.ZodString>;
	title: z.ZodString;
};

/**
 * Agentic Forge v0.9 `ConfirmationPanel` schema.
 *
 * `title` is the card heading. `subtitle` is the line under it. `heading` is
 * the bold line in the body. `description` is the paragraph under that.
 * `actions` are the buttons at the end of the card. Unknown keys are rejected.
 */
export const ConfirmationPanelSchema: z.ZodObject<ConfirmationPanelFields, 'strict'> = z
	.object({
		title: z.string().min(1).describe('Card heading. A literal string.'),
		subtitle: z.string().optional().describe('Secondary line under the heading. A literal string.'),
		heading: z.string().min(1).optional().describe('Bold line under the header. A literal string.'),
		description: z
			.string()
			.min(1)
			.optional()
			.describe('Paragraph under the bold line. A literal string.'),
		actions: z
			.array(ConfirmationButtonSchema)
			.min(1)
			.describe(
				'Buttons at the end of the card, in order. The last primary button is the confirmation.',
			),
		disabled: BooleanDynamicValueSchema.optional().describe(
			'When true, the buttons do not dispatch. A literal boolean or a { path } binding.',
		),
	})
	.strict();

/** A column index or an object property name. Functions are not accepted. */
const ChartAccessorSchema: z.ZodUnion<[z.ZodNumber, z.ZodString]> = z
	.union([z.number(), z.string()])
	.describe('A column index or an object property name. Not a function.');

const ChartColorEntrySchema: z.ZodObject<{ key: z.ZodString; value: z.ZodString }, 'strict'> = z
	.object({
		key: z.string() satisfies z.ZodString as z.ZodString,
		value: z.string() satisfies z.ZodString as z.ZodString,
	})
	.strict();

const ChartColorPaletteSchema: z.ZodUnion<
	[z.ZodArray<z.ZodString>, z.ZodArray<typeof ChartColorEntrySchema>]
> = z
	.union([z.array(z.string()), z.array(ChartColorEntrySchema)])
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
		.optional()
		.describe('Card heading. A literal string. This is not drawn inside the plot.'),
	subtitle: z
		.string()
		.optional()
		.describe('Secondary line under the card heading. A literal string.'),
	caption: z
		.string()
		.optional()
		.describe('Bold line under the plot, for example a team and date range. A literal string.'),
	captionSubtitle: z
		.string()
		.optional()
		.describe('Secondary line under the caption. A literal string.'),
	width: z.number().optional().describe('Plot width in pixels. Omit it for a responsive width.'),
	height: z.number().optional().describe('Plot height in pixels. Defaults to 400 when omitted.'),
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
			.optional()
			.describe('Radius of the inner circle in pixels. Omit it for a responsive radius.'),
		outerRadius: z
			.number()
			.optional()
			.describe('Radius of the outer circle in pixels. Omit it for a responsive radius.'),
	})
	.strict();
