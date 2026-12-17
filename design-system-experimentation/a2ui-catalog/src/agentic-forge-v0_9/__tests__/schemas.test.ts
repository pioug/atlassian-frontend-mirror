/**
 * Catalog-side guarantees for the Agentic Forge v0.9 schemas.
 * StatusCard is an optional status and literal markdown content with no action
 * payload. No component
 * takes toolName or moduleName. ChoiceList accepts a bound or literal string value.
 * ConfirmationPanel takes markdown content, a confirm action and an optional cancel action.
 */

import {
	BarChartSchema,
	DonutChartSchema,
	LineChartSchema,
	ChoiceListSchema,
	ConfirmationPanelSchema,
	DataTableSchema,
	StatusCardSchema,
	StackBarChartSchema,
	TaskTrackerSchema,
} from '../schemas';
import type {
	AgenticForgeV09BarChartProps,
	AgenticForgeV09ComponentInstance,
	AgenticForgeV09DonutChartProps,
	AgenticForgeV09LineChartProps,
	AgenticForgeV09ChoiceListProps,
	AgenticForgeV09ConfirmationPanelProps,
	AgenticForgeV09StatusCardProps,
	AgenticForgeV09StackBarChartProps,
} from '../types';

const statusCard = {
	content:
		'Published to **in-product release notes** and the support newsletter.\n\n- Jira Cloud\n- [ActionableAgile](https://example.com)',
};

describe('Agentic Forge v0.9 StatusCard schema', () => {
	it('parses markdown content', () => {
		expect(StatusCardSchema.parse(statusCard).content).toBe(statusCard.content);
	});

	it('parses an optional status lozenge', () => {
		const status = { text: 'Published', appearance: 'success' as const };

		expect(StatusCardSchema.parse({ ...statusCard, status }).status).toEqual(status);
		expect(StatusCardSchema.parse({ ...statusCard, status: { text: 'Draft' } }).status).toEqual({
			text: 'Draft',
		});
	});

	it('rejects an empty status, an unknown appearance, and a bound status', () => {
		expect(() => StatusCardSchema.parse({ ...statusCard, status: { text: '' } })).toThrow();
		expect(() =>
			StatusCardSchema.parse({ ...statusCard, status: { text: 'Done', appearance: 'green' } }),
		).toThrow();
		expect(() => StatusCardSchema.parse({ ...statusCard, status: { path: '/status' } })).toThrow();
	});

	it('rejects the old description key', () => {
		const { content } = statusCard;

		expect(() => StatusCardSchema.parse({ description: content })).toThrow();
	});

	it('requires non-empty content', () => {
		expect(() => StatusCardSchema.parse({ content: '' })).toThrow();
		expect(() => StatusCardSchema.parse({})).toThrow();
	});

	it('rejects the card props: toolName and moduleName', () => {
		expect(() => StatusCardSchema.parse({ ...statusCard, toolName: 'Release' })).toThrow();
		expect(() => StatusCardSchema.parse({ ...statusCard, moduleName: 'Released' })).toThrow();
	});

	it('rejects path bindings and actions', () => {
		expect(() => StatusCardSchema.parse({ content: { path: '/result/content' } })).toThrow();
		expect(() =>
			StatusCardSchema.parse({
				...statusCard,
				action: { event: { name: 'approve' } },
			}),
		).toThrow();
	});
});

const choiceList = {
	title: 'Choose a period',
	options: [
		{
			label: 'Last 2 weeks',
			description: 'Nov 9 – 22, the current sprint',
			value: 'last-2-weeks',
		},
		{ label: 'Last 6 weeks', value: 'last-6-weeks' },
	],
	value: { path: '/period' },
};

