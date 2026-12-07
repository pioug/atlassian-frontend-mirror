/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- Catalog schema file: one named `XxxSchema` export per component. Shared binding helpers stay co-located. */

/**
 * Zod schemas for the Agentic Forge v0.9 catalog
 * (`com.atlassian.agentic-forge/v0_9/v1`).
 *
 * `ResultPanel` is a completed result: a heading and a summary. Both values
 * are literals. There is no action prop. The host's tool-result envelope
 * (`text`, `ui`, `completed`) stays outside this schema.
 *
 * `MultipleChoice` is a copy of the ADS v0.9 `MultipleChoice` contract so a
 * Forge surface can ask for a selection without loading the ADS catalog. Unlike
 * the ADS copy, its presentation (`label`, `placeholder`, `invalid`, option
 * labels) and `accessibility` are literal JSON: only `value` (writable) and
 * `disabled` accept a `{ path }` binding.
 *
 * `BarChart`, `LineChart`, and `PieChart` match the Forge UI Kit chart props.
 * `data` is an array of arrays or an array of objects, and accessors are a
 * column index or a property name. Titles, captions, colors, borders, menus,
 * and plot margins are literals. The title and subtitle are the card heading,
 * not the plot's own title.
 *
 * `ResultPanel` and `MultipleChoice` redeclare `accessibility` as literal-only.
 * The shared `ComponentCommon` envelope and `DynamicString` are unchanged; the
 * component's own `accessibility` property narrows them for this catalog only.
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

/** Forge-only: accessibility text is literal. Narrows the shared dynamic envelope. */
const LiteralAccessibilitySchema: z.ZodObject<
	{
		description: z.ZodOptional<z.ZodString>;
		label: z.ZodOptional<z.ZodString>;
	},
	'strict'
> = z
	.object({
		label: z
			.string()
			.optional()
			.describe(
				'A short string used by assistive technologies to convey the purpose of an element.',
			),
		description: z
			.string()
			.optional()
			.describe('Additional information provided by assistive technologies about an element.'),
	})
	.strict()
	.describe('Literal attributes to enhance accessibility.');

const BooleanDynamicValueSchema: z.ZodType = z
	.union([z.boolean(), z.object({ path: z.string() })])
	.describe('A literal boolean OR a `{ path }` JSON-pointer binding into the surface data model.');

/**
 * Wire-level shape for a value that resolves to `string[]`.
 * Pass `{ path }` for two-way state.
 */
const StringListDataBindingSchema: z.ZodType = z
	.union([z.array(z.string()), z.object({ path: z.string() })])
	.describe(
		'JSON-pointer binding to a string array, or a literal `string[]`. Two-way bound for multi-select; the adapter writes the selected values back.',
	);

/**
 * Agentic Forge v0.9 `ResultPanel` schema.
 *
 * `title` is the heading. `summary` is the body and keeps authored line
 * breaks. Unknown keys, including actions, are rejected.
 */
export const ResultPanelSchema: z.ZodObject<
	{
		accessibility: z.ZodOptional<typeof LiteralAccessibilitySchema>;
		summary: z.ZodString;
		title: z.ZodString;
	},
	'strict'
> = z
	.object({
		accessibility: LiteralAccessibilitySchema.optional(),
		summary: z.string().min(1).describe('Result body. Line breaks are shown as authored.'),
		title: z.string().min(1).describe('Heading for the completed result.'),
	})
	.strict();

/**
 * Agentic Forge v0.9 `MultipleChoice` schema.
 *
 * Copied from the ADS v0.9 `MultipleChoice` contract (DSP-25085):
 *  - `style` omitted / `'select'`, `multiple: false` → single select
 *  - `style` omitted / `'select'`, `multiple: true`  → multi select
 *  - `style: 'action'`                               → menu of actions
 *
 * `value` is always a string array, either as a literal or a `{ path }`
 * binding. The adapter writes the selection back when `value` is bound.
 */
