/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- Catalog schema file: one named `XxxSchema` export per component is the entire point (mirrors `../v0_9/schemas.ts`). Shared helper consts (`ActionSchema`, `PathBindingSchema`, …) are intentionally co-located. */

/**
 * Zod schemas for the Agentic Jira v0.9 catalog
 * (`com.atlassian.agentic-jira/v0_9/v1`).
 *
 * High-level agentic-workflow composites, modelled on the Jira
 * agent-session tools they package:
 *
 *  - `MultipleChoiceQuestions` — multi-question Q&A card used by agents at
 *    (pre)planning time (mirrors `@atlassian/agentic-planning`'s
 *    `MultipleChoiceQuestionsTool`).
 *  - `RepositoryPicker` — grouped repository selector with optional
 *    custom-URL entry (mirrors `@atlassian/repository-choice`'s
 *    `RepositoryChoiceForm`, without its extra-context editor).
 *  - `ToolApproval` — one Allow/Reject view per pending tool, presented
 *    as a carousel (reworked from ai-agent-sessions'
 *    `DefaultMCPActionPlan` bulk-confirm design).
 *
 * Design stance: these are deliberately COARSE components. The platform —
 * not the agent — owns composition and UX; the agent supplies data and
 * receives semantic events. This keeps generated UI stable across model
 * runs and keeps prompt contracts small.
 *
 * As with the v0.9 ADS catalog: in v0.9+ the engine does NOT validate
 * against built-in component schemas — the schema declared here IS the
 * wire contract, and extension props survive end-to-end.
 */

import { z } from 'zod';

import { ChecksSchema, FunctionCallSchema } from '../v0_9/schemas';

/**
 * v0.9 action shape, mirroring the canonical basic_catalog `action` union.
 *
 * Local copy for the same reason as `../v0_9/schemas.ts`: importing the
 * upstream `ActionSchema` would add `@a2ui/web_core` coupling this
 * React-free package deliberately avoids at runtime.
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

/**
 * A `{ path }` JSON-pointer write binding for a structured record value.
 *
 * IMPORTANT: declared as a UNION with the literal record shape because the
 * engine's schema scraper (`scrapeSchemaBehavior` in `@a2ui/web_core`)
 * classifies a prop as a reactive data binding ONLY when its schema is a
 * `ZodUnion` containing a `{ path }` object option. A plain
 * `z.object({ path })` would be treated as a static literal and never
 * resolved against the data model. Always author these props as
 * `{ path: '/...' }` bindings — the literal branch exists for the scraper
 * and for read-only snapshots, not as a recommended authoring shape.
 */
const RecordBindingSchema: z.ZodType = z
	.union([z.object({ path: z.string() }), z.record(z.string(), z.unknown())])
	.describe(
		'A `{ path }` JSON-pointer binding into the surface data model (write target). Author as a binding.',
	);

/** A literal string OR a `{ path }` JSON-pointer binding (read-only use). */
const StringBindingSchema: z.ZodType = z
	.union([z.string(), z.object({ path: z.string() })])
	.describe('A literal string OR a `{ path }` JSON-pointer binding into the surface data model.');

/** A literal boolean OR a `{ path }` JSON-pointer binding. */
const BooleanDynamicValueSchema: z.ZodType = z
	.union([z.boolean(), z.object({ path: z.string() })])
	.describe('A literal boolean OR a `{ path }` JSON-pointer binding into the surface data model.');

/** A `{ path }` JSON-pointer binding. */
const PathBindingSchema: z.ZodObject<{ path: z.ZodString }> = z.object({ path: z.string() });

/**
 * Arguments of the `getData` catalog function. `source` names a host data
 * source, `default` is the value used while loading or when the call fails,
 * `enabled` gates the request, and every other top-level key is passed to the
 * source as a parameter (kept when it resolves to `undefined`, so the host can
 * tell an unset param from an absent one).
 */