describe('Agentic Forge v0.9 ChoiceList schema', () => {
	it('parses a bound choice list and keeps the options', () => {
		const parsed = ChoiceListSchema.parse(choiceList);

		expect(parsed.title).toBe('Choose a period');
		expect(parsed.options).toEqual(choiceList.options);
		expect(parsed.value).toEqual({ path: '/period' });
	});

	it('requires a title', () => {
		const withoutTitle: Record<string, unknown> = { ...choiceList };
		delete withoutTitle.title;

		expect(() => ChoiceListSchema.parse(withoutTitle)).toThrow();
		expect(() => ChoiceListSchema.parse({ ...choiceList, title: '' })).toThrow();
		expect(() => ChoiceListSchema.parse({ ...choiceList, title: { path: '/title' } })).toThrow();
	});

	it('rejects a subtitle', () => {
		expect(() =>
			ChoiceListSchema.parse({ ...choiceList, subtitle: 'Throughput for the selected range' }),
		).toThrow();
	});

	it('accepts a literal string value', () => {
		const parsed = ChoiceListSchema.parse({ ...choiceList, value: 'last-2-weeks' });

		expect(parsed.value).toBe('last-2-weeks');
	});

	it('keeps value and disabled bindable, and keeps onSelect as an action', () => {
		const event = { event: { name: 'period_selected' } };
		const call = { functionCall: { call: 'openUrl', args: {} } };
		const parsed = ChoiceListSchema.parse({
			...choiceList,
			disabled: { path: '/busy' },
			onSelect: event,
		});

		expect(parsed.disabled).toEqual({ path: '/busy' });
		expect(parsed.onSelect).toEqual(event);
		expect(ChoiceListSchema.parse({ ...choiceList, onSelect: call }).onSelect).toEqual(call);
	});

	it('rejects toolName and option text bindings, and rejects an empty option value', () => {
		const lastSixWeeks = { label: 'Last 6 weeks', value: 'last-6-weeks' };

		expect(() => ChoiceListSchema.parse({ ...choiceList, toolName: 'Period' })).toThrow();
		expect(() =>
			ChoiceListSchema.parse({
				...choiceList,
				options: [{ label: { path: '/label' }, value: 'last-2-weeks' }, lastSixWeeks],
			}),
		).toThrow();
		expect(() =>
			ChoiceListSchema.parse({
				...choiceList,
				options: [{ label: 'Last 2 weeks', value: '' }, lastSixWeeks],
			}),
		).toThrow();
	});

	it('accepts two to five options', () => {
		const options = [1, 2, 3, 4, 5].map((weeks) => ({
			label: `Last ${weeks} weeks`,
			value: `last-${weeks}-weeks`,
		}));

		expect(ChoiceListSchema.parse({ ...choiceList, options: options.slice(0, 2) }).options).toEqual(
			options.slice(0, 2),
		);
		expect(ChoiceListSchema.parse({ ...choiceList, options }).options).toEqual(options);
	});

	it('rejects fewer than two or more than five options', () => {
		const options = [1, 2, 3, 4, 5, 6].map((weeks) => ({
			label: `Last ${weeks} weeks`,
			value: `last-${weeks}-weeks`,
		}));

		expect(() => ChoiceListSchema.parse({ ...choiceList, options: [] })).toThrow();
		expect(() => ChoiceListSchema.parse({ ...choiceList, options: options.slice(0, 1) })).toThrow();
		expect(() => ChoiceListSchema.parse({ ...choiceList, options })).toThrow();
	});
});

const confirmationPanel = {
	content:
		'**See your team’s weekly throughput**\n\nOpen any saved view to see how many items your team finished each week.',
	cancelLabel: 'Shorten',
	onCancel: { event: { name: 'shorten' } },
	confirmLabel: 'Publish',
	onConfirm: { event: { name: 'publish' } },
};

