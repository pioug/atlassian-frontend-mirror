/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- Catalog schema file: one named `XxxSchema` export per component is the entire point. Splitting into 13 single-export files would lose the helper consts (e.g. `ActionSchema`, `StringBindingSchema`) that are shared across schemas and intentionally co-located. */

/**
 * Zod schemas for the v0.9 ADS catalog.
 *
 * Critical: in v0.9 the engine does NOT validate against built-in component
 * schemas. The schema you put here IS the schema. So if you include extension
 * props like `disabled`/`loading`/`helpText`, they survive end-to-end. (This
 * is the v0.9 architectural fix to the v0.8 strip bug.)
 *
 * We deliberately do NOT call `.strict()` here — unknown fields pass through
 * via Zod's default `"strip"` only after parsing through this schema, but
 * the engine never re-strips them at the wire layer the way v0.8 did.
 *
 * ## Spec vs. extension prop convention
 *
 * Each schema docstring below uses two consistent labels:
 *  - **Spec-faithful props** — match the v0.9 basic catalog
 *    (`@a2ui/web_core/v0_9/basic_catalog`) by name, type, and semantics.
 *  - **ADS extension props** — added by us to expose ADS capabilities the
 *    spec doesn't model (e.g. `disabled`, `loading`, `helpText`). They are
 *    driven by the DSP-250xx ticket attached to each component and survive
 *    end-to-end thanks to v0.9's pass-through wire schema.
 *
 * Where DSP tickets use v0.8 prop names (e.g. `usageHint`, `appearance`,
 * `multiline`, `checked`, `emphasis`), we silently translate them to the
 * v0.9 spec name (`variant`, `value`, …) — the spec is the source of truth
 * for prop naming when it speaks.
 */

import { ListApi } from '@a2ui/web_core/v0_9/basic_catalog';
import { z } from 'zod';

import { coreIconNames } from '@atlaskit/icon/core-icon-names';

/** A `{ call, args }` function call evaluated by the renderer (e.g. `required`, `regex`, `getData`). */
export const FunctionCallSchema: z.ZodType = z
	.object({
		call: z.string(),
		args: z.record(z.string(), z.unknown()).optional(),
		returnType: z.string().optional(),
	})
	.describe('A function call evaluated by the renderer, e.g. `required`, `regex` or `getData`.');

/**
 * Base Catalog `CheckRule`. `condition` is a boolean, a `{ path }` binding or
 * a function call; a `getData` validation source may return
 * `{ valid, code?, message? }`, whose `message` wins over the static one.
 */
export const CheckRuleSchema: z.ZodType = z
	.object({
		condition: z.union([z.boolean(), z.object({ path: z.string() }), FunctionCallSchema]),
		message: z.string().describe('Message shown when the check fails.'),
	})
	.describe('A check rule: a condition plus the message shown when it fails.');

export const ChecksSchema: z.ZodType = z
	.array(CheckRuleSchema)
	.describe(
		'Client-side checks on the current value, re-run whenever the value changes. Failing ' +
			'checks show their message under the field once it is touched or after a ' +
			'`validate: "form"` Button is pressed. The server re-validates on submit.',
	);

/**
 * v0.9 action shape, mirroring the canonical basic_catalog `action` union.
 *
 * Ideally we'd reuse upstream `ActionSchema` from `@a2ui/web_core/v0_9` so the
 * v0.9 binder's type-level resolver (`ResolveA2uiProp`) flips `action` to a
 * callable `() => void` in `props`. But adding `@a2ui/web_core` as a direct
 * dep collides with AFM's `root:*` dep-management contract, so we mirror the
 * shape locally and the adapter casts to `() => void` at call time.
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
 * v0.9 ADS Button `variant` enum. Mirrors `@atlaskit/button/new`'s
 * `ButtonAppearance` 1:1 so the adapter can pass `variant` straight through
 * as the AK `appearance` prop with no translation layer.
 *
 * The spec's basic-catalog `variant` is `default | primary | borderless`;
 * we deliberately diverge to expose the full ADS appearance surface
 * (`borderless` is not in ADS Button; `discovery`/`danger`/`warning`/`subtle`
 * are). See DSP-25066.
 */
const ButtonVariantSchema: z.ZodEnum<
	['default', 'danger', 'primary', 'subtle', 'warning', 'discovery']
> = z
	.enum(['default', 'danger', 'primary', 'subtle', 'warning', 'discovery'])
	.describe('ADS Button appearance — mirrors `@atlaskit/button/new` `ButtonAppearance`.');

/**
 * v0.9 ADS `Button` schema (DSP-25066).
 *
 * **Spec-faithful props** (from v0.9 basic_catalog): `child` (required,
 * ComponentId — the label is rendered by resolving this to a child component,
 * typically a `Text`), `action` (required), `variant` (optional).
 *
 * **Spec-deviation**: the spec's `variant` enum is `default | primary |
 * borderless`. We replace it with `@atlaskit/button/new`'s full
 * `ButtonAppearance` enum so authors can use any ADS appearance.
 *
 * **Ticket-driven additions** (spec silent): `disabled`, `loading` — mapped
 * to AK Button's `isDisabled` / `isLoading` in the adapter.
 *
 * In v0.9 the catalog author owns the schema (no engine-level shadow
 * `ButtonSchema` strips fields, unlike v0.8), so extension props survive
 * end-to-end.
 */
export const ButtonSchema: z.ZodObject<{
	action: z.ZodType;
	checks: z.ZodOptional<z.ZodType>;
	child: z.ZodString;
	disabled: z.ZodOptional<z.ZodBoolean>;
	loading: z.ZodOptional<z.ZodBoolean>;
	validate: z.ZodOptional<z.ZodEnum<['form']>>;
	variant: z.ZodOptional<
		z.ZodEnum<['default', 'danger', 'primary', 'subtle', 'warning', 'discovery']>
	>;
}> = z.object({
	child: z
		.string()
		.describe('ID of the child component rendered as the button label (typically a `Text`).'),
	action: ActionSchema,
	variant: ButtonVariantSchema.optional(),
	disabled: z.boolean().optional(),
	loading: z.boolean().optional(),
	validate: z
		.enum(['form'])
		.optional()
		.describe(
			'Set to `"form"` on the submit Button of a form. The Button stays enabled; on press it ' +
				"shows every field's errors and, if any field fails (checks or a server " +
				'`errorMessage`), reveals and focuses the first failing field instead of dispatching ' +
				'`action`. While a check is still running the Button shows loading and ignores the ' +
				"press. Inside a `Form` it covers that form's fields; outside one, every field on the " +
				'surface. Prefer this over `checks` for submit buttons.',
		),
	checks: ChecksSchema.optional().describe(
		'Spec `checks`: the Button is disabled while any check fails or is still running ' +
			'(e.g. a `getData` validation source). Prefer `validate: "form"` for submit buttons, ' +
			'which keeps the Button enabled.',
	),
});

// Foreground tokens supported by ADS Text. Numeric A2UI `weight` belongs to layout.
const textFontWeights = ['regular', 'medium', 'semibold', 'bold'] as const;
const textColors = [
	'color.text',
	'color.text.accent.lime',
	'color.text.accent.lime.bolder',
	'color.text.accent.red',
	'color.text.accent.red.bolder',
	'color.text.accent.orange',
	'color.text.accent.orange.bolder',
	'color.text.accent.yellow',
	'color.text.accent.yellow.bolder',
	'color.text.accent.green',
	'color.text.accent.green.bolder',
	'color.text.accent.teal',
	'color.text.accent.teal.bolder',
	'color.text.accent.blue',
	'color.text.accent.blue.bolder',
	'color.text.accent.purple',
	'color.text.accent.purple.bolder',
	'color.text.accent.magenta',
	'color.text.accent.magenta.bolder',
	'color.text.accent.gray',
	'color.text.accent.gray.bolder',
	'color.text.disabled',
	'color.text.inverse',
	'color.text.selected',
	'color.text.brand',
	'color.text.danger',
	'color.text.warning',
	'color.text.warning.inverse',
	'color.text.success',
	'color.text.discovery',
	'color.text.information',
	'color.text.subtlest',
	'color.text.subtle',
	'color.link',
	'color.link.pressed',
	'color.link.visited',
	'color.link.visited.pressed',
] as const;

