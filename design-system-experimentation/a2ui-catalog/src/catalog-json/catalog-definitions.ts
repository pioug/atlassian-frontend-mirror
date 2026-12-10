/**
 * Every A2UI catalog owned by this package. Each entry is published as a
 * standalone `catalog.json` under `catalogs/<slug>/catalog.json`.
 *
 * Add new catalogs here: the generator and the drift test iterate this list,
 * so a catalog that is not listed here has no published JSON. Set `isPrivate`
 * to publish a catalog in the npm package while omitting it from public docs.
 */
import type { ComponentApi } from '@a2ui/web_core/v0_9';

import { AGENTIC_FORGE_CATALOG_COMPONENT_APIS } from '../agentic-forge-v0_9/catalog-component-apis';
import { AGENTIC_FORGE_CATALOG_ID } from '../agentic-forge-v0_9/catalog-id';
import { AGENTIC_JIRA_CATALOG_COMPONENT_APIS } from '../agentic-jira-v0_9/catalog-component-apis';
import { AGENTIC_JIRA_CATALOG_ID } from '../agentic-jira-v0_9/catalog-id';
import { ADS_CATALOG_COMPONENT_APIS } from '../v0_9/catalog-component-apis';
import { ADS_CATALOG_ID } from '../v0_9/catalog-id';

export type CatalogDefinition = {
	/** Wire identifier agents pass to `createSurface({ catalogId })`. */
	catalogId: string;
	components: ReadonlyArray<ComponentApi>;
	description: string;
	/** Guidance for agents authoring surfaces against this catalog. */
	instructions: string;
	/**
	 * When true, the catalog JSON is still published in the npm package and
	 * omitted from public documentation.
	 */
	isPrivate?: boolean;
	/** Directory name under `catalogs/`. Must be unique and filesystem-safe. */
	slug: string;
	title: string;
	/**
	 * Components that do not take the shared `accessibility` envelope. Their
	 * published schema keeps `id` and drops `accessibility`, because the
	 * component has no such prop.
	 */
	componentsWithoutAccessibility?: ReadonlyArray<string>;
};

const COMMON_INSTRUCTIONS =
	'Send A2UI v0.9 messages, each with "version": "v0.9". Start with createSurface using this catalogId, then send updateComponents with a flat list of components. Each component needs a unique id and a component name from this catalog; reference children by id. Exactly one component must have the id "root". Use data bindings ({ "path": "/json/pointer" }) for values the user can change, and send updateDataModel to set initial values.';

const FORGE_INSTRUCTIONS =
	'Send A2UI v0.9 messages, each with "version": "v0.9". Start with createSurface using this catalogId, then send updateComponents. This catalog contains OutcomeCard, ChoiceList, ConfirmationPanel, BarChart, LineChart, StackBarChart, and DonutChart. It is not a superset of the ADS catalog. BarChart, LineChart, StackBarChart, and DonutChart use the Forge UI Kit chart props. data is an array of arrays or an array of objects, and accessors are a column index or a property name. StackBarChart requires colorAccessor. DonutChart uses colorAccessor, valueAccessor, and labelAccessor, and may set innerRadius and outerRadius. title and subtitle are the card heading. caption and captionSubtitle are the lines under the plot. Those strings, colorPalette, showBorder, and hideMenu are literal. The plot border is off unless showBorder is true, because the card is the frame. Do not send { path } bindings or actions on a chart. OutcomeCard is a completed outcome in the same card. Set component to "OutcomeCard". title is the heading. subtitle is the line under it. status is { text, appearance } for the lozenge at the end of the header. appearance is default, inprogress, moved, new, removed, or success. description is the text under the header. Those strings are literal. Do not add actions, data-binding path objects, or child component ids to OutcomeCard. ChoiceList asks for one choice as numbered buttons in the same card. Set component to "ChoiceList". title is the heading. subtitle is the line under it. options is an array of { label, value, description }. description is optional. The number on each button is its position. value is the selected option value: a string or { "path": "/json/pointer" }. The renderer writes the picked value to that path and fires onSelect. onSelect is { "event": { "name", "context" } }. disabled is a boolean or { path }. Option values are strings without whitespace, up to 100 characters, and a list has at most 10 options. Those strings are literal. ConfirmationPanel asks for confirmation in the same card. Set component to "ConfirmationPanel". title is the heading. subtitle is the line under it. heading is the bold line under the header. description is the paragraph under that. confirmLabel is the label of the primary button, and onConfirm is its action. cancelLabel is the optional cancel button label, and onCancel is its action. Each action is { "event": { "name", "context" } } or { "functionCall": { "call", "args" } }. Do not send a list of actions. disabled is a boolean or { "path": "/json/pointer" }. Those strings are literal. Every event name is an identifier: letters, digits and underscore, starting with a letter, up to 128 characters. Do not invent other component names.';

export const CATALOG_DEFINITIONS: ReadonlyArray<CatalogDefinition> = [
	{
		catalogId: ADS_CATALOG_ID,
		slug: 'ads-v0_9',
		title: 'Atlassian Design System A2UI catalog',
		description:
			'A2UI v0.9 components rendered with the Atlassian Design System: text, layout, cards, inputs, and forms.',
		instructions: COMMON_INSTRUCTIONS,
		components: ADS_CATALOG_COMPONENT_APIS,
	},
	{
		catalogId: AGENTIC_JIRA_CATALOG_ID,
		slug: 'agentic-jira-v0_9-v1',
		title: 'Atlassian Agentic Jira A2UI catalog',
		description:
			'Every ADS catalog component plus agentic-workflow components for Jira: code diffs, multiple-choice questions, repository picking, and tool approval.',
		instructions: `${COMMON_INSTRUCTIONS} When producing code changes, use CodeDiff to display file-level diffs with each patch in unified diff format. For modified files, include oldText and newText when available so unchanged lines can be expanded. Set mode to "compact" for chat sidebars and "full" for full-screen views.`,
		components: AGENTIC_JIRA_CATALOG_COMPONENT_APIS,
	},
	{
		catalogId: AGENTIC_FORGE_CATALOG_ID,
		slug: 'agentic-forge-v0_9-v1',
		title: 'Atlassian Agentic Forge A2UI catalog',
		isPrivate: true,
		description:
			'A dedicated Forge catalog. OutcomeCard shows a completed outcome from a heading, status, and description. ChoiceList asks for one choice with numbered buttons. ConfirmationPanel asks for confirmation with a heading, description, a confirm button, and an optional cancel button. BarChart, LineChart, StackBarChart, and DonutChart use the Forge UI Kit chart props inside a card. It is not a superset of the ADS catalog.',
		instructions: FORGE_INSTRUCTIONS,
		components: AGENTIC_FORGE_CATALOG_COMPONENT_APIS,
		componentsWithoutAccessibility: [
			'BarChart',
			'ChoiceList',
			'ConfirmationPanel',
			'DonutChart',
			'LineChart',
			'OutcomeCard',
			'StackBarChart',
		],
	},
];