describe('Agentic Forge v0.9 ConfirmationPanel schema', () => {
	it('parses markdown content, a confirm action and a cancel action', () => {
		const parsed = ConfirmationPanelSchema.parse(confirmationPanel);

		expect(parsed.content).toBe(confirmationPanel.content);
		expect(parsed.confirmLabel).toBe('Publish');
		expect(parsed.cancelLabel).toBe('Shorten');
	});

	it('does not need a cancel button', () => {
		const { cancelLabel: _label, onCancel: _action, ...confirmOnly } = confirmationPanel;
		expect(() => ConfirmationPanelSchema.parse(confirmOnly)).not.toThrow();
	});

	it('rejects a list of actions and a missing confirm action', () => {
		expect(() =>
			ConfirmationPanelSchema.parse({
				...confirmationPanel,
				actions: [{ label: 'Publish', action: { event: { name: 'publish' } } }],
			}),
		).toThrow();
		const { onConfirm: _action, ...noConfirm } = confirmationPanel;
		expect(() => ConfirmationPanelSchema.parse(noConfirm)).toThrow();
	});

	it('accepts a { path } binding for disabled', () => {
		const parsed = ConfirmationPanelSchema.parse({
			...confirmationPanel,
			disabled: { path: '/submitting' },
		});

		expect(parsed.disabled).toEqual({ path: '/submitting' });
	});

	it('accepts a compiled event context and a functionCall action', () => {
		const context = {
			values: { value: { path: '/values/value' } },
			__a2uiHandle: 'a2uih_test',
			__a2uiMessageId: 'message',
		};
		expect(() =>
			ConfirmationPanelSchema.parse({
				...confirmationPanel,
				onConfirm: { event: { name: 'onSubmit', context } },
				onCancel: { functionCall: { call: 'publish', args: {} } },
			}),
		).not.toThrow();
	});

	it.each([
		['a path', 'on/submit'],
		['a dot', 'on.submit'],
		['a hyphen', 'on-submit'],
		['a space', 'on submit'],
		['a leading digit', '1submit'],
		['an empty name', ''],
		['a name over 128 characters', `a${'b'.repeat(128)}`],
	])('rejects an event name with %s', (_label, name) => {
		expect(() =>
			ConfirmationPanelSchema.parse({ ...confirmationPanel, onConfirm: { event: { name } } }),
		).toThrow();
	});

	it('accepts a { path } with a space or a ~ escape', () => {
		expect(() =>
			ConfirmationPanelSchema.parse({
				...confirmationPanel,
				disabled: { path: '/submit state/a~1b' },
			}),
		).not.toThrow();
		expect(() =>
			ConfirmationPanelSchema.parse({ ...confirmationPanel, disabled: { path: 'no-slash' } }),
		).toThrow();
	});

	it('rejects a context, values or args over the property cap, like the published schema', () => {
		const keys = (count: number): Record<string, number> =>
			Object.fromEntries(Array.from({ length: count }, (_, index) => [`k${index}`, index]));
		const parse = (action: unknown): unknown =>
			ConfirmationPanelSchema.safeParse({ ...confirmationPanel, onConfirm: action }).success;

		expect(parse({ event: { name: 'go', context: keys(50) } })).toBe(true);
		expect(parse({ event: { name: 'go', context: keys(51) } })).toBe(false);
		expect(parse({ event: { name: 'go', context: { values: keys(51) } } })).toBe(false);
		expect(parse({ functionCall: { call: 'go', args: keys(51) } })).toBe(false);
	});

	it('rejects an over-long label', () => {
		expect(() =>
			ConfirmationPanelSchema.parse({ ...confirmationPanel, confirmLabel: 'x'.repeat(100) }),
		).not.toThrow();
		expect(() =>
			ConfirmationPanelSchema.parse({ ...confirmationPanel, confirmLabel: 'x'.repeat(101) }),
		).toThrow();
	});

	it('rejects empty content and a binding for content', () => {
		expect(() => ConfirmationPanelSchema.parse({ ...confirmationPanel, content: '' })).toThrow();
		expect(() =>
			ConfirmationPanelSchema.parse({
				...confirmationPanel,
				content: { path: '/note' },
			}),
		).toThrow();
	});

	it('rejects the old heading and description keys', () => {
		const { content, ...rest } = confirmationPanel;

		expect(() => ConfirmationPanelSchema.parse({ ...rest, heading: 'Heading' })).toThrow();
		expect(() => ConfirmationPanelSchema.parse({ ...rest, description: content })).toThrow();
	});
});

const dataTableRow = {
	cells: [
		{
			primaryItem: { type: 'link', text: 'Backfill note', href: 'https://example.com/DT-110' },
			secondaryItem: { type: 'subtext', text: 'DT-110' },
		},
		{
			primaryItem: { type: 'text', text: '10 days' },
			secondaryItem: { type: 'status', text: 'Over target', appearance: 'moved' },
		},
	],
};

const dataTable = {
	title: 'Completed items',
	columns: [{ header: 'Work item' }, { header: 'Days, Target' }],
	rows: [dataTableRow],
};