export const GetDataFunctionArgsSchema: z.ZodType = z
	.object({
		source: z.string().min(1).describe('Host data source id, e.g. `bitbucket.repositories`.'),
		default: z.unknown().optional().describe('Value used while loading or on failure.'),
		enabled: z
			.unknown()
			.optional()
			.describe(
				'When given and not `true` (e.g. a `{ path }` that is unset or false), no request is made and the result is `idle` with `default`.',
			),
	})
	.catchall(z.unknown());

/**
 * Arguments of the `itemsMatch` catalog function: `true` when every item of
 * `value` matches `pattern`. Nothing, or an empty array, passes (pair with
 * `required`). A string or a single object is one item. With `field`, an
 * object item is matched by that property; a string item is matched as is.
 */
export const ItemsMatchFunctionArgsSchema: z.ZodType = z.object({
	value: z.unknown().describe('A string, an object, or an array of them.'),
	pattern: z
		.preprocess((pattern) => (pattern === undefined ? undefined : String(pattern)), z.string())
		.describe('ECMAScript regular expression each item must match (no flags).'),
	field: z.string().optional().describe('Property of an object item to match, e.g. `url`.'),
});

/**
 * One selectable option inside a `MultipleChoiceQuestions` question.
 */
const MultipleChoiceQuestionOptionSchema: z.ZodObject<{
	description: z.ZodOptional<z.ZodString>;
	id: z.ZodString;
	label: z.ZodString;
}> = z.object({
	id: z.string().describe('Stable option identifier persisted into the answer record.'),
	label: z.string().describe('Visible option label.'),
	description: z.string().optional().describe('Muted secondary line under the label.'),
});

/**
 * One question inside `MultipleChoiceQuestions`.
 */
const MultipleChoiceQuestionSchema: z.ZodObject<{
	description: z.ZodOptional<z.ZodString>;
	id: z.ZodString;
	options: z.ZodArray<typeof MultipleChoiceQuestionOptionSchema>;
	question: z.ZodString;
}> = z.object({
	id: z.string().describe('Stable question identifier — the key in the bound answer record.'),
	question: z.string().describe('The question text.'),
	description: z.string().optional().describe('Muted supporting text under the question.'),
	options: z.array(MultipleChoiceQuestionOptionSchema).describe('Predefined answer options.'),
});

/**
 * Agentic Jira v0.9 `MultipleChoiceQuestions` schema.
 *
 * A multi-question Q&A card: numbered option cards per question, an
 * optional "Other" free-text answer, an optional Skip, and Previous/Next
 * navigation across questions. Submit dispatches `onSubmit` after every
 * question is answered or skipped.
 *
 * **Wire contract for `value`** — the adapter writes a record keyed by
 * question id:
 *
 * ```json
 * {
 *   "q1": { "type": "PROVIDED_OPTION", "selectedOptionId": "opt-a" },
 *   "q2": { "type": "OTHER_OPTION", "customText": "something else" },
 *   "q3": { "type": "SKIP" }
 * }
 * ```
 */
export const MultipleChoiceQuestionsSchema: z.ZodObject<{
	allowOther: z.ZodOptional<z.ZodBoolean>;
	allowSkip: z.ZodOptional<z.ZodBoolean>;
	disabled: z.ZodOptional<z.ZodType>;
	onAnswer: z.ZodOptional<z.ZodType>;
	onSubmit: z.ZodOptional<z.ZodType>;
	questions: z.ZodArray<typeof MultipleChoiceQuestionSchema>;
	submitLabel: z.ZodOptional<z.ZodString>;
	value: z.ZodType;
}> = z.object({
	questions: z.array(MultipleChoiceQuestionSchema).describe('Ordered list of questions to ask.'),
	value: RecordBindingSchema.describe(
		'Write target for the answer record: `Record<questionId, ' +
			"{ type: 'PROVIDED_OPTION', selectedOptionId } | { type: 'OTHER_OPTION', customText } | { type: 'SKIP' }>`. " +
			'Author as a `{ path }` binding; written incrementally as the user answers each question.',
	),
	allowOther: z
		.boolean()
		.optional()
		.describe('Show an "Other" free-text option per question. Defaults to `true`.'),
	allowSkip: z
		.boolean()
		.optional()
		.describe('Show a "Skip" affordance per question. Defaults to `true`.'),
	disabled: BooleanDynamicValueSchema.optional(),
	submitLabel: z
		.string()
		.optional()
		.describe('Label of the final submit button. Defaults to `Submit`.'),
	onAnswer: ActionSchema.optional().describe(
		'Action dispatched after each per-question answer is written to the bound `value` path. ' +
			'Invoked with zero arguments (upstream binder contract) — read the binding to see the answers.',
	),
	onSubmit: ActionSchema.optional().describe(
		'Action dispatched when the user submits on the last question. The full answer record is ' +
			'already written to the bound `value` path when this fires.',
	),
});

