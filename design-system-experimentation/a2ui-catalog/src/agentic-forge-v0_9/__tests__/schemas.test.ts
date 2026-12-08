/**
 * Catalog-side guarantees for the Agentic Forge v0.9 schemas.
 * OutcomeCard props are a literal heading, status, and description, with no
 * action payload. ChoiceList accepts a bound or literal string value.
 * ConfirmationPanel takes a heading, description, and button actions.
 */

import {
	BarChartSchema,
	DonutChartSchema,
	LineChartSchema,
	ChoiceListSchema,
	ConfirmationPanelSchema,
	OutcomeCardSchema,
	StackBarChartSchema,
} from '../schemas';
import type {
	AgenticForgeV09BarChartProps,
	AgenticForgeV09ComponentInstance,
	AgenticForgeV09DonutChartProps,
	AgenticForgeV09LineChartProps,
	AgenticForgeV09ChoiceListProps,
	AgenticForgeV09ConfirmationPanelProps,
	AgenticForgeV09OutcomeCardProps,
	AgenticForgeV09StackBarChartProps,
} from '../types';

const outcomeCard = {
	title: 'Release note published',
	subtitle: 'Released',
	status: { text: 'Published', appearance: 'success' as const },
	description:
		'Published to in-product release notes and the support newsletter. Visible to Jira Cloud customers who use ActionableAgile.',
};

describe('Agentic Forge v0.9 OutcomeCard schema', () => {
	it('parses a heading, status, and description', () => {
		const parsed = OutcomeCardSchema.parse(outcomeCard);

		expect(parsed.title).toBe('Release note published');
		expect(parsed.subtitle).toBe('Released');
		expect(parsed.status).toEqual({ text: 'Published', appearance: 'success' });
		expect(parsed.description).toBe(outcomeCard.description);
	});

	it('rejects an empty title and an empty description', () => {
		expect(() => OutcomeCardSchema.parse({ ...outcomeCard, title: '' })).toThrow();
		expect(() => OutcomeCardSchema.parse({ ...outcomeCard, description: '' })).toThrow();
		expect(() => OutcomeCardSchema.parse({ title: 'Release note published' })).not.toThrow();
	});

	it('rejects path bindings and actions', () => {
		expect(() =>
			OutcomeCardSchema.parse({ ...outcomeCard, title: { path: '/result/title' } }),
		).toThrow();
		expect(() =>
			OutcomeCardSchema.parse({
				...outcomeCard,
				description: { path: '/result/description' },
			}),
		).toThrow();
		expect(() =>
			OutcomeCardSchema.parse({
				...outcomeCard,
				action: { event: { name: 'approve' } },
			}),
		).toThrow();
	});
});

const choiceList = {
	title: 'Which period should the chart cover?',
	subtitle: 'ActionableAgile',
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

		expect(parsed.title).toBe('Which period should the chart cover?');
		expect(parsed.subtitle).toBe('ActionableAgile');
		expect(parsed.options).toEqual(choiceList.options);
		expect(parsed.value).toEqual({ path: '/period' });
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

	it('rejects bindings on the heading and option text, and rejects an empty list', () => {
		expect(() => ChoiceListSchema.parse({ ...choiceList, title: { path: '/title' } })).toThrow();
		expect(() =>
			ChoiceListSchema.parse({
				...choiceList,
				options: [{ label: { path: '/label' }, value: 'last-2-weeks' }],
			}),
		).toThrow();
		expect(() => ChoiceListSchema.parse({ ...choiceList, options: [] })).toThrow();
		expect(() =>
			ChoiceListSchema.parse({
				...choiceList,
				options: [{ label: 'Last 2 weeks', value: '' }],
			}),
		).toThrow();
	});
});

const confirmationPanel = {
	title: 'Publish release note',
	subtitle: 'Released',
	heading: 'See your team’s weekly throughput',
	description: 'Open any saved view to see how many items your team finished each week.',
	actions: [
		{ label: 'Shorten', action: { event: { name: 'shorten' } } },
		{ label: 'Publish', appearance: 'primary' as const, action: { event: { name: 'publish' } } },
	],
};

describe('Agentic Forge v0.9 ConfirmationPanel schema', () => {
	it('parses a heading, description, and button actions', () => {
		const parsed = ConfirmationPanelSchema.parse(confirmationPanel);

		expect(parsed.title).toBe('Publish release note');
		expect(parsed.heading).toBe('See your team’s weekly throughput');
		expect(parsed.description).toContain('saved view');
		expect(parsed.actions).toHaveLength(2);
		expect(parsed.actions[1]?.appearance).toBe('primary');
	});

	it('accepts a { path } binding for disabled', () => {
		const parsed = ConfirmationPanelSchema.parse({
			...confirmationPanel,
			disabled: { path: '/submitting' },
		});

		expect(parsed.disabled).toEqual({ path: '/submitting' });
	});

	it('rejects an empty description, a missing action, and a functionCall', () => {
		expect(() =>
			ConfirmationPanelSchema.parse({ ...confirmationPanel, description: '' }),
		).toThrow();
		expect(() => ConfirmationPanelSchema.parse({ ...confirmationPanel, actions: [] })).toThrow();
		expect(() =>
			ConfirmationPanelSchema.parse({
				...confirmationPanel,
				actions: [{ label: 'Publish', action: { functionCall: { call: 'publish', args: {} } } }],
			}),
		).toThrow();
		expect(() =>
			ConfirmationPanelSchema.parse({
				...confirmationPanel,
				description: { path: '/note' },
			}),
		).toThrow();
	});
});

describe('Agentic Forge v0.9 chart schemas', () => {
	it('parses a bar chart with card text and object rows', () => {
		const parsed = BarChartSchema.parse({
			title: 'Weekly throughput',
			subtitle: 'ActionableAgile',
			caption: 'Delivery team • Oct 12 – Nov 22, 2026',
			captionSubtitle: 'Items completed by week starting',
			data: [{ week: 'Oct 12', count: 4 }],
			xAccessor: 'week',
			yAccessor: 'count',
		});

		expect(parsed.title).toBe('Weekly throughput');
		expect(parsed.xAccessor).toBe('week');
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

	it('rejects a bound title, an empty data array, a donut missing its value, and a stack missing its color', () => {
		expect(() =>
			BarChartSchema.parse({
				title: { path: '/title' },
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
	});
});

describe('Agentic Forge v0.9 public prop types', () => {
	type Equal<A, B> =
		(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
	it('does not expose accessibility on Forge component props', () => {
		// Fails to compile if `accessibility` is added back. Charts follow UI Kit,
		// which does not take accessibility. The card heading names ChoiceList.
		const outcomeCardHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09OutcomeCardProps ? true : false,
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
				{ component: 'OutcomeCard' }
			>
				? true
				: false,
			false
		> = true;

		expect([
			outcomeCardHasNone,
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