describe('Agentic Forge v0.9 DataTable schema', () => {
	it('parses columns and rows with every item type', () => {
		const parsed = DataTableSchema.parse(dataTable);

		expect(parsed.title).toBe('Completed items');
		expect(parsed.columns).toEqual(dataTable.columns);
		expect(parsed.rows).toEqual(dataTable.rows);
	});

	it('accepts an optional title', () => {
		const withoutTitle: Record<string, unknown> = { ...dataTable };
		delete withoutTitle.title;

		expect(DataTableSchema.parse(withoutTitle).title).toBeUndefined();
		expect(() => DataTableSchema.parse({ ...dataTable, title: '' })).toThrow();
		expect(() => DataTableSchema.parse({ ...dataTable, title: { path: '/title' } })).toThrow();
	});

	it('rejects a subtitle', () => {
		expect(() =>
			DataTableSchema.parse({ ...dataTable, subtitle: 'Items finished in the selected range' }),
		).toThrow();
	});

	it('accepts a minimum of one and a maximum of two columns', () => {
		const column = { header: 'Work item' };

		expect(() => DataTableSchema.parse({ ...dataTable, columns: [column] })).not.toThrow();
		expect(() => DataTableSchema.parse({ ...dataTable, columns: [] })).toThrow();
		expect(() =>
			DataTableSchema.parse({ ...dataTable, columns: [column, column, column] }),
		).toThrow();
	});

	it('accepts 1 to 25 rows', () => {
		const rows = (count: number): unknown[] => Array.from({ length: count }, () => dataTableRow);

		expect(() => DataTableSchema.parse({ ...dataTable, rows: rows(25) })).not.toThrow();
		expect(() => DataTableSchema.parse({ ...dataTable, rows: rows(26) })).toThrow();
		expect(() => DataTableSchema.parse({ ...dataTable, rows: [] })).toThrow();
	});

	it('requires primaryItem, makes secondaryItem optional, and rejects an items list', () => {
		const item = { type: 'text', text: 'Item' };
		const withCell = (cell: unknown): unknown => ({ ...dataTable, rows: [{ cells: [cell] }] });

		expect(() => DataTableSchema.parse(withCell({ primaryItem: item }))).not.toThrow();
		expect(() =>
			DataTableSchema.parse(withCell({ primaryItem: item, secondaryItem: item })),
		).not.toThrow();
		expect(() => DataTableSchema.parse(withCell({ secondaryItem: item }))).toThrow();
		expect(() => DataTableSchema.parse(withCell({ items: [item, item] }))).toThrow();
	});

	it('rejects more than two cells in a row', () => {
		const cell = { primaryItem: { type: 'text', text: 'Item' } };

		expect(() =>
			DataTableSchema.parse({ ...dataTable, rows: [{ cells: [cell, cell, cell] }] }),
		).toThrow();
	});

	it('rejects unknown item types, non-http links, row headers, and bindings', () => {
		const withItem = (item: unknown): unknown => ({
			...dataTable,
			rows: [{ cells: [{ primaryItem: item }] }],
		});

		expect(() => DataTableSchema.parse(withItem({ type: 'image', text: 'x' }))).toThrow();
		expect(() =>
			DataTableSchema.parse(withItem({ type: 'link', text: 'x', href: 'javascript:alert(1)' })),
		).toThrow();
		expect(() =>
			DataTableSchema.parse(withItem({ type: 'text', text: { path: '/summary' } })),
		).toThrow();
		expect(() =>
			DataTableSchema.parse({ ...dataTable, rows: [{ ...dataTableRow, header: 'Row' }] }),
		).toThrow();
	});
});

const taskTracker = {
	steps: [
		{ label: 'Read saved view', status: 'done' },
		{
			label: 'Couldn’t load all completed work items',
			description: 'The request timed out after loading 24 of 34 items.',
			status: 'failed',
		},
		{ label: 'Load more items', status: 'inProgress' },
		{ label: 'Build throughput chart', status: 'toDo' },
	],
	statusText: 'Status as of 8:24 AM',
	secondaryActionLabel: 'Use loaded data',
	onSecondaryAction: { event: { name: 'use_loaded_data' } },
	primaryActionLabel: 'Try again',
	onPrimaryAction: { event: { name: 'try_again' } },
};