export const MultipleChoiceSchema: z.ZodObject<{
	accessibility: z.ZodOptional<typeof LiteralAccessibilitySchema>;
	disabled: z.ZodOptional<z.ZodType>;
	filterable: z.ZodOptional<z.ZodBoolean>;
	invalid: z.ZodOptional<z.ZodBoolean>;
	label: z.ZodOptional<z.ZodString>;
	multiple: z.ZodOptional<z.ZodBoolean>;
	onChange: z.ZodOptional<z.ZodType>;
	options: z.ZodArray<z.ZodObject<{ label: z.ZodString; value: z.ZodString }>>;
	placeholder: z.ZodOptional<z.ZodString>;
	style: z.ZodOptional<z.ZodEnum<['select', 'action']>>;
	value: z.ZodType;
}> = z.object({
	options: z
		.array(
			z.object({
				label: z.string().describe('Visible option label. A literal string.'),
				value: z.string().describe('Stable identifier persisted to the data model.'),
			}),
		)
		.describe('Available options.'),
	value: StringListDataBindingSchema.describe(
		'Selected values. A string array, or { "path": "/pointer" } so the selection is written back. Read that path to see what was picked.',
	),
	accessibility: LiteralAccessibilitySchema.optional(),
	label: z.string().optional().describe('Visible group label. A literal string.'),
	multiple: z
		.boolean()
		.optional()
		.describe('Allow more than one selection. Defaults to false. Ignored when style is "action".'),
	style: z
		.enum(['select', 'action'])
		.optional()
		.describe(
			'"select" (default) is a dropdown. "action" is a menu. Picking an item writes value and fires onChange.',
		),
	placeholder: z.string().optional().describe('Empty-state text. A literal string.'),
	disabled: BooleanDynamicValueSchema.optional(),
	invalid: z.boolean().optional().describe('Show the invalid state. A literal boolean.'),
	filterable: z
		.boolean()
		.optional()
		.describe(
			'Show a search box in the dropdown. Defaults to true. Ignored when style is "action".',
		),
	onChange: ActionSchema.optional().describe(
		'Fired after the selection is written to value. It has no arguments. Read the value path to see the choice, or put context on the action, for example { "event": { "name": "picked", "context": { "from": "fruit-menu" } } }.',
	),
});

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

type PlotMarginFields = {
	plotMargin: z.ZodOptional<z.ZodString>;
	plotMarginBottom: z.ZodOptional<z.ZodString>;
	plotMarginLeft: z.ZodOptional<z.ZodString>;
	plotMarginRight: z.ZodOptional<z.ZodString>;
	plotMarginTop: z.ZodOptional<z.ZodString>;
};

type CartesianChartFields = ChartCardFields &
	PlotMarginFields & {
		colorAccessor: z.ZodOptional<typeof ChartAccessorSchema>;
		data: z.ZodArray<z.ZodUnknown>;
		xAccessor: typeof ChartAccessorSchema;
		yAccessor: typeof ChartAccessorSchema;
	};

type PieChartFields = ChartCardFields & {
	colorAccessor: typeof ChartAccessorSchema;
	data: z.ZodArray<z.ZodUnknown>;
	labelAccessor: typeof ChartAccessorSchema;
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

const plotMarginShape = {
	plotMargin: z
		.string()
		.optional()
		.describe('Space token applied to every side of the plot, for example "space.200".'),
	plotMarginTop: z.string().optional().describe('Space token for the top plot margin.'),
	plotMarginRight: z.string().optional().describe('Space token for the right plot margin.'),
	plotMarginBottom: z.string().optional().describe('Space token for the bottom plot margin.'),
	plotMarginLeft: z.string().optional().describe('Space token for the left plot margin.'),
};

/**
 * Agentic Forge v0.9 `BarChart` schema. Data and accessors match Forge UI Kit.
 * The surrounding title, subtitle, and caption are card text, not plot chrome.
 */
export const BarChartSchema: z.ZodObject<CartesianChartFields, 'strict'> = z
	.object({
		...chartCardShape,
		...plotMarginShape,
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
		...plotMarginShape,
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
 * Agentic Forge v0.9 `PieChart` schema. Slice accessors match Forge UI Kit.
 */
export const PieChartSchema: z.ZodObject<PieChartFields, 'strict'> = z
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
	})
	.strict();
