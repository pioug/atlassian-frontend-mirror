/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- Catalog schema file: one named `XxxSchema` export per component. Shared binding helpers stay co-located. */

/**
 * Zod schemas for the Agentic Forge v0.9 catalog
 * (`com.atlassian.agentic-forge/v0_9/v1`).
 *
 * The host owns the card frame. ChoiceList requires a title. DataTable and
 * TaskTracker titles are optional. No component has a module name.
 *
 * `StatusCard` is a status update: an optional status lozenge and markdown
 * `content`. Every value is a literal. There is no action prop.
 * The host's tool-result envelope (`text`, `ui`, `completed`) stays outside
 * this schema.
 *
 * `ChoiceList` asks for one choice. `title` is required.
 * Each option is a numbered
 * button. `value` (the picked option) and `disabled` accept a `{ path }` binding.
 * `onSelect` fires after the pick is written. Labels and descriptions are literal.
 *
 * `ConfirmationPanel` asks for confirmation. `content` is markdown above the
 * buttons. The confirm button fires `onConfirm`. An optional
 * cancel button fires `onCancel`. Button text is literal. `disabled` is a boolean
 * or a `{ path }` binding.
 *
 * `DataTable` is a table of up to 25 rows, shown five at a time, with one or two
 * columns. `title` is optional. Each cell has a `primaryItem` on top and an optional `secondaryItem`
 * under it. An item is text, subtext, a status, or a link.
 * Every value is a literal.
 *
 * `TaskTracker` shows one to five steps, each with a label, an optional description, and a
 * status: done, toDo, inProgress, or failed. `title` is optional. An optional status line sits under
 * the steps. The optional primary and secondary buttons fire `onPrimaryAction`
 * and `onSecondaryAction`. `disabled` is a boolean or a `{ path }` binding.
 *
 * `BarChart`, `LineChart`, `StackBarChart`, and `DonutChart` match the Forge UI Kit
 * chart props.
 * `data` is an array of arrays or an array of objects, and accessors are a
 * column index or a property name. The caption, colors, borders, and menus
 * are literals. There are no actions or `{ path }` bindings.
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
const TITLE_MAX = 100;
const TEXT_MAX = 2000;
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

const StatusCardStatusSchema: z.ZodObject<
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

type StatusCardFields = {
	content: z.ZodString;
	status: z.ZodOptional<typeof StatusCardStatusSchema>;
};

/**
 * Agentic Forge v0.9 `StatusCard` schema.
 *
 * `status` is an optional lozenge above the markdown `content`. Unknown keys,
 * including actions, are rejected.
 */