/**
 * v0.9 ADS `Text` schema (DSP-25080).
 *
 * **Spec-faithful props** (from v0.9 basic_catalog): `text` (required, literal
 * string or `{ path }` data-model binding), `variant` (optional, `h1`–`h5` |
 * `body` | `caption`, default `body`).
 *
 * The v0.8 standard catalog called this prop `usageHint`; v0.9 renamed it to
 * `variant` with the same value set. We follow the v0.9 spec name.
 *
 * Adapter mapping (DSP-25080):
 *  - `h1`–`h5`  → `<Heading size="…">` rendering the matching `<hN>` tag
 *  - `body`     → `<Text>`
 *  - `caption`  → `<Text size="small">`
 *  - omitted    → defaults to `body`
 */
export const TextSchema: z.ZodObject<{
	color: z.ZodOptional<z.ZodEnum<[...typeof textColors]>>;
	fontWeight: z.ZodOptional<z.ZodEnum<[...typeof textFontWeights]>>;
	expandable: z.ZodOptional<z.ZodBoolean>;
	maxLines: z.ZodOptional<z.ZodNumber>;
	text: z.ZodType;
	variant: z.ZodOptional<z.ZodEnum<['h1', 'h2', 'h3', 'h4', 'h5', 'body', 'caption']>>;
}> = z.object({
	color: z.enum(textColors).optional().describe('ADS foreground color for body or caption text.'),
	fontWeight: z
		.enum(textFontWeights)
		.optional()
		.describe('ADS font weight for body or caption text.'),
	// Requires a union so a `{ path }` binding resolves to the data-model value instead of rendering "[object Object]"
	text: z
		.union([z.string(), z.object({ path: z.string() })])
		.describe('Text content: a literal string OR a `{ path }` data-model binding.'),
	variant: z
		.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'body', 'caption'])
		.optional()
		.describe(
			'Style hint that selects between Heading and Text rendering. Defaults to `body` when omitted.',
		),
	maxLines: z
		.number()
		.int()
		.min(1)
		.optional()
		.describe(
			'`body`/`caption` only: clamp the text to this many lines with a "Show more" / "Show less" toggle when it overflows.',
		),
	expandable: z
		.boolean()
		.optional()
		.describe(
			'With `maxLines`: `true` keeps line breaks, fades the clamped text and shows a "Show more" / "Show less" pill, as on the Jira repository confirmation card; `false` clamps without a toggle.',
		),
});

export const ListSchema: typeof ListApi.schema = ListApi.schema;

/** Non-interactive ADS status label. Appearance describes meaning, not the label text. */
export const LozengeSchema: z.ZodObject<{
	appearance: z.ZodOptional<
		z.ZodEnum<['neutral', 'information', 'success', 'warning', 'danger', 'discovery']>
	>;
	text: z.ZodString;
}> = z.object({
	text: z.string().min(1).max(100).describe('A short status label, ideally one or two words.'),
	appearance: z
		.enum(['neutral', 'information', 'success', 'warning', 'danger', 'discovery'])
		.optional()
		.describe('ADS semantic appearance. Defaults to neutral; information is blue.'),
});

/** Non-interactive container with a bounded subset of ADS background, padding and radius tokens. */
export const BoxSchema: z.ZodObject<{
	backgroundColor: z.ZodOptional<
		z.ZodEnum<['elevation.surface', 'color.background.neutral', 'color.background.information']>
	>;
	borderRadius: z.ZodOptional<z.ZodEnum<['radius.small', 'radius.medium']>>;
	children: z.ZodArray<z.ZodString>;
	padding: z.ZodOptional<
		z.ZodEnum<['space.0', 'space.050', 'space.100', 'space.150', 'space.200']>
	>;
	paddingInlineStart: z.ZodOptional<
		z.ZodEnum<
			['space.0', 'space.050', 'space.100', 'space.150', 'space.200', 'space.300', 'space.400']
		>
	>;
}> = z.object({
	children: z.array(z.string()).describe('Child component IDs to render inside the container.'),
	backgroundColor: z
		.enum(['elevation.surface', 'color.background.neutral', 'color.background.information'])
		.optional()
		.describe('ADS background token. Omit for a transparent container.'),
	padding: z
		.enum(['space.0', 'space.050', 'space.100', 'space.150', 'space.200'])
		.optional()
		.describe('ADS token for equal padding on all sides. Omit for no padding.'),
	paddingInlineStart: z
		.enum(['space.0', 'space.050', 'space.100', 'space.150', 'space.200', 'space.300', 'space.400'])
		.optional()
		.describe('Overrides padding on the inline-start edge only.'),
	borderRadius: z
		.enum(['radius.small', 'radius.medium'])
		.optional()
		.describe('ADS corner radius token. Omit for square corners.'),
});

/**
 * v0.9 ADS `Icon` schema (JIAA-926).
 *
 * **Spec-shaped** (`name`, from v0.9 basic_catalog `IconApi`), but `name` is
 * an `@atlaskit/icon/core` name (kebab-case, e.g. `work-item`) instead of a
 * Material icon name. The names come from `@atlaskit/icon/core-icon-names`,
 * which leaves out deprecated icons.
 *
 * **ADS extension props**: `label`, `size`, `testId`, mapped 1:1 to the ADS
 * icon props. `color` is not offered yet and icons use the ADS default colour.
 * `spacing` is deprecated in ADS and not offered: put the icon in a layout
 * component for padding.
 */
export const IconSchema: z.ZodObject<{
	label: z.ZodOptional<z.ZodString>;
	name: z.ZodEnum<[...typeof coreIconNames]>;
	size: z.ZodOptional<z.ZodEnum<['small', 'medium']>>;
	testId: z.ZodOptional<z.ZodString>;
}> = z.object({
	name: z
		.enum([...coreIconNames])
		.describe('`@atlaskit/icon/core` icon name, e.g. `add`, `field`, `project` or `work-item`.'),
	label: z
		.string()
		.optional()
		.describe(
			'Accessible name for the icon. Omit or leave empty when visible text beside the icon already says what it is.',
		),
	size: z
		.enum(['small', 'medium'])
		.optional()
		.describe('`medium` (default) is 16px. `small` is 12px.'),
	testId: z.string().optional().describe('Sets `data-testid` on the icon, for automated tests.'),
});

/**
 * v0.9 ADS `Row` schema (DSP-25084).
 *
 * **Spec-faithful props** (from v0.9 basic_catalog `RowApi`): `children`
 * (required, array of component IDs), `justify` (default `start`, 7-value
 * enum), `align` (default `stretch`, 4-value enum).
 *
 * **Spec deviation:** the spec's `children` is `ChildListSchema` (array
 * OR a template object that iterates over a data-bound list). We only
 * accept the plain array form — template/data-binding support is not
 * currently exercised by any DSP ticket and adding it requires wiring the
 * engine's iteration semantics through the adapter.
 *
 * **ADS extension props** (DSP-25084): `gap`, `wrap`. The ticket requires
 * `gap` (ADS space token) and `wrap → shouldWrap`; neither exists in the
 * basic catalog Row schema, so we add them as extensions.
 *
 * Renders as `@atlaskit/primitives` `Inline`.
 */
