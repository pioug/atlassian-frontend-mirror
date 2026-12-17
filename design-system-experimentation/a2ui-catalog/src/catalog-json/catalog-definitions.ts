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
	/**
	 * Components that do not take the shared `accessibility` envelope. Their
	 * published schema keeps `id` and drops `accessibility`, because the
	 * component has no such prop.
	 */
	componentsWithoutAccessibility?: ReadonlyArray<string>;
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
};

const COMMON_INSTRUCTIONS =
	'Send A2UI v0.9 messages, each with "version": "v0.9". Start with createSurface using this catalogId, then send updateComponents with a flat list of components. Each component needs a unique id and a component name from this catalog; reference children by id. Exactly one component must have the id "root". Use data bindings ({ "path": "/json/pointer" }) for values the user can change, and send updateDataModel to set initial values.';

const FORGE_INSTRUCTIONS =
	'Send A2UI v0.9 messages, each with "version": "v0.9". Start with createSurface using this catalogId, then send updateComponents. This catalog contains StatusCard, ChoiceList, ConfirmationPanel, DataTable, TaskTracker, BarChart, LineChart, StackBarChart, and DonutChart. It is not a superset of the ADS catalog. BarChart, LineChart, StackBarChart, and DonutChart use the Forge UI Kit chart props. data is an array of arrays or an array of objects, and accessors are a column index or a property name. StackBarChart requires colorAccessor. DonutChart uses colorAccessor, valueAccessor, and labelAccessor, and may set innerRadius and outerRadius. caption is the line under the plot. caption, colorPalette, showBorder, and height are literal. height is the plot height in pixels and defaults to 400. The plot border is off unless showBorder is true, because the host draws the frame. The plot menu is always hidden. Do not send width, hideMenu, { path } bindings, or actions on a chart. StatusCard is a status update. Set component to "StatusCard". status is an optional { text, appearance } lozenge above the content. appearance is default, inprogress, moved, new, removed, or success. content is the required markdown: paragraphs, headings, lists, links, tables, quotes, and code. Raw HTML shows as text and images show their alt text. Those strings are literal. Do not add actions, data-binding path objects, or child component ids to StatusCard. ChoiceList asks for one choice as numbered buttons. Set component to "ChoiceList". title is the required heading above the options. options is an array of { label, value, description }. description is optional. The number on each button is its position. value is the selected option value: a string or { "path": "/json/pointer" }. The renderer writes the picked value to that path and fires onSelect. onSelect is { "event": { "name", "context" } }. disabled is a boolean or { path }. Option values are strings without whitespace, up to 100 characters, and a list has two to five options. Those strings are literal. ConfirmationPanel asks for confirmation. Set component to "ConfirmationPanel". content is optional markdown above the buttons, like StatusCard content. confirmLabel is the label of the primary button, and onConfirm is its action. cancelLabel is the optional cancel button label, and onCancel is its action. Each action is { "event": { "name", "context" } } or { "functionCall": { "call", "args" } }. Do not send a list of actions. disabled is a boolean or { "path": "/json/pointer" }. Those strings are literal. DataTable is a table. Set component to "DataTable". title is an optional heading above the table. columns is at least one and at most two { header } objects. There are no row headers. rows is 1 to 25 { cells } objects, shown five per page. Each row has one cell per column, in column order. Each cell is { primaryItem, secondaryItem }. primaryItem is the top line and is required. secondaryItem is the optional line under it. An item is { "type": "text", text }, { "type": "subtext", text }, { "type": "status", text, appearance }, or { "type": "link", text, href }. status appearance is default, inprogress, moved, new, removed, or success. href is an absolute http or https URL. Every DataTable value is literal. Do not send { path } bindings or actions on a DataTable. TaskTracker shows the progress of a task. Set component to "TaskTracker". title is an optional heading above the steps. steps is one to five { label, description, status } objects, in order. description is optional. status is done, toDo, inProgress, or failed. statusText is an optional line under the steps, for example "Status as of 8:24 AM". primaryActionLabel and onPrimaryAction are the optional primary button. secondaryActionLabel and onSecondaryAction are the optional secondary button. A button renders only when both its label and its action are set. Each action is { "event": { "name", "context" } } or { "functionCall": { "call", "args" } }. disabled is a boolean or { "path": "/json/pointer" }. The other TaskTracker strings are literal. Every event name is an identifier: letters, digits and underscore, starting with a letter, up to 128 characters. Do not invent other component names.';

/**
 * ADS components that name themselves through their own prop rather than the
 * shared envelope: `Icon` takes `label`, so offering `accessibility.label` too
 * would give agents a second name that the renderer ignores.
 */
const ADS_COMPONENTS_WITHOUT_ACCESSIBILITY: ReadonlyArray<string> = ['Icon'];

export const CATALOG_DEFINITIONS: ReadonlyArray<CatalogDefinition> = [
	{
		catalogId: ADS_CATALOG_ID,
		slug: 'ads-v0_9',
		title: 'Atlassian Design System A2UI catalog',
		description:
			'A2UI v0.9 components rendered with the Atlassian Design System: text, icons, layout, cards, inputs, and forms.',
		instructions: COMMON_INSTRUCTIONS,
		components: ADS_CATALOG_COMPONENT_APIS,
		componentsWithoutAccessibility: ADS_COMPONENTS_WITHOUT_ACCESSIBILITY,
	},
	{
		catalogId: AGENTIC_JIRA_CATALOG_ID,
		slug: 'agentic-jira-v0_9-v1',
		title: 'Atlassian Agentic Jira A2UI catalog',
		description:
			'Every ADS catalog component plus agentic-workflow components for Jira: code diffs, multiple-choice questions, repository picking, and tool approval.',
		instructions: `${COMMON_INSTRUCTIONS} When producing code changes, use CodeDiff to display file-level diffs with each patch in unified diff format. For modified files, include oldText and newText when available so unchanged lines can be expanded. Set mode to "compact" for chat sidebars and "full" for full-screen views.`,
		components: AGENTIC_JIRA_CATALOG_COMPONENT_APIS,
		componentsWithoutAccessibility: ADS_COMPONENTS_WITHOUT_ACCESSIBILITY,
	},
	{
		catalogId: AGENTIC_FORGE_CATALOG_ID,
		slug: 'agentic-forge-v0_9-v1',
		title: 'Atlassian Agentic Forge A2UI catalog',
		isPrivate: true,
		description:
			'A dedicated Forge catalog. StatusCard shows an optional status lozenge above markdown content. ChoiceList asks for one choice with numbered buttons. ConfirmationPanel asks for confirmation with markdown content, a confirm button, and an optional cancel button. DataTable shows up to 25 rows in one or two columns, five rows per page. TaskTracker shows one to five task steps with their status and optional primary and secondary buttons. BarChart, LineChart, StackBarChart, and DonutChart use the Forge UI Kit chart props. The host owns the card frame. ChoiceList requires a title. DataTable and TaskTracker titles are optional. No component has a module name. It is not a superset of the ADS catalog.',
		instructions: FORGE_INSTRUCTIONS,
		components: AGENTIC_FORGE_CATALOG_COMPONENT_APIS,
		componentsWithoutAccessibility: [
			'BarChart',
			'ChoiceList',
			'ConfirmationPanel',
			'DataTable',
			'DonutChart',
			'LineChart',
			'StatusCard',
			'StackBarChart',
			'TaskTracker',
		],
	},
];