/**
 * One selectable repository inside `RepositoryPicker`.
 */
const RepositoryOptionSchema: z.ZodObject<{
	avatarUrl: z.ZodOptional<z.ZodString>;
	confidenceScore: z.ZodOptional<z.ZodNumber>;
	explanation: z.ZodOptional<z.ZodString>;
	group: z.ZodOptional<z.ZodEnum<['suggested', 'available', 'matching']>>;
	id: z.ZodOptional<z.ZodString>;
	name: z.ZodString;
	provider: z.ZodOptional<z.ZodEnum<['github', 'bitbucket', 'gitlab']>>;
	source: z.ZodOptional<z.ZodString>;
	url: z.ZodString;
}> = z.object({
	name: z.string().describe('Display name, e.g. `org/repo`.'),
	url: z.string().describe('Repository URL — the stable identifier written to the data model.'),
	id: z.string().optional().describe('Optional provider-side repository id.'),
	group: z
		.enum(['suggested', 'available', 'matching'])
		.optional()
		.describe(
			'Grouping bucket. `suggested` entries (e.g. from Teamwork Graph) render first. ' +
				'Ungrouped entries fall into `available`.',
		),
	confidenceScore: z
		.number()
		.optional()
		.describe('Optional 0–1 suggestion confidence (rendered as supporting text for `suggested`).'),
	explanation: z.string().optional().describe('Why this repository was suggested.'),
	source: z
		.string()
		.optional()
		.describe(
			'Where the option came from, e.g. `default`, `suggested`, `search`, or a server ' +
				'suggestion source such as `RECENTLY_USED` or `LINKED_TO_SPACE`. Suggested entries ' +
				'without a `group` render first; `RECENTLY_USED` ones go under "Recents" and ' +
				'`LINKED_TO_SPACE` ones under "Space".',
		),
	avatarUrl: z
		.string()
		.optional()
		.describe('Repository avatar; the renderer falls back to the provider icon.'),
	provider: z
		.enum(['github', 'bitbucket', 'gitlab'])
		.optional()
		.describe('Source-control provider, used for the fallback icon.'),
});

const HelperLinkSchema: z.ZodObject<{ label: z.ZodString; url: z.ZodString }> = z.object({
	label: z.string().describe('Link text.'),
	url: z.string().describe('Link target, opened in a new tab.'),
});

/**
 * Agentic Jira v0.9 `RepositoryPicker` schema.
 *
 * Grouped repository selector (Suggested / Available / Matching) with
 * optional free-typed custom URL entry. When `onSubmit` is provided a
 * primary confirm button is rendered underneath.
 *
 * **Wire contract for `value`** — the adapter writes one selection, or an
 * array of them when `multiple` is true:
 *
 * ```json
 * { "url": "https://…", "name": "org/repo", "custom": false }
 * ```
 *
 * (`custom: true` when the user typed a URL not present in
 * `repositories`.)
 */