export const RowSchema: z.ZodObject<{
	align: z.ZodOptional<z.ZodEnum<['start', 'center', 'end', 'stretch']>>;
	children: z.ZodArray<z.ZodString>;
	gap: z.ZodOptional<z.ZodNumber>;
	justify: z.ZodOptional<
		z.ZodEnum<['start', 'center', 'end', 'spaceBetween', 'spaceAround', 'spaceEvenly', 'stretch']>
	>;
	wrap: z.ZodOptional<z.ZodBoolean>;
}> = z.object({
	children: z.array(z.string()).describe('Child component IDs to render in a horizontal stack.'),
	gap: z
		.number()
		.int()
		.nonnegative()
		.optional()
		.describe('Spacing between children in px (mapped to nearest ADS space token).'),
	justify: z
		.enum(['start', 'center', 'end', 'spaceBetween', 'spaceAround', 'spaceEvenly', 'stretch'])
		.optional()
		.describe(
			'Main-axis (horizontal) arrangement of children. Defaults to `start`. `spaceBetween` pushes items to the edges.',
		),
	align: z
		.enum(['start', 'center', 'end', 'stretch'])
		.optional()
		.describe(
			'Cross-axis (vertical) alignment of children. Defaults to `stretch` (CSS `align-items`).',
		),
	wrap: z
		.boolean()
		.optional()
		.describe('If true, children wrap onto multiple lines when they overflow. Defaults to false.'),
});

/**
 * v0.9 ADS `Column` schema (DSP-25084).
 *
 * **Spec-faithful props** (from v0.9 basic_catalog `ColumnApi`): `children`
 * (required, array of component IDs), `justify` (default `start`, 7-value
 * enum), `align` (default `stretch`, 4-value enum).
 *
 * **Spec deviation:** same as Row — `children` is `array(string)` only,
 * not the spec's `ChildListSchema` template-or-array union.
 *
 * **ADS extension props** (DSP-25084): `gap`, `wrap`. The ticket requires
 * `gap` (ADS space token) and `wrap → shouldWrap`; neither exists in the
 * basic catalog Column schema, so we add them as extensions.
 *
 * Renders as `@atlaskit/primitives` `Stack`.
 */
export const ColumnSchema: z.ZodObject<{
	align: z.ZodOptional<z.ZodEnum<['start', 'center', 'end', 'stretch']>>;
	children: z.ZodArray<z.ZodString>;
	gap: z.ZodOptional<z.ZodNumber>;
	justify: z.ZodOptional<
		z.ZodEnum<['start', 'center', 'end', 'spaceBetween', 'spaceAround', 'spaceEvenly', 'stretch']>
	>;
	wrap: z.ZodOptional<z.ZodBoolean>;
}> = z.object({
	children: z.array(z.string()).describe('Child component IDs to render in a vertical stack.'),
	gap: z
		.number()
		.int()
		.nonnegative()
		.optional()
		.describe('Spacing between children in px (mapped to nearest ADS space token).'),
	justify: z
		.enum(['start', 'center', 'end', 'spaceBetween', 'spaceAround', 'spaceEvenly', 'stretch'])
		.optional()
		.describe(
			'Main-axis (vertical) arrangement of children. Defaults to `start`. Use `spaceBetween` for header/footer layouts.',
		),
	align: z
		.enum(['start', 'center', 'end', 'stretch'])
		.optional()
		.describe(
			'Cross-axis (horizontal) alignment of children. Defaults to `stretch` (CSS `align-items`).',
		),
	wrap: z
		.boolean()
		.optional()
		.describe(
			'If true, children wrap onto multiple columns when they overflow vertically. Defaults to false. Rarely useful for Column.',
		),
});

/**
 * Wire-level shape for a `DynamicValue` that resolves to a boolean.
 *
 * v0.9 binding: bindable fields accept either a literal value (`true`/`false`)
 * or a `{ path }` reference into the surface's `DataModel`. The engine's
 * generic binder (`createComponentImplementation`) resolves either form to a
 * concrete `boolean` before calling the adapter, so `props.value` is always
 * the resolved literal.
 *
 * We mirror the shape locally rather than importing
 * `DynamicValueSchema` from `@a2ui/web_core/v0_9` so the catalog package
 * stays runtime-decoupled from web_core (parity with `ActionSchema` above).
 */
const BooleanDynamicValueSchema: z.ZodType = z
	.union([z.boolean(), z.object({ path: z.string() })])
	.describe('A literal boolean OR a `{ path }` JSON-pointer binding into the surface data model.');

/**
 * v0.9 ADS `Card` family (DSP-25083) — faithful mapping of the `Card` root and
 * granular subpath components from `@atlassian/card`.
 *
 * The container (`Card`) maps to the ADS Card root; its slots are exposed as
 * separate sibling components (`CardMedia`, `CardContent`, `CardLeading`,
 * `CardPrimaryContent`, `CardHeader`, `CardTitle`, `CardDescription`,
 * `CardBody`, `CardFooter`) that the agent composes as children. Each component
 * maps to its corresponding `@atlassian/card/<component>` entry point.
 *
 * Faithful structure:
 *   Card
 *     ├─ CardMedia?            (direct child of Card)
 *     └─ CardContent
 *          ├─ CardLeading?
 *          └─ CardPrimaryContent
 *               ├─ CardHeader? (CardTitle, CardDescription?)
 *               ├─ CardBody?
 *               └─ CardFooter?
 */
export const CardSchema: z.ZodObject<{
	appearance: z.ZodOptional<z.ZodEnum<['flat', 'raised']>>;
	children: z.ZodArray<z.ZodString>;
	collapsible: z.ZodOptional<z.ZodBoolean>;
	defaultExpanded: z.ZodOptional<z.ZodBoolean>;
	headerIcon: z.ZodOptional<z.ZodEnum<['code', 'none']>>;
	isDisabled: z.ZodOptional<z.ZodType>;
	isSelected: z.ZodOptional<z.ZodType>;
	keepEnabledInHistory: z.ZodOptional<z.ZodBoolean>;
	onClick: z.ZodOptional<z.ZodType>;
	spacing: z.ZodOptional<z.ZodEnum<['comfy', 'compact']>>;
}> = z.object({
	children: z
		.array(z.string())
		.describe(
			'IDs of the Card slot children (typically a `CardMedia` and/or a `CardContent`). Compose the ADS Card structure with the Card* family components.',
		),
	appearance: z
		.enum(['flat', 'raised'])
		.optional()
		.describe('ADS Card appearance. Defaults to `flat` in `@atlassian/card`.'),
	spacing: z
		.enum(['comfy', 'compact'])
		.optional()
		.describe('ADS Card density. Defaults to the comfy Card variant.'),
	keepEnabledInHistory: z
		.boolean()
		.optional()
		.describe('Keeps a Card readable in chat history. Explicitly disabled Cards stay disabled.'),
	isSelected: BooleanDynamicValueSchema.optional().describe(
		'If true, renders the Card selected state. For clickable Cards this maps to `aria-pressed`; for static Cards it maps to ADS selected styling.',
	),
	isDisabled: BooleanDynamicValueSchema.optional().describe(
		'If true, renders the Card disabled state and suppresses `onClick` dispatch.',
	),
	onClick: ActionSchema.optional().describe('Optional action dispatched when the Card is clicked.'),
	collapsible: z
		.boolean()
		.optional()
		.describe(
			'If true, the `CardHeader` gets a chevron toggle that shows or hides the `CardBody` and `CardFooter`.',
		),
	defaultExpanded: z
		.boolean()
		.optional()
		.describe('Initial state of a `collapsible` Card. Defaults to `true`.'),
	headerIcon: z
		.enum(['code', 'none'])
		.optional()
		.describe(
			'Platform only. Icon tile shown before the `CardHeader` content of a `collapsible` Card. Defaults to `code`. ' +
				'On a Card that is not `collapsible`, `code` adds the tile and the header divider and keeps the Card undimmed ' +
				'when its surface is disabled (a summary such as "Repository selected").',
		),
});

/**
 * `CardMedia` — maps to `CardMedia` from `@atlassian/card/card-media` (a direct
 * child of `Card`, above or below the content). Holds a single media child
 * (image, illustration, etc).
 */