describe('Agentic Forge v0.9 TaskTracker schema', () => {
	it('parses steps with every status, the status line, and both buttons', () => {
		const parsed = TaskTrackerSchema.parse(taskTracker);

		expect(parsed.steps).toEqual(taskTracker.steps);
		expect(parsed.statusText).toBe('Status as of 8:24 AM');
		expect(parsed.primaryActionLabel).toBe('Try again');
		expect(parsed.secondaryActionLabel).toBe('Use loaded data');
	});

	it('needs only steps', () => {
		expect(() =>
			TaskTrackerSchema.parse({
				steps: [{ label: 'Read saved view', status: 'inProgress' }],
			}),
		).not.toThrow();
	});

	it('accepts an optional title and rejects a subtitle', () => {
		expect(TaskTrackerSchema.parse(taskTracker).title).toBeUndefined();
		expect(TaskTrackerSchema.parse({ ...taskTracker, title: 'Loading the saved view' }).title).toBe(
			'Loading the saved view',
		);
		expect(() => TaskTrackerSchema.parse({ ...taskTracker, title: '' })).toThrow();
		expect(() => TaskTrackerSchema.parse({ ...taskTracker, title: { path: '/title' } })).toThrow();
		expect(() => TaskTrackerSchema.parse({ ...taskTracker, subtitle: 'Delivery team' })).toThrow();
	});

	it('accepts one to five steps', () => {
		const step = { label: 'Step', status: 'toDo' };
		const withSteps = (count: number): unknown => ({
			...taskTracker,
			steps: Array.from({ length: count }, () => step),
		});

		expect(() => TaskTrackerSchema.parse(withSteps(1))).not.toThrow();
		expect(() => TaskTrackerSchema.parse(withSteps(5))).not.toThrow();
		expect(() => TaskTrackerSchema.parse(withSteps(0))).toThrow();
		expect(() => TaskTrackerSchema.parse(withSteps(6))).toThrow();
	});

	it('rejects an unknown status, a step without a label, and bindings on label or description', () => {
		const withStep = (step: unknown): unknown => ({ ...taskTracker, steps: [step] });

		expect(() => TaskTrackerSchema.parse(withStep({ label: 'Step', status: 'skipped' }))).toThrow();
		expect(() => TaskTrackerSchema.parse(withStep({ status: 'done' }))).toThrow();
		expect(() =>
			TaskTrackerSchema.parse(withStep({ label: { path: '/step' }, status: 'done' })),
		).toThrow();
		expect(() =>
			TaskTrackerSchema.parse(
				withStep({ label: 'Step', description: { path: '/detail' }, status: 'done' }),
			),
		).toThrow();
		expect(() =>
			TaskTrackerSchema.parse({ ...taskTracker, statusText: { path: '/status' } }),
		).toThrow();
	});

	it('accepts a { path } binding for disabled and rejects a list of actions', () => {
		expect(
			TaskTrackerSchema.parse({ ...taskTracker, disabled: { path: '/busy' } }).disabled,
		).toEqual({ path: '/busy' });
		expect(() =>
			TaskTrackerSchema.parse({
				...taskTracker,
				actions: [{ label: 'Try again', action: { event: { name: 'try_again' } } }],
			}),
		).toThrow();
	});
});