export const RepositoryPickerSchema: z.ZodObject<{
	allowCustomUrl: z.ZodOptional<z.ZodBoolean>;
	checks: z.ZodOptional<z.ZodType>;
	customUrlCheck: z.ZodOptional<z.ZodType>;
	disabled: z.ZodOptional<z.ZodType>;
	errorMessage: z.ZodOptional<z.ZodType>;
	hasDeniedSelection: z.ZodOptional<z.ZodType>;
	helperLink: z.ZodOptional<typeof HelperLinkSchema>;
	helperText: z.ZodOptional<z.ZodType>;
	label: z.ZodOptional<z.ZodType>;
	menuOpened: z.ZodOptional<z.ZodType>;
	multiple: z.ZodOptional<z.ZodBoolean>;
	onChange: z.ZodOptional<z.ZodType>;
	onSubmit: z.ZodOptional<z.ZodType>;
	placeholder: z.ZodOptional<z.ZodType>;
	repositories: z.ZodType;
	searchText: z.ZodOptional<z.ZodType>;
	submitLabel: z.ZodOptional<z.ZodString>;
	supportedHosts: z.ZodOptional<z.ZodArray<z.ZodString>>;
	value: z.ZodType;
}> = z.object({
	repositories: z
		.union([z.array(RepositoryOptionSchema), PathBindingSchema, FunctionCallSchema])
		.describe(
			'Selectable repositories, bucketed by `group` (or `source: suggested`): a literal array, a ' +
				'`{ path }` binding, or a `getData` call whose result is `{ items }`.',
		),
	searchText: z
		.union([z.string(), PathBindingSchema])
		.optional()
		.describe('`{ path }` binding the adapter writes the typed search text to.'),
	checks: ChecksSchema.optional().describe(
		'Checks on the selection (e.g. `required`, `getData` permission), run on select. A failing ' +
			'or pending check blocks a `validate: "form"` Button (and the built-in confirm button) ' +
			'and its message is shown under the field.',
	),
	customUrlCheck: z
		.union([PathBindingSchema, FunctionCallSchema])
		.optional()
		.describe(
			'Access check for a typed repository URL, normally a `getData` permission call whose ' +
				'`repoUrls` param is a `{ path }` binding. After a pause in typing a valid URL (or on ' +
				'blur) the adapter writes `[url]` to that path and adds the URL only when the result is ' +
				'`{ valid: true }`; otherwise the result message is shown under the field.',
		),
	value: z
		.union([PathBindingSchema, z.record(z.string(), z.unknown()), z.array(z.unknown())])
		.describe(
			'Write target for the selection: `{ url, name, custom, id?, provider?, avatarUrl? }`, or ' +
				'an array of them when `multiple` is true. Author as a `{ path }` binding; written on ' +
				'every selection change.',
		),
	multiple: z
		.boolean()
		.optional()
		.describe('Allow selecting several repositories. Defaults to `false`.'),
	label: StringBindingSchema.optional().describe('Visible label for the repository selector.'),
	helperText: StringBindingSchema.optional().describe(
		'Muted text under the picker, e.g. why the preselected repository was suggested.',
	),
	helperLink: HelperLinkSchema.optional().describe('A link shown after `helperText`.'),
	errorMessage: StringBindingSchema.optional().describe(
		'Error shown under the picker, bound to a server-written path such as ' +
			'`/errors/repository`. A non-empty value fails the field for a `validate: "form"` ' +
			'Button until the selection changes.',
	),
	menuOpened: PathBindingSchema.optional().describe(
		'`{ path }` set to `true` the first time the menu opens or the user types. Pass the same ' +
			'path as the `getData` `enabled` arg so the search runs only once the user opens the menu.',
	),
	hasDeniedSelection: PathBindingSchema.optional().describe(
		'`{ path }` the adapter keeps set to `true` while a selected repository is in a failing ' +
			"check's `deniedUrls` (or a typed URL was denied), else `false`. Bind e.g. a " +
			'"Save as defaults" CheckBox `hidden` to it.',
	),
	placeholder: StringBindingSchema.optional(),
	allowCustomUrl: z
		.boolean()
		.optional()
		.describe(
			'Allow free-typing a repository URL not present in `repositories`. Defaults to `true`.',
		),
	supportedHosts: z
		.array(z.string())
		.optional()
		.describe(
			'Hosts the agent can use, e.g. `["github.com"]` (provider names such as `github` also ' +
				'match). Repositories on other hosts are left out of the menu, and a typed or pasted URL ' +
				'on another host shows an error and is not added. Absent or empty: any host.',
		),
	disabled: BooleanDynamicValueSchema.optional(),
	submitLabel: z
		.string()
		.optional()
		.describe(
			'Label of the confirm button (rendered only when `onSubmit` is set). Defaults to `Confirm`.',
		),
	onChange: ActionSchema.optional().describe(
		'Action dispatched after the selection is written to the bound `value` path.',
	),
	onSubmit: ActionSchema.optional().describe(
		'Action dispatched when the user clicks the confirm button. Selection and context are ' +
			'already written to their bound paths when this fires.',
	),
});