export const CardMediaSchema: z.ZodObject<{
	child: z.ZodString;
	position: z.ZodOptional<z.ZodEnum<['top', 'bottom']>>;
}> = z.object({
	child: z.string().describe('ID of the media child to render inside the Card media slot.'),
	position: z
		.enum(['top', 'bottom'])
		.optional()
		.describe('Media placement relative to the Card content. Defaults to `top`.'),
});

/**
 * `CardContent` — maps to `CardContent` from `@atlassian/card/card-content`, the
 * horizontal container that holds an optional `CardLeading` plus the
 * `CardPrimaryContent`.
 */
export const CardContentSchema: z.ZodObject<{
	children: z.ZodArray<z.ZodString>;
}> = z.object({
	children: z
		.array(z.string())
		.describe(
			'IDs of the content children (an optional `CardLeading` and a `CardPrimaryContent`).',
		),
});

/**
 * `CardLeading` — maps to `CardLeading` from `@atlassian/card/card-leading`, the
 * leading visual (e.g. an avatar or icon tile) shown beside the primary
 * content.
 */
export const CardLeadingSchema: z.ZodObject<{
	child: z.ZodString;
}> = z.object({
	child: z.string().describe('ID of the leading visual child (e.g. an avatar/icon).'),
});

/**
 * `CardPrimaryContent` — maps to `CardPrimaryContent` from
 * `@atlassian/card/card-primary-content`, the vertical stack that holds
 * `CardHeader`, `CardBody`, and `CardFooter`.
 */
export const CardPrimaryContentSchema: z.ZodObject<{
	children: z.ZodArray<z.ZodString>;
}> = z.object({
	children: z
		.array(z.string())
		.describe('IDs of the primary content children (`CardHeader`, `CardBody`, `CardFooter`).'),
});

/**
 * `CardHeader` — maps to `CardHeader` from `@atlassian/card/card-header`. Holds
 * the `CardTitle`/`CardDescription` children and an optional `leading` visual
 * (e.g. an avatar) shown beside them.
 */
export const CardHeaderSchema: z.ZodObject<{
	children: z.ZodArray<z.ZodString>;
	leading: z.ZodOptional<z.ZodString>;
}> = z.object({
	children: z
		.array(z.string())
		.describe(
			'IDs of the header children (typically a `CardTitle` and optional `CardDescription`).',
		),
	leading: z
		.string()
		.optional()
		.describe('Optional ID of a leading visual (e.g. an avatar) rendered inside the header.'),
});

/**
 * `CardTitle` — maps to `CardTitle` from `@atlassian/card/card-title`. Renders
 * title text via ADS Heading/Text. Agents pass the title as a `text` string
 * (per catalog convention) rather than React children.
 */
export const CardTitleSchema: z.ZodObject<{
	as: z.ZodOptional<z.ZodEnum<['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span']>>;
	text: z.ZodString;
}> = z.object({
	text: z.string().describe('The Card title text.'),
	as: z
		.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span'])
		.optional()
		.describe(
			'Semantic element for the title. Omit to let ADS infer the heading level; use `span` for non-heading title text.',
		),
});

/**
 * `CardDescription` — maps to `CardDescription` from
 * `@atlassian/card/card-description`. Renders subtle description text. Agents
 * pass it as a `text` string.
 */
export const CardDescriptionSchema: z.ZodObject<{
	text: z.ZodString;
}> = z.object({
	text: z.string().describe('The Card description text.'),
});

/**
 * `CardBody` — maps to `CardBody` from `@atlassian/card/card-body`. Holds the
 * main body child of the Card.
 */
export const CardBodySchema: z.ZodObject<{
	child: z.ZodString;
}> = z.object({
	child: z.string().describe('ID of the Card body child.'),
});

/**
 * `CardFooter` — maps to `CardFooter` from `@atlassian/card/card-footer`. Holds
 * the footer child of the Card.
 */
export const CardFooterSchema: z.ZodObject<{
	child: z.ZodString;
}> = z.object({
	child: z.string().describe('ID of the Card footer child.'),
});

/**
 * v0.9 `CheckBox` schema.
 *
 * Two-way binding pattern:
 *  - Agent sends `value: { path: '/form/agreed' }`.
 *  - Engine resolves it; adapter receives the literal boolean as `props.value`.
 *  - On user toggle, adapter writes back via `context.dataContext.set(path, next)`,
 *    which propagates via the `DataModel` and re-renders.
 *  - Optional `onChange` is dispatched as a normal client action AFTER the data
 *    write so the agent can react if it wants to.
 *
 * `props.value` is always the resolved boolean — see `BooleanDynamicValueSchema`
 * for why.
 */
/**
 * v0.9 ADS `CheckBox` schema (DSP-25086).
 *
 * **Spec-faithful props** (from v0.9 basic_catalog `CheckBoxApi`): `label`
 * (DynamicString), `value` (DynamicBoolean).
 *
 * **Spec deviations:**
 *  - We make `label` **optional** to match `@atlaskit/checkbox`'s API
 *    (where `label?: React.ReactChild`). Note: a checkbox without `label`
 *    or `aria-label` is a WCAG violation — agents are expected to provide
 *    one or the other. Tracked separately.
 *  - We widen `value` to a union of `boolean | string[] | { path }` so the
 *    same schema supports two render modes (see below). The spec only
 *    allows `DynamicBoolean`.
 *
 * **ADS extension props** (DSP-25086): `disabled`, `indeterminate`,
 * `invalid`, `helpText`, `options` (group mode), `onChange`. None exist
 * in the basic catalog; the ticket calls out `checked` (we use spec name
 * `value`), `indeterminate`, `disabled`, `helpText`, `group`, `onChange`.
 *
 * Two render modes:
 *  - `group` omitted → single AK `Checkbox` with `value: boolean`.
 *  - `group` provided → a checkbox **group**: one AK `Checkbox` per
 *    option. `value` is then expected to be `string[]` (a list of picked
 *    option `value`s). Group mode is our answer to the ticket's "renders
 *    multiple checkboxes as a group" requirement without forcing the
 *    agent to emit N separate CheckBox nodes. (The upstream spec would
 *    handle this via `ChoicePicker` with `displayStyle: 'checkbox'`, but
 *    that lives behind a different component name.)
 */
export const CheckBoxSchema: z.ZodObject<{
	checks: z.ZodOptional<z.ZodType>;
	disabled: z.ZodOptional<z.ZodType>;
	group: z.ZodOptional<z.ZodArray<z.ZodObject<{ label: z.ZodType; value: z.ZodString }>>>;
	helpText: z.ZodOptional<z.ZodType>;
	hidden: z.ZodOptional<z.ZodType>;
	indeterminate: z.ZodOptional<z.ZodType>;
	invalid: z.ZodOptional<z.ZodType>;
	label: z.ZodOptional<z.ZodType>;
	onChange: z.ZodOptional<z.ZodType>;
	value: z.ZodType;
}> = z.object({
	value: z
		.union([z.boolean(), z.array(z.string()), z.object({ path: z.string() })])
		.describe(
			'Current state. In single mode this is a `boolean` (or `{ path }` two-way binding). In group mode (`group` provided) this is a `string[]` of picked values.',
		),
	label: z
		.union([z.string(), z.object({ path: z.string() })])
		.optional()
		.describe('Visible label next to the checkbox (single mode) or above the group.'),
	disabled: BooleanDynamicValueSchema.optional(),
	hidden: BooleanDynamicValueSchema.optional().describe(
		'When `true` the checkbox is not rendered (its value is kept), e.g. bound to a ' +
			"RepositoryPicker's `hasDeniedSelection` path.",
	),
	indeterminate: BooleanDynamicValueSchema.optional().describe(
		'Shows the indeterminate (mixed) state. Single mode only.',
	),
	invalid: BooleanDynamicValueSchema.optional(),
	helpText: z
		.union([z.string(), z.object({ path: z.string() })])
		.optional()
		.describe('Muted helper text rendered below the checkbox / group. Spec: DSP-25086.'),
	checks: ChecksSchema.optional().describe(
		'Client-side checks, e.g. `{ condition: { call: "required", args: { value: { path } } }, message }`. Run on toggle and on a `validate: "form"` press.',
	),
	group: z
		.array(
			z.object({
				label: z.union([z.string(), z.object({ path: z.string() })]),
				value: z.string().describe('Stable identifier persisted to the data model.'),
			}),
		)
		.optional()
		.describe(
			'If provided, renders a checkbox group (one Checkbox per option). `value` must be a `string[]` of picked option values in this mode. Matches DSP-25086 `group` prop name.',
		),
	onChange: ActionSchema.optional().describe(
		'Optional action dispatched after the data write completes.',
	),
});