describe('Agentic Forge v0.9 chart schemas', () => {
	it('parses a bar chart with card text and object rows', () => {
		const parsed = BarChartSchema.parse({
			caption: 'Delivery team • Oct 12 – Nov 22, 2026',
			data: [{ week: 'Oct 12', count: 4 }],
			xAccessor: 'week',
			yAccessor: 'count',
		});

		expect(parsed.caption).toBe('Delivery team • Oct 12 – Nov 22, 2026');
		expect(parsed.xAccessor).toBe('week');
		expect(() =>
			BarChartSchema.parse({
				caption: 'Delivery team • Oct 12 – Nov 22, 2026',
				captionSubtitle: 'Items completed by week starting',
				data: [{ week: 'Oct 12', count: 4 }],
				xAccessor: 'week',
				yAccessor: 'count',
			}),
		).toThrow();
		expect(() =>
			BarChartSchema.parse({
				data: [{ week: 'Oct 12', count: 4 }],
				xAccessor: 'week',
				yAccessor: 'count',
				hideMenu: true,
			}),
		).toThrow();
	});

	it('parses a line chart from array rows', () => {
		const parsed = LineChartSchema.parse({
			data: [
				['Apple', 5],
				['Banana', 3],
			],
			xAccessor: 0,
			yAccessor: 1,
		});

		expect(parsed.data).toHaveLength(2);
		expect(parsed.xAccessor).toBe(0);
	});

	it('parses a stacked bar chart with a required color accessor', () => {
		const parsed = StackBarChartSchema.parse({
			data: [
				{ week: 'Oct 12', status: 'Done', count: 4 },
				{ week: 'Oct 12', status: 'In progress', count: 2 },
			],
			xAccessor: 'week',
			yAccessor: 'count',
			colorAccessor: 'status',
		});

		expect(parsed.colorAccessor).toBe('status');
	});

	it('parses a donut chart slice accessors', () => {
		const parsed = DonutChartSchema.parse({
			data: [{ type: 'Lemon', label: 'Lemon', value: 3 }],
			colorAccessor: 'type',
			valueAccessor: 'value',
			labelAccessor: 'label',
			showMarkLabels: true,
			innerRadius: 40,
		});

		expect(parsed.labelAccessor).toBe('label');
		expect(parsed.showMarkLabels).toBe(true);
		expect(parsed.innerRadius).toBe(40);
	});

	it('rejects toolName, an empty data array, a donut missing its value, and a stack missing its color', () => {
		expect(() =>
			BarChartSchema.parse({
				toolName: 'Weekly throughput',
				data: [{ week: 'Oct 12', count: 4 }],
				xAccessor: 'week',
				yAccessor: 'count',
			}),
		).toThrow();
		expect(() => LineChartSchema.parse({ data: [], xAccessor: 0, yAccessor: 1 })).toThrow();
		expect(() =>
			DonutChartSchema.parse({
				data: [{ type: 'Lemon', value: 3 }],
				colorAccessor: 'type',
				labelAccessor: 'type',
			}),
		).toThrow();
		expect(() =>
			StackBarChartSchema.parse({
				data: [{ week: 'Oct 12', status: 'Done', count: 4 }],
				xAccessor: 'week',
				yAccessor: 'count',
			}),
		).toThrow();
		expect(() =>
			BarChartSchema.parse({
				data: [{ week: 'Oct 12', count: 4 }],
				xAccessor: 'week',
				yAccessor: 'count',
				accessibility: { label: 'Weekly throughput' },
			}),
		).toThrow();
		expect(
			BarChartSchema.parse({
				data: [{ week: 'Oct 12', count: 4 }],
				xAccessor: 'week',
				yAccessor: 'count',
				height: 240,
			}).height,
		).toBe(240);
		expect(() =>
			BarChartSchema.parse({
				data: [{ week: 'Oct 12', count: 4 }],
				xAccessor: 'week',
				yAccessor: 'count',
				width: 400,
			}),
		).toThrow();
	});
});

describe('Agentic Forge v0.9 public prop types', () => {
	type Equal<A, B> =
		(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
	it('does not expose accessibility on Forge component props', () => {
		// Fails to compile if `accessibility` is added back. Charts follow UI Kit,
		// which does not take accessibility. The host card names each component.
		const statusCardHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09StatusCardProps ? true : false,
			false
		> = true;
		const choiceListHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09ChoiceListProps ? true : false,
			false
		> = true;
		const confirmationPanelHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09ConfirmationPanelProps ? true : false,
			false
		> = true;
		const barChartHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09BarChartProps ? true : false,
			false
		> = true;
		const lineChartHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09LineChartProps ? true : false,
			false
		> = true;
		const donutChartHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09DonutChartProps ? true : false,
			false
		> = true;
		const stackBarChartHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09StackBarChartProps ? true : false,
			false
		> = true;
		const instanceHasNone: Equal<
			'accessibility' extends keyof Extract<
				AgenticForgeV09ComponentInstance,
				{ component: 'StatusCard' }
			>
				? true
				: false,
			false
		> = true;

		expect([
			statusCardHasNone,
			choiceListHasNone,
			confirmationPanelHasNone,
			barChartHasNone,
			lineChartHasNone,
			donutChartHasNone,
			stackBarChartHasNone,
			instanceHasNone,
		]).toEqual([true, true, true, true, true, true, true, true]);
	});
});