/**
 * Agentic Jira v0.9 `RepositoryLabel` schema: a read-only repository row
 * (avatar, else the provider logo, then the name), e.g. on a completion card,
 * or, with `repositories`, the confirmed repositories as chips.
 */
export const RepositoryLabelSchema: z.ZodObject<{
	maxVisible: z.ZodOptional<z.ZodNumber>;
	repositories: z.ZodOptional<z.ZodType>;
	repository: z.ZodOptional<z.ZodType>;
}> = z.object({
	repository: RecordBindingSchema.optional().describe(
		'The repository: `{ url, name?, avatarUrl?, provider? }`, normally a `{ path }` binding ' +
			'to an entry such as `/completed/repositories/0`.',
	),
	repositories: z
		.union([z.array(z.record(z.string(), z.unknown())), PathBindingSchema])
		.optional()
		.describe(
			'Several repositories (`{ url, name?, avatarUrl?, provider? }` each), normally a `{ path }` ' +
				'binding such as `/completed/repositories`. One renders as a row; more render as chips, ' +
				'the first `maxVisible` with a "+ N more" toggle for the rest. Wins over `repository`.',
		),
	maxVisible: z
		.number()
		.int()
		.min(1)
		.optional()
		.describe('Chips shown before the "+ N more" toggle. Defaults to 4.'),
});

/**
 * One option inside `ChoicePicker`.
 */
const ChoicePickerOptionSchema: z.ZodObject<{
	description: z.ZodOptional<z.ZodString>;
	label: z.ZodString;
	value: z.ZodString;
}> = z.object({
	value: z.string().describe('Stable value written to the data model.'),
	label: z.string().describe('Visible option label.'),
	description: z.string().optional().describe('Muted secondary line under the label.'),
});

/**
 * Agentic Jira v0.9 `ChoicePicker` schema (Base Catalog v1 props).
 *
 * Pick one (`variant: mutuallyExclusive`, the default) or several
 * (`multipleSelection`) options. `displayStyle` adds Rovo's `dropdown`
 * (the default) and `radio` to the upstream `checkbox` / `chips`.
 *
 * **Wire contract for `value`** — always a `string[]` of option values;
 * `mutuallyExclusive` writes at most one.
 *
 * Distinct from the ADS `MultipleChoice` component, which is left as is.
 */