/**
 * Wire-level shape for any string prop that accepts either a literal value
 * or a `{ path }` JSON-pointer binding into the surface data model.
 *
 * Previously split into `StringBindingSchema` (read-only label-style)
 * and `StringBindingSchema` (two-way binding style), but both had
 * identical Zod runtime behaviour — Zod validates structure only, not
 * semantic intent. Collapsed into one schema; the JSDoc on each prop that
 * uses it explains the read-only vs two-way semantic at that call site.
 */
const StringBindingSchema: z.ZodType = z
	.union([z.string(), z.object({ path: z.string() })])
	.describe('A literal string OR a `{ path }` JSON-pointer binding into the surface data model.');

/**
 * v0.9 `TextField` schema (DSP-25082).
 *
 * **Spec-faithful props** (from v0.9 basic_catalog `TextFieldApi`): `label`,
 * `value`, `variant` (default `shortText`, enum
 * `shortText|longText|number|obscured`). The DSP-25082 ticket uses v0.8's
 * `multiline: true/false` shape; the v0.9 spec (and our schema) instead
 * uses `variant: shortText|longText|...` which is the same intent with
 * a richer vocabulary.
 *
 * **Spec deviation:** the upstream spec also has a `validationRegexp` field
 * (client-side regex), which we don't expose. Spec `checks` are supported
 * (behind `platform_labs_a2ui_form_validation`); for anything beyond them:
 *
 * - `@atlaskit/textfield` has NO Textfield-level validation API. The
 *   canonical AK pattern is `@atlaskit/form`'s `<Field validate={fn}>` —
 *   a function-based validator that runs at submit and on change. In
 *   a2ui that translation lives in the agent's data-model layer or in
 *   an `onChange` action handler. The agent then drives `invalid` /
 *   `errorMessage` to show the result. See
 *   `platform/packages/design-system/form/examples/05-field-validation.tsx`.
 * - `validationRegexp` was previously exposed but only ever consumed
 *   in the adapter via `new RegExp(...)` which throws SyntaxError on
 *   malformed patterns (caught by afm-ai-pr-review-bot, PR #361479
 *   comment 2006182199). Removed entirely per skill rule "Don't
 *   invent props the AK component doesn't have" — see
 *   `.agents/skills/a2ui-component-mapper/references/gotchas.md`.
 *
 * **ADS extension props** (DSP-25082): `placeholder`, `disabled`,
 * `invalid`, `helpText`, `errorMessage`, `onChange`. None exist in the
 * basic catalog; the ticket explicitly lists each one in its prop mapping.
 *
 * Adapter routes:
 *  - `shortText` / `number` / `obscured` → `@atlaskit/textfield`
 *  - `longText` → `@atlaskit/textarea`
 *
 * `helpText` renders below the field as muted helper text. `errorMessage`
 * renders below the field in danger color *and* implicitly marks the field
 * as invalid (you can also pass `invalid: true` independently to show the
 * danger border without a message).
 */
export const TextFieldSchema: z.ZodObject<{
	checks: z.ZodOptional<z.ZodType>;
	disabled: z.ZodOptional<z.ZodType>;
	errorMessage: z.ZodOptional<z.ZodType>;
	helpText: z.ZodOptional<z.ZodType>;
	invalid: z.ZodOptional<z.ZodType>;
	label: z.ZodOptional<z.ZodType>;
	onChange: z.ZodOptional<z.ZodType>;
	placeholder: z.ZodOptional<z.ZodType>;
	value: z.ZodOptional<z.ZodType>;
	variant: z.ZodOptional<z.ZodEnum<['shortText', 'longText', 'number', 'obscured']>>;
}> = z.object({
	label: StringBindingSchema.optional().describe(
		'Visible label for the input field. Omit (or set to empty string) when wrapping the field in a parent `Field` that already provides a label — empty/omitted labels do NOT render an empty `<Label>` element.',
	),
	value: StringBindingSchema.optional(),
	variant: z
		.enum(['shortText', 'longText', 'number', 'obscured'])
		.optional()
		.describe(
			'Input variant. Defaults to `shortText`. `longText` renders as a textarea; `obscured` is a password input.',
		),
	placeholder: StringBindingSchema.optional(),
	disabled: BooleanDynamicValueSchema.optional(),
	invalid: BooleanDynamicValueSchema.optional(),
	helpText: StringBindingSchema.optional().describe(
		'Muted helper text rendered below the field. Hidden when `errorMessage` is shown.',
	),
	errorMessage: StringBindingSchema.optional().describe(
		'Error text rendered below the field in danger color. When present, the field is also visually marked invalid. Bind it to a server-written path (e.g. `/errors/<field>`): a non-empty value fails the field for `validate: "form"` until the value changes.',
	),
	checks: ChecksSchema.optional().describe(
		'Client-side checks, e.g. `{ condition: { call: "regex", args: { value: { path }, pattern } }, message }`. Run as the user types (results show 300 ms after typing stops, or on blur) and on a `validate: "form"` press.',
	),
	onChange: ActionSchema.optional().describe(
		'Optional action dispatched after the data write completes.',
	),
});

/**
 * Wire-level shape for a `DynamicStringList` that resolves to `string[]`.
 * Pass `{ path }` for two-way state.
 */
const StringListDataBindingSchema: z.ZodType = z
	.union([z.array(z.string()), z.object({ path: z.string() })])
	.describe(
		'JSON-pointer binding to a string array, or a literal `string[]`. Two-way bound for multi-select; the adapter writes the selected values back.',
	);

/**
 * v0.9 `MultipleChoice` schema (DSP-25085).
 *
 * **No direct spec equivalent.** The v0.9 basic catalog has `ChoicePicker`
 * (`variant: mutuallyExclusive|multipleSelection` + `displayStyle:
 * checkbox|chips`), but the DSP-25085 ticket explicitly names this
 * component `MultipleChoice` and uses a different prop vocabulary
 * (`multiple: boolean`, `style: select|action`). Per project policy
 * ("ticket is source of truth when spec is silent or contested") we
 * implement the ticket's API verbatim and accept the spec divergence.
 *
 * Crucially, `style: 'action'` (a stateless menu-of-actions backed by
 * `@atlaskit/dropdown-menu`) is a render mode `ChoicePicker` cannot
 * express — it's the primary GH Copilot agent repo/branch-selection use
 * case Franco Sun called out, so adopting `ChoicePicker` instead would
 * regress functionality.
 *
 * **Ticket-mandated props** (DSP-25085): `options`, `value`, `label`,
 * `multiple`, `style`, `placeholder`, `disabled`, `onChange`.
 *
 * **ADS extension props** (spec + ticket silent): `invalid`, `filterable`.
 *
 * Three render modes:
 *  - `style` omitted / `'select'`, `multiple: false` → `@atlaskit/select` (single)
 *  - `style` omitted / `'select'`, `multiple: true`  → `@atlaskit/select` (multi)
 *  - `style: 'action'`                               → `@atlaskit/dropdown-menu`
 *
 * `style: 'action'` is the menu-of-actions affordance (no persisted
 * selection — each option fires `onChange` with its own value as the only
 * payload).
 */