export const StatusCardSchema: z.ZodObject<StatusCardFields, 'strict'> = z
	.object({
		status: StatusCardStatusSchema.optional().describe(
			'Optional status lozenge above the content. text and appearance are literals.',
		),
		content: z
			.string()
			.min(1)
			.max(TEXT_MAX)
			.describe(
				'Markdown content, for example paragraphs, lists, links, tables, and code. A literal string. Raw HTML shows as text and images show their alt text.',
			),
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
			.describe('Stable identifier written to the bound value when this button is pressed.'),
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
	title: z.ZodString;
	value: z.ZodType;
};

/**
 * Agentic Forge v0.9 `ChoiceList` schema.
 *
 * `title` is required. Two to five numbered option buttons. Pressing a button
 * writes that option's `value` and fires `onSelect`. The number is the option's
 * position. Unknown keys are rejected.
 */
export const ChoiceListSchema: z.ZodObject<ChoiceListFields, 'strict'> = z
	.object({
		title: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.describe('Title shown above the options. A literal string.'),
		options: z
			.array(ChoiceOptionSchema)
			.min(2)
			.max(5)
			.describe(
				'Option buttons, in order. Two to five options. Each button shows its position as a number.',
			),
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
	content: z.ZodOptional<z.ZodString>;
	disabled: z.ZodOptional<typeof BooleanDynamicValueSchema>;
	onCancel: z.ZodOptional<z.ZodType>;
	onConfirm: z.ZodType;
};

/**
 * Agentic Forge v0.9 `ConfirmationPanel` schema.
 *
 * `content` is markdown above the buttons. The confirm button (`confirmLabel`) is the primary button and fires `onConfirm`.
 * The cancel button (`cancelLabel`) is optional and fires `onCancel`. The two
 * actions are fixed props, not a list, so each one is a named slot a host can wire.
 * Unknown keys are rejected.
 */
export const ConfirmationPanelSchema: z.ZodObject<ConfirmationPanelFields, 'strict'> = z
	.object({
		content: z
			.string()
			.min(1)
			.max(TEXT_MAX)
			.optional()
			.describe(
				'Markdown above the buttons, for example paragraphs, lists, links, tables, and code. A literal string. Raw HTML shows as text and images show their alt text.',
			),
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

const DATA_TABLE_ROWS_MAX = 25;
const DATA_TABLE_COLUMNS_MAX = 2;
const URL_MAX = 2000;
const HTTP_URL_PATTERN = /^https?:\/\//i;

const DataTableTextItemSchema: z.ZodObject<
	{ text: z.ZodString; type: z.ZodLiteral<'text'> },
	'strict'
> = z
	.object({
		type: z.literal('text'),
		text: z.string().min(1).max(TITLE_MAX).describe('Primary text. A literal string.'),
	})
	.strict();

const DataTableSubtextItemSchema: z.ZodObject<
	{ text: z.ZodString; type: z.ZodLiteral<'subtext'> },
	'strict'
> = z
	.object({
		type: z.literal('subtext'),
		text: z.string().min(1).max(TITLE_MAX).describe('Secondary text in a subtle color.'),
	})
	.strict();

const DataTableStatusItemSchema: z.ZodObject<
	{
		appearance: z.ZodOptional<
			z.ZodEnum<['default', 'inprogress', 'moved', 'new', 'removed', 'success']>
		>;
		text: z.ZodString;
		type: z.ZodLiteral<'status'>;
	},
	'strict'
> = z
	.object({
		type: z.literal('status'),
		text: z.string().min(1).max(100).describe('Short status label, for example "Over target".'),
		appearance: z
			.enum(['default', 'inprogress', 'moved', 'new', 'removed', 'success'])
			.optional()
			.describe('Lozenge color. Omit it for the default color. moved is the yellow state.'),
	})
	.strict();

const DataTableLinkItemSchema: z.ZodObject<
	{ href: z.ZodString; text: z.ZodString; type: z.ZodLiteral<'link'> },
	'strict'
> = z
	.object({
		type: z.literal('link'),
		text: z.string().min(1).max(TITLE_MAX).describe('Link text. A literal string.'),
		href: z
			.string()
			.max(URL_MAX)
			.regex(HTTP_URL_PATTERN)
			.describe('Absolute http or https URL. It opens in a new tab.'),
	})
	.strict();

const DataTableItemSchema: z.ZodUnion<
	[
		typeof DataTableTextItemSchema,
		typeof DataTableSubtextItemSchema,
		typeof DataTableStatusItemSchema,
		typeof DataTableLinkItemSchema,
	]
> = z
	.union([
		DataTableTextItemSchema,
		DataTableSubtextItemSchema,
		DataTableStatusItemSchema,
		DataTableLinkItemSchema,
	])
	.describe('One line in a cell: text, subtext, status, or link.');

const DataTableCellSchema: z.ZodObject<
	{
		primaryItem: typeof DataTableItemSchema;
		secondaryItem: z.ZodOptional<typeof DataTableItemSchema>;
	},
	'strict'
> = z
	.object({
		primaryItem: DataTableItemSchema.describe('Top line of the cell.'),
		secondaryItem: DataTableItemSchema.optional().describe(
			'Optional bottom line of the cell, under primaryItem.',
		),
	})
	.strict();

const DataTableColumnSchema: z.ZodObject<{ header: z.ZodString }, 'strict'> = z
	.object({
		header: z.string().min(1).max(TITLE_MAX).describe('Column header. A literal string.'),
	})
	.strict();

const DataTableRowSchema: z.ZodObject<{ cells: z.ZodArray<typeof DataTableCellSchema> }, 'strict'> =
	z
		.object({
			cells: z
				.array(DataTableCellSchema)
				.min(1)
				.max(DATA_TABLE_COLUMNS_MAX)
				.describe('One cell per column, in column order.'),
		})
		.strict();

type DataTableFields = {
	columns: z.ZodArray<typeof DataTableColumnSchema>;
	rows: z.ZodArray<typeof DataTableRowSchema>;
	title: z.ZodOptional<z.ZodString>;
};

/**
 * Agentic Forge v0.9 `DataTable` schema.
 *
 * `title` is optional. `columns` are the column headers. There are no row headers.
 * Each row has one cell per column. Each cell has a `primaryItem` on top and an
 * optional `secondaryItem` under it. The table shows five rows per page.
 * Unknown keys are rejected.
 */
export const DataTableSchema: z.ZodObject<DataTableFields, 'strict'> = z
	.object({
		title: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.optional()
			.describe('Optional title shown above the table. A literal string.'),
		columns: z
			.array(DataTableColumnSchema)
			.min(1)
			.max(DATA_TABLE_COLUMNS_MAX)
			.describe(
				'At least one and at most two column headers. The second column is aligned to the end.',
			),
		rows: z
			.array(DataTableRowSchema)
			.min(1)
			.max(DATA_TABLE_ROWS_MAX)
			.describe(
				'Up to 25 rows, shown five per page. Each row has one cell per column. There are no row headers.',
			),
	})
	.strict();

const TASK_TRACKER_STEPS_MAX = 5;

const TaskTrackerStepSchema: z.ZodObject<
	{
		description: z.ZodOptional<z.ZodString>;
		label: z.ZodString;
		status: z.ZodEnum<['done', 'toDo', 'inProgress', 'failed']>;
	},
	'strict'
> = z
	.object({
		label: z.string().min(1).max(TITLE_MAX).describe('Step label. A literal string.'),
		description: z
			.string()
			.min(1)
			.max(TEXT_MAX)
			.optional()
			.describe('Optional description under the step label. A literal string.'),
		status: z
			.enum(['done', 'toDo', 'inProgress', 'failed'])
			.describe('Step status. done, toDo, inProgress, or failed.'),
	})
	.strict();

type TaskTrackerFields = {
	disabled: z.ZodOptional<typeof BooleanDynamicValueSchema>;
	onPrimaryAction: z.ZodOptional<z.ZodType>;
	onSecondaryAction: z.ZodOptional<z.ZodType>;
	primaryActionLabel: z.ZodOptional<z.ZodString>;
	secondaryActionLabel: z.ZodOptional<z.ZodString>;
	statusText: z.ZodOptional<z.ZodString>;
	steps: z.ZodArray<typeof TaskTrackerStepSchema>;
	title: z.ZodOptional<z.ZodString>;
};

/**
 * Agentic Forge v0.9 `TaskTracker` schema.
 *
 * `title` is optional. `steps` is one to five steps, each with `label`, an optional
 * `description`, and a `status`. `statusText` is an optional line under the steps. The primary and secondary
 * buttons are optional fixed slots: each renders only with both its label and
 * its action. Unknown keys are rejected.
 */
export const TaskTrackerSchema: z.ZodObject<TaskTrackerFields, 'strict'> = z
	.object({
		title: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.optional()
			.describe('Optional title shown above the steps. A literal string.'),
		steps: z
			.array(TaskTrackerStepSchema)
			.min(1)
			.max(TASK_TRACKER_STEPS_MAX)
			.describe('One to five steps, in order.'),
		statusText: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.optional()
			.describe('Optional line under the steps, for example "Status as of 8:24 AM".'),
		primaryActionLabel: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.optional()
			.describe(
				'Label of the optional primary button. It needs onPrimaryAction: without it no primary button renders.',
			),
		onPrimaryAction: ActionSchema.optional().describe(
			'Fired when the primary button is pressed. { "event": { "name", "context" } } or { "functionCall": { "call", "args" } }.',
		),
		secondaryActionLabel: z
			.string()
			.min(1)
			.max(TITLE_MAX)
			.optional()
			.describe(
				'Label of the optional secondary button. It needs onSecondaryAction: without it no secondary button renders.',
			),
		onSecondaryAction: ActionSchema.optional().describe(
			'Fired when the secondary button is pressed. { "event": { "name", "context" } } or { "functionCall": { "call", "args" } }.',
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

type ChartSharedFields = {
	caption: z.ZodOptional<z.ZodString>;
	colorPalette: z.ZodOptional<typeof ChartColorPaletteSchema>;
	height: z.ZodOptional<z.ZodNumber>;
	hideMenu: z.ZodOptional<z.ZodBoolean>;
	showBorder: z.ZodOptional<z.ZodBoolean>;
};

type CartesianChartFields = ChartSharedFields & {
	colorAccessor: z.ZodOptional<typeof ChartAccessorSchema>;
	data: z.ZodArray<z.ZodUnknown>;
	xAccessor: typeof ChartAccessorSchema;
	yAccessor: typeof ChartAccessorSchema;
};

type StackBarChartFields = ChartSharedFields & {
	colorAccessor: typeof ChartAccessorSchema;
	data: z.ZodArray<z.ZodUnknown>;
	xAccessor: typeof ChartAccessorSchema;
	yAccessor: typeof ChartAccessorSchema;
};

type DonutChartFields = ChartSharedFields & {
	colorAccessor: typeof ChartAccessorSchema;
	data: z.ZodArray<z.ZodUnknown>;
	innerRadius: z.ZodOptional<z.ZodNumber>;
	labelAccessor: typeof ChartAccessorSchema;
	outerRadius: z.ZodOptional<z.ZodNumber>;
	showMarkLabels: z.ZodOptional<z.ZodBoolean>;
	valueAccessor: typeof ChartAccessorSchema;
};

const chartSharedShape = {
	caption: z
		.string()
		.max(TEXT_MAX)
		.optional()
		.describe('Bold line under the plot, for example a team and date range. A literal string.'),
	height: z
		.number()
		.min(1)
		.max(2000)
		.optional()
		.describe('Plot height in pixels. Defaults to 400 when omitted.'),
	showBorder: z
		.boolean()
		.optional()
		.describe('Draw a border around the plot. Defaults to false because the host draws the frame.'),
	hideMenu: z.boolean().optional().describe('Hide the plot menu in the top right corner.'),
	colorPalette: ChartColorPaletteSchema.optional(),
};

/**
 * Agentic Forge v0.9 `BarChart` schema. Data and accessors match Forge UI Kit.
 * The caption is text under the plot, not plot chrome.
 */
export const BarChartSchema: z.ZodObject<CartesianChartFields, 'strict'> = z
	.object({
		...chartSharedShape,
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
		...chartSharedShape,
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
 * Agentic Forge v0.9 `StackBarChart` schema. Same shared props as `BarChart`.
 * `colorAccessor` is required because each stack segment is a series.
 */
export const StackBarChartSchema: z.ZodObject<StackBarChartFields, 'strict'> = z
	.object({
		...chartSharedShape,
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
		...chartSharedShape,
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