export const ChoicePickerSchema: z.ZodObject<{
	checks: z.ZodOptional<z.ZodType>;
	displayStyle: z.ZodOptional<z.ZodEnum<['dropdown', 'radio', 'checkbox', 'chips']>>;
	errorMessage: z.ZodOptional<z.ZodType>;
	label: z.ZodOptional<z.ZodType>;
	options: z.ZodType;
	value: z.ZodType;
	variant: z.ZodOptional<z.ZodEnum<['mutuallyExclusive', 'multipleSelection']>>;
}> = z.object({
	options: z
		.union([z.array(ChoicePickerOptionSchema), PathBindingSchema, FunctionCallSchema])
		.describe(
			'Options: a literal array, a `{ path }` binding, or a `getData` call whose result is ' +
				'`{ items }`.',
		),
	value: z
		.union([z.array(z.string()), PathBindingSchema])
		.describe('Selected option values (`string[]`). Author as a `{ path }` binding.'),
	label: StringBindingSchema.optional().describe('Visible label for the group of options.'),
	variant: z
		.enum(['mutuallyExclusive', 'multipleSelection'])
		.optional()
		.describe('Single or multiple selection. Defaults to `mutuallyExclusive`.'),
	displayStyle: z
		.enum(['dropdown', 'radio', 'checkbox', 'chips'])
		.optional()
		.describe(
			'Control used: `dropdown` (select, the default), `radio`, `checkbox` list, or `chips` ' +
				'(rendered as the radio or checkbox list).',
		),
	checks: ChecksSchema.optional(),
	errorMessage: StringBindingSchema.optional().describe(
		'Error shown under the field, e.g. bound to a server-written `/errors/<field>` path. A ' +
			'non-empty value fails the field for a `validate: "form"` Button until the value changes.',
	),
});

/**
 * One pending tool call inside `ToolApproval`.
 */
const PendingToolSchema: z.ZodObject<{
	description: z.ZodOptional<z.ZodString>;
	id: z.ZodString;
	name: z.ZodString;
}> = z.object({
	id: z.string().describe('Stable tool-call identifier.'),
	name: z.string().describe('Tool name shown to the user.'),
	description: z.string().optional().describe('Muted description of what the tool will do.'),
});

/**
 * Agentic Jira v0.9 `ToolApproval` schema.
 *
 * One approval request per tool, presented one view at a time (same
 * carousel structure as `MultipleChoiceQuestions`): a counter + prev/next
 * navigation across tools, and per tool two pressable option cards —
 * Allow / Reject. Pressing either records the decision AND auto-advances
 * to the next tool; there is no Next/Confirm button. Revisiting a tool
 * via the navigation shows (and can change) its recorded decision.
 *
 * **Wire contract for `value`** — the adapter writes a record keyed by
 * tool id:
 *
 * ```json
 * { "tool-1": "ALLOW", "tool-2": "REJECT" }
 * ```
 *
 * `onDecide` fires after each decision write; `onSubmit` fires when the
 * last undecided tool receives its decision (the full record is already
 * written when it fires).
 */
export const ToolApprovalSchema: z.ZodObject<{
	allowLabel: z.ZodOptional<z.ZodString>;
	disabled: z.ZodOptional<z.ZodType>;
	onDecide: z.ZodOptional<z.ZodType>;
	onSubmit: z.ZodOptional<z.ZodType>;
	rejectLabel: z.ZodOptional<z.ZodString>;
	title: z.ZodOptional<z.ZodType>;
	tools: z.ZodArray<typeof PendingToolSchema>;
	value: z.ZodType;
}> = z.object({
	tools: z.array(PendingToolSchema).describe('Pending tool calls awaiting user approval.'),
	value: RecordBindingSchema.describe(
		"Write target for the decision record: `Record<toolId, 'ALLOW' | 'REJECT'>`. Author as a " +
			'`{ path }` binding; written incrementally as the user decides each tool.',
	),
	title: StringBindingSchema.optional().describe(
		'Heading above the current tool. Defaults to `Agent wants to use this tool`.',
	),
	allowLabel: z.string().optional().describe('Allow option label. Defaults to `Allow`.'),
	rejectLabel: z.string().optional().describe('Reject option label. Defaults to `Reject`.'),
	disabled: BooleanDynamicValueSchema.optional(),
	onDecide: ActionSchema.optional().describe(
		'Action dispatched after each per-tool decision is written to the bound `value` path.',
	),
	onSubmit: ActionSchema.optional().describe(
		'Action dispatched when every tool has a decision (fires on the press that completes the ' +
			'record). Read the bound `value` path for the decisions.',
	),
});