export const MultipleChoiceSchema: z.ZodObject<{
	disabled: z.ZodOptional<z.ZodType>;
	filterable: z.ZodOptional<z.ZodBoolean>;
	invalid: z.ZodOptional<z.ZodType>;
	label: z.ZodOptional<z.ZodType>;
	multiple: z.ZodOptional<z.ZodBoolean>;
	onChange: z.ZodOptional<z.ZodType>;
	options: z.ZodArray<z.ZodObject<{ label: z.ZodType; value: z.ZodString }>>;
	placeholder: z.ZodOptional<z.ZodType>;
	style: z.ZodOptional<z.ZodEnum<['select', 'action']>>;
	value: z.ZodType;
}> = z.object({
	options: z
		.array(
			z.object({
				label: StringBindingSchema,
				value: z.string().describe('Stable identifier persisted to the data model.'),
			}),
		)
		.describe('Available options.'),
	value: StringListDataBindingSchema.describe(
		'Selected values. Always modelled as a string array so single- and multi-select share one wire shape. Written by the adapter when the user makes a selection (in both `style: select` and `style: action` modes — selection IS persisted in both). To know which option was just selected, agents either read this binding or encode per-option context into the `onChange` action JSON (see `onChange` description).',
	),
	label: StringBindingSchema.optional().describe('Visible group label.'),
	multiple: z
		.boolean()
		.optional()
		.describe(
			'If true, allow multiple selections (renders as AK Select with `isMulti`). Defaults to `false`. Ignored when `style: action` (action menus only fire one option at a time).',
		),
	style: z
		.enum(['select', 'action'])
		.optional()
		.describe(
			"Render style. `select` (default) renders as `@atlaskit/select`. `action` renders as `@atlaskit/dropdown-menu` — a menu of actions where picking an item writes the value to `value`'s binding AND fires `onChange`. Use `action` when you want a button-triggered menu UI; use `select` for the standard combobox.",
		),
	placeholder: StringBindingSchema.optional(),
	disabled: BooleanDynamicValueSchema.optional(),
	invalid: BooleanDynamicValueSchema.optional(),
	filterable: z
		.boolean()
		.optional()
		.describe('Show a typeahead filter. Defaults to true for AK Select. Ignored for action style.'),
	onChange: ActionSchema.optional().describe(
		"Action dispatched after the picked value is written to the bound `value` path. The runtime always invokes onChange with zero arguments (per the upstream @a2ui binder contract); to know WHICH option was picked, the agent either reads the binding directly or encodes per-option context into the action JSON, e.g. `onChange: { event: { name: 'picked', context: { from: 'fruit-menu' } } }` — then inspects `context` in the surface's `onAction` callback. There is no way to receive the option value as a function argument; that is a fundamental constraint of how Actions cross the JSON wire.",
	),
});

/**
 * v0.9 ADS `Form` schema.
 *
 * **Spec status:** no equivalent in v0.9 basic_catalog (ADS-only layout helper).
 *
 * **Mirrors:** `@atlaskit/form` → `Form` (layout only — the final-form
 * state machine is intentionally NOT mirrored; agents drive state via
 * bound `value` paths on individual inputs).
 *
 * **Props:**
 *  - `children` (required, ComponentId[]) — fields/sections/header/footer in render order.
 *  - `label` (optional) — accessible label (`aria-label` on the `<form>`).
 *
 * Renders as a native `<form>` with no internal `Stack`/gap — children
 * inherit normal flow + their own AK margins (e.g. `FormSection` has
 * `marginBlockStart: space.300`, `FormFooter` has `marginBlockStart:
 * space.300`, etc.). Submission is NOT captured here — submit buttons
 * dispatch their own `action`.
 *
 * AK Form has no `density` prop and ours doesn't either. If you need
 * denser rhythm, use a different layout primitive (e.g. raw `Stack`).
 */
export const FormSchema: z.ZodObject<{
	children: z.ZodArray<z.ZodString>;
	label: z.ZodOptional<z.ZodType>;
}> = z.object({
	children: z
		.array(z.string())
		.describe(
			'Child component IDs rendered vertically as form rows. Checkable fields inside (TextField, CheckBox, agentic-jira pickers) take part in form validation; give the submit Button `validate: "form"`.',
		),
	label: StringBindingSchema.optional().describe(
		'Accessible label for the form region (`aria-label`). Not visually rendered — use `FormHeader.title` for that.',
	),
});

/**
 * v0.9 ADS `Field` schema.
 *
 * **Spec status:** no equivalent in v0.9 basic_catalog (ADS-only).
 *
 * **Mirrors:** `@atlaskit/form` → `Field` (layout-only wrapper; bound
 * input owns the value).
 *
 * **Props:**
 *  - `child` (required, ComponentId) — input component to wrap.
 *  - `label` (optional) — label text above the control.
 *  - `helpText` (optional) — muted helper text below the control. Hidden when `errorMessage` is set.
 *  - `errorMessage` (optional) — danger-tinted text below the control. Takes precedence over `helpText`/`validMessage`.
 *  - `validMessage` (optional) — success-tinted text below the control. Hidden when `errorMessage` is set.
 *  - `required` (optional) — renders a red asterisk after the label. Does NOT enforce validation.
 *
 * **Spacing contract (the whole point of this component):**
 *  - label ↔ control          → `space.050` (4px)
 *  - control ↔ help / error   → `space.050` (4px)
 *  - between Fields in a Form → owned by `Form.density` (default 12px)
 */
export const FieldSchema: z.ZodObject<{
	child: z.ZodString;
	errorMessage: z.ZodOptional<z.ZodType>;
	helpText: z.ZodOptional<z.ZodType>;
	label: z.ZodOptional<z.ZodType>;
	required: z.ZodOptional<z.ZodBoolean>;
	validMessage: z.ZodOptional<z.ZodType>;
}> = z.object({
	child: z
		.string()
		.describe('ID of the input component to wrap (TextField, CheckBox, MultipleChoice, etc.).'),
	label: StringBindingSchema.optional().describe('Label text rendered above the wrapped control.'),
	helpText: StringBindingSchema.optional().describe(
		'Muted helper text rendered below the control. Hidden when `errorMessage` is shown.',
	),
	errorMessage: StringBindingSchema.optional().describe(
		'Danger-tinted text rendered below the control. Takes precedence over `helpText` and `validMessage`.',
	),
	validMessage: StringBindingSchema.optional().describe(
		'Success-tinted text rendered below the control. Hidden when `errorMessage` is shown.',
	),
	required: z
		.boolean()
		.optional()
		.describe('If true, renders a red asterisk after the label. Does not enforce validation.'),
});

/**
 * v0.9 ADS `FormSection` schema.
 *
 * **Spec status:** no equivalent in v0.9 basic_catalog (ADS-only).
 *
 * **Mirrors:** `@atlaskit/form` → `FormSection`.
 *
 * **Props:**
 *  - `children` (required, ComponentId[]) — fields belonging to this section.
 *  - `title` (optional) — section heading (AK Heading `size="medium"` → `<h3>`).
 *  - `description` (optional) — supporting copy under the title.
 *
 * **Spacing:**
 *  - title ↔ description → `space.100`
 *  - description ↔ children → `space.100`
 *  - section block start → `space.300`
 *
 * Matches `@atlaskit/form`'s `FormSection` exactly; AK provides no
 * `density` knob and neither do we.
 */
export const FormSectionSchema: z.ZodObject<{
	children: z.ZodArray<z.ZodString>;
	description: z.ZodOptional<z.ZodType>;
	title: z.ZodOptional<z.ZodType>;
}> = z.object({
	children: z.array(z.string()).describe('Child component IDs grouped under the section title.'),
	title: StringBindingSchema.optional().describe('Section heading (AK Heading `size="medium"`).'),
	description: StringBindingSchema.optional().describe(
		'Supporting copy rendered between title and fields.',
	),
});

/**
 * v0.9 ADS `FormHeader` schema.
 *
 * **Spec status:** no equivalent in v0.9 basic_catalog (ADS-only).
 *
 * **Mirrors:** `@atlaskit/form` → `FormHeader`.
 *
 * **Props:**
 *  - `title` (optional) — main heading (AK Heading `size="large"` → `<h2>`).
 *  - `description` (optional) — supporting copy under the title.
 *  - `children` (optional, ComponentId[]) — extra slots below the description.
 */
export const FormHeaderSchema: z.ZodObject<{
	children: z.ZodOptional<z.ZodArray<z.ZodString>>;
	description: z.ZodOptional<z.ZodType>;
	title: z.ZodOptional<z.ZodType>;
}> = z.object({
	title: StringBindingSchema.optional().describe('Form heading (AK Heading `size="large"`).'),
	description: StringBindingSchema.optional().describe('Supporting copy under the title.'),
	children: z
		.array(z.string())
		.optional()
		.describe('Optional extra components rendered below the description.'),
});

/**
 * v0.9 ADS `FormFooter` schema.
 *
 * **Spec status:** no equivalent in v0.9 basic_catalog (ADS-only).
 *
 * **Mirrors:** `@atlaskit/form` → `FormFooter`.
 *
 * **Props:**
 *  - `children` (required, ComponentId[]) — buttons/links to render.
 *  - `align` (optional, default `end`) — flex alignment of children.
 *
 * Renders with `space.300` block-start padding (matches AK
 * `formFooterWrapperStyles`).
 */
// ── code diff ────────────────────────────────────────────────────────

const CodeDiffFileChangeTypeSchema: z.ZodEnum<['added', 'modified', 'deleted', 'renamed']> = z.enum(
	['added', 'modified', 'deleted', 'renamed'],
);

const CodeDiffCountSchema: z.ZodNumber = z.number().int().nonnegative();
const CodeDiffLineNumberSchema: z.ZodNumber = z.number().int().min(1);

const CodeDiffFileSchema: z.ZodObject<{
	additions: z.ZodOptional<z.ZodNumber>;
	changeType: typeof CodeDiffFileChangeTypeSchema;
	deletions: z.ZodOptional<z.ZodNumber>;
	isBinary: z.ZodOptional<z.ZodBoolean>;
	isTruncated: z.ZodOptional<z.ZodBoolean>;
	language: z.ZodOptional<z.ZodString>;
	newContentRef: z.ZodOptional<z.ZodString>;
	newText: z.ZodOptional<z.ZodString>;
	oldContentRef: z.ZodOptional<z.ZodString>;
	oldText: z.ZodOptional<z.ZodString>;
	patch: z.ZodOptional<z.ZodString>;
	path: z.ZodString;
	totalLines: z.ZodOptional<z.ZodNumber>;
	updatedAt: z.ZodOptional<z.ZodString>;
}> = z.object({
	path: z.string(),
	changeType: CodeDiffFileChangeTypeSchema,
	patch: z.string().optional(),
	oldText: z.string().optional(),
	newText: z.string().optional(),
	oldContentRef: z.string().optional(),
	newContentRef: z.string().optional(),
	additions: CodeDiffCountSchema.optional(),
	deletions: CodeDiffCountSchema.optional(),
	language: z.string().optional(),
	isBinary: z.boolean().optional(),
	isTruncated: z.boolean().optional(),
	totalLines: CodeDiffCountSchema.optional(),
	updatedAt: z.string().datetime().optional(),
});

const CodeDiffCommitSchema: z.ZodObject<{
	authoredAt: z.ZodOptional<z.ZodString>;
	filePaths: z.ZodArray<z.ZodString>;
	id: z.ZodString;
	label: z.ZodOptional<z.ZodString>;
	message: z.ZodOptional<z.ZodString>;
	sha: z.ZodOptional<z.ZodString>;
}> = z.object({
	id: z.string(),
	label: z.string().optional(),
	message: z.string().optional(),
	sha: z.string().optional(),
	authoredAt: z.string().datetime().optional(),
	filePaths: z.array(z.string()),
});

const CodeDiffSourceSchema: z.ZodObject<{
	agentType: z.ZodOptional<z.ZodString>;
	branchName: z.ZodOptional<z.ZodString>;
	commitSha: z.ZodOptional<z.ZodString>;
	isDraft: z.ZodOptional<z.ZodBoolean>;
	pullRequestUrl: z.ZodOptional<z.ZodString>;
	repositoryUrl: z.ZodOptional<z.ZodString>;
	sandboxUrl: z.ZodOptional<z.ZodString>;
	sessionAri: z.ZodOptional<z.ZodString>;
}> = z.object({
	sessionAri: z.string().optional(),
	commitSha: z.string().optional(),
	branchName: z.string().optional(),
	repositoryUrl: z.string().url().optional(),
	pullRequestUrl: z.string().url().optional(),
	sandboxUrl: z.string().url().optional(),
	agentType: z.string().optional(),
	isDraft: z.boolean().optional(),
});

const CodeDiffTotalsSchema: z.ZodObject<{
	additions: z.ZodNumber;
	deletions: z.ZodNumber;
	files: z.ZodNumber;
}> = z.object({
	additions: CodeDiffCountSchema,
	deletions: CodeDiffCountSchema,
	files: CodeDiffCountSchema,
});

const CodeDiffRiskSchema: z.ZodObject<{
	description: z.ZodString;
	severity: z.ZodEnum<['low', 'medium', 'high']>;
}> = z.object({
	severity: z.enum(['low', 'medium', 'high']),
	description: z.string(),
});

const CodeDiffTestResultsSchema: z.ZodObject<{
	failed: z.ZodNumber;
	passed: z.ZodNumber;
	skipped: z.ZodNumber;
}> = z.object({
	passed: CodeDiffCountSchema,
	failed: CodeDiffCountSchema,
	skipped: CodeDiffCountSchema,
});

const CodeDiffSummarySchema: z.ZodObject<{
	agentReasoning: z.ZodOptional<z.ZodString>;
	description: z.ZodOptional<z.ZodString>;
	risks: z.ZodOptional<z.ZodArray<typeof CodeDiffRiskSchema>>;
	testResults: z.ZodOptional<typeof CodeDiffTestResultsSchema>;
}> = z.object({
	description: z.string().optional(),
	risks: z.array(CodeDiffRiskSchema).optional(),
	testResults: CodeDiffTestResultsSchema.optional(),
	agentReasoning: z.string().optional(),
});

const CodeDiffAnnotationSchema: z.ZodObject<{
	author: z.ZodOptional<z.ZodString>;
	authorType: z.ZodOptional<z.ZodEnum<['user', 'agent']>>;
	content: z.ZodString;
	createdAt: z.ZodOptional<z.ZodString>;
	line: z.ZodNumber;
	side: z.ZodEnum<['additions', 'deletions']>;
}> = z.object({
	side: z.enum(['additions', 'deletions']),
	line: CodeDiffLineNumberSchema,
	content: z.string(),
	author: z.string().optional(),
	authorType: z.enum(['user', 'agent']).optional(),
	createdAt: z.string().datetime().optional(),
});

export const CodeDiffSchema: z.ZodObject<{
	annotations: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodArray<typeof CodeDiffAnnotationSchema>>>;
	commits: z.ZodOptional<z.ZodArray<typeof CodeDiffCommitSchema>>;
	createPullRequestUrl: z.ZodOptional<z.ZodString>;
	files: z.ZodArray<typeof CodeDiffFileSchema>;
	maxVisibleFiles: z.ZodOptional<z.ZodNumber>;
	mode: z.ZodOptional<z.ZodEnum<['compact', 'full']>>;
	onChangeFileSort: z.ZodOptional<z.ZodType>;
	onChangeViewMode: z.ZodOptional<z.ZodType>;
	onCloseFullScreen: z.ZodOptional<z.ZodType>;
	onOpenFullScreen: z.ZodOptional<z.ZodType>;
	onOpenPR: z.ZodOptional<z.ZodType>;
	onOpenSandbox: z.ZodOptional<z.ZodType>;
	onSearchFiles: z.ZodOptional<z.ZodType>;
	onSelectCommit: z.ZodOptional<z.ZodType>;
	onSubmitSelectedLinesFeedback: z.ZodOptional<z.ZodType>;
	onToggleFile: z.ZodOptional<z.ZodType>;
	onToggleHeader: z.ZodOptional<z.ZodType>;
	onToggleHighlights: z.ZodOptional<z.ZodType>;
	onToggleWrapText: z.ZodOptional<z.ZodType>;
	openPullRequestUrl: z.ZodOptional<z.ZodString>;
	source: z.ZodOptional<typeof CodeDiffSourceSchema>;
	summary: z.ZodOptional<typeof CodeDiffSummarySchema>;
	totals: z.ZodOptional<typeof CodeDiffTotalsSchema>;
}> = z.object({
	files: z.array(CodeDiffFileSchema),
	source: CodeDiffSourceSchema.optional(),
	totals: CodeDiffTotalsSchema.optional(),
	summary: CodeDiffSummarySchema.optional(),
	commits: z.array(CodeDiffCommitSchema).optional(),
	createPullRequestUrl: z.string().url().optional(),
	openPullRequestUrl: z.string().url().optional(),
	mode: z.enum(['compact', 'full']).optional(),
	maxVisibleFiles: CodeDiffCountSchema.optional(),
	onOpenSandbox: ActionSchema.optional(),
	onOpenPR: ActionSchema.optional(),
	onOpenFullScreen: ActionSchema.optional(),
	onCloseFullScreen: ActionSchema.optional(),
	onToggleHeader: ActionSchema.optional(),
	onToggleFile: ActionSchema.optional(),
	onChangeViewMode: ActionSchema.optional(),
	onToggleHighlights: ActionSchema.optional(),
	onToggleWrapText: ActionSchema.optional(),
	onChangeFileSort: ActionSchema.optional(),
	onSelectCommit: ActionSchema.optional(),
	onSearchFiles: ActionSchema.optional(),
	onSubmitSelectedLinesFeedback: ActionSchema.optional(),
	annotations: z.record(z.string(), z.array(CodeDiffAnnotationSchema)).optional(),
});

export const FormFooterSchema: z.ZodObject<{
	align: z.ZodOptional<z.ZodEnum<['start', 'end']>>;
	children: z.ZodArray<z.ZodString>;
}> = z.object({
	children: z.array(z.string()).describe('Footer content IDs (typically Buttons).'),
	align: z
		.enum(['start', 'end'])
		.optional()
		.describe(
			'Horizontal alignment of footer children. Defaults to `end` (matches AK FormFooter).',
		),
});

/**
 * v0.9 ADS `Collapsible` schema (ADS extension; no basic-catalog equivalent).
 *
 * - `section`: a header (title, optional description, chevron) that shows or
 *   hides `child`. Use for optional settings such as "Advanced".
 * - `tile`: a "+" tile labelled `title` that expands into `child`. With
 *   `collapseWhenEmpty`, it folds back into the tile when focus leaves and
 *   the bound value is empty. Use for optional inputs such as a prompt.
 *
 * The child stays mounted while collapsed, so its fields still take part in
 * form validation; a `validate: "form"` press opens it when a field inside
 * fails.
 */
export const CollapsibleSchema: z.ZodObject<{
	child: z.ZodString;
	collapseWhenEmpty: z.ZodOptional<z.ZodObject<{ path: z.ZodString }>>;
	description: z.ZodOptional<z.ZodType>;
	title: z.ZodType;
	variant: z.ZodOptional<z.ZodEnum<['section', 'tile']>>;
}> = z.object({
	title: StringBindingSchema.describe('Header text (`section`) or tile label (`tile`).'),
	description: StringBindingSchema.optional().describe(
		'`section` only: supporting text under the title.',
	),
	child: z.string().describe('ID of the component shown when expanded.'),
	variant: z
		.enum(['section', 'tile'])
		.optional()
		.describe('`section` (default): chevron header. `tile`: "+" tile that expands into the child.'),
	collapseWhenEmpty: z
		.object({ path: z.string() })
		.optional()
		.describe(
			"`tile` only: data-model path of the child's value; when focus leaves and the value is empty, the tile collapses again.",
		),
});

/**
 * v0.9 ADS `SystemMessage` schema (ADS extension; no basic-catalog equivalent).
 *
 * A centred, non-interactive status pill, as in Rovo Chat's system messages:
 * `success` (default) shows a green check, `neutral` a subtle cross. Use it to
 * record a decision the user made in the surface, e.g. "You confirmed your
 * repository". It is not dimmed when the surface is disabled.
 */
export const SystemMessageSchema: z.ZodObject<{
	appearance: z.ZodOptional<z.ZodEnum<['success', 'neutral']>>;
	text: z.ZodType;
}> = z.object({
	text: StringBindingSchema.describe('Message text: a literal string OR a `{ path }` binding.'),
	appearance: z
		.enum(['success', 'neutral'])
		.optional()
		.describe('`success` (default): green check icon. `neutral`: subtle cross icon.'),
});

/** A2UI v0.9 dialog with content and an optional title and footer. */
export const ModalSchema: z.ZodObject<{
	content: z.ZodString;
	footer: z.ZodOptional<z.ZodString>;
	title: z.ZodOptional<z.ZodType>;
}> = z.object({
	content: z
		.string()
		.min(1)
		.describe(
			'ID of the component rendered inside the modal. Open the modal from a component action ' +
				'using `functionCall` with `call: "openModal"` and `args: { modalId: "<modal ID>" }`.',
		),
	footer: z
		.string()
		.min(1)
		.optional()
		.describe(
			'ID of the component rendered in the modal footer, such as a Button or Row of actions.',
		),
	title: StringBindingSchema.optional().describe('Visible and accessible title of the modal.'),
});

/**
 * v0.9 ADS `Image` schema.
 *
 * **Spec-faithful props** (from v0.9 basic_catalog `ImageApi`): `url`,
 * `description`, `variant`. `fit` is not supported. `url` and `description`
 * are `DynamicString`s, as in the spec: a literal string OR a `{ path }`
 * binding, e.g. a space avatar URL from the surface data model.
 *
 * `variant: "icon"` and `"avatar"` render a 16px image, the size of an ADS
 * icon, so it can sit beside a `Text` in a `Row`; `avatar` is round. Other
 * variants fill the available width. Omit `description` for a decorative
 * image, e.g. an entity's icon beside its name.
 */
export const ImageSchema: z.ZodObject<{
	description: z.ZodOptional<z.ZodType>;
	url: z.ZodType;
	variant: z.ZodOptional<
		z.ZodEnum<['icon', 'avatar', 'smallFeature', 'mediumFeature', 'largeFeature', 'header']>
	>;
}> = z.object({
	url: StringBindingSchema.describe(
		'The URL of the image to display: a literal string OR a `{ path }` binding.',
	),
	description: StringBindingSchema.optional().describe(
		'Accessible description: a literal string OR a `{ path }` binding. Omit for a decorative image, e.g. an icon beside its name.',
	),
	variant: z
		.enum(['icon', 'avatar', 'smallFeature', 'mediumFeature', 'largeFeature', 'header'])
		.optional()
		.describe(
			'A hint for the image size and style. `icon` and `avatar` render at 16px to sit beside text in a `Row`; `avatar` is round. Defaults to `mediumFeature`.',
		),
});
