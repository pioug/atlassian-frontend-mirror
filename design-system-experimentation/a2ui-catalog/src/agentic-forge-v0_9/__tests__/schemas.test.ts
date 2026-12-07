/**
 * Catalog-side guarantees for the Agentic Forge v0.9 schemas.
 * ResultPanel props are literal title and summary strings, with no action
 * payload. MultipleChoice accepts a bound or literal string-array value.
 */

import {
	BarChartSchema,
	LineChartSchema,
	MultipleChoiceSchema,
	PieChartSchema,
	ResultPanelSchema,
} from '../schemas';
import type {
	AgenticForgeV09BarChartProps,
	AgenticForgeV09ComponentInstance,
	AgenticForgeV09LineChartProps,
	AgenticForgeV09MultipleChoiceProps,
	AgenticForgeV09PieChartProps,
	AgenticForgeV09ResultPanelProps,
} from '../types';

const resultPanel = {
	title: 'Expenses approved',
	summary:
		'Approved 2 expenses totalling $120.00 AUD in report EXP-42.\n\nTrain ticket · $30.00 AUD\nHotel · $90.00 AUD',
};

describe('Agentic Forge v0.9 ResultPanel schema', () => {
	it('parses title and summary and keeps line breaks', () => {
		const parsed = ResultPanelSchema.parse(resultPanel);

		expect(parsed.title).toBe('Expenses approved');
		expect(parsed.summary).toBe(resultPanel.summary);
		expect(Object.keys(parsed).sort()).toEqual(['summary', 'title']);
	});

	it('rejects an empty title or summary', () => {
		expect(() => ResultPanelSchema.parse({ ...resultPanel, title: '' })).toThrow();
		expect(() => ResultPanelSchema.parse({ ...resultPanel, summary: '' })).toThrow();
	});

	it('rejects path bindings', () => {
		expect(() =>
			ResultPanelSchema.parse({ ...resultPanel, title: { path: '/result/title' } }),
		).toThrow();
		expect(() =>
			ResultPanelSchema.parse({ ...resultPanel, summary: { path: '/result/summary' } }),
		).toThrow();
	});

	it('rejects an action prop', () => {
		expect(() =>
			ResultPanelSchema.parse({
				...resultPanel,
				action: { event: { name: 'approve' } },
			}),
		).toThrow();
	});

	it('accepts literal accessibility and rejects bindings or functionCalls there', () => {
		expect(
			ResultPanelSchema.parse({
				...resultPanel,
				accessibility: { label: 'Result', description: 'Completed result' },
			}).accessibility,
		).toEqual({ label: 'Result', description: 'Completed result' });
		expect(() =>
			ResultPanelSchema.parse({ ...resultPanel, accessibility: { label: { path: '/a' } } }),
		).toThrow();
		expect(() =>
			ResultPanelSchema.parse({
				...resultPanel,
				accessibility: { description: { call: 'f', args: {} } },
			}),
		).toThrow();
	});
});

const multipleChoice = {
	label: 'Priority',
	options: [
		{ label: 'High', value: 'high' },
		{ label: 'Normal', value: 'normal' },
	],
	value: { path: '/priority' },
};

describe('Agentic Forge v0.9 MultipleChoice schema', () => {
	it('parses a bound select and keeps option values', () => {
		const parsed = MultipleChoiceSchema.parse(multipleChoice);

		expect(parsed.label).toBe('Priority');
		expect(parsed.options).toEqual(multipleChoice.options);
		expect(parsed.value).toEqual({ path: '/priority' });
	});

	it('accepts a literal string array value', () => {
		const parsed = MultipleChoiceSchema.parse({ ...multipleChoice, value: ['high'] });

		expect(parsed.value).toEqual(['high']);
	});

	it('accepts the action style', () => {
		const parsed = MultipleChoiceSchema.parse({ ...multipleChoice, style: 'action' });

		expect(parsed.style).toBe('action');
	});

	it('keeps value and disabled bindable', () => {
		const parsed = MultipleChoiceSchema.parse({ ...multipleChoice, disabled: { path: '/busy' } });

		expect(parsed.value).toEqual({ path: '/priority' });
		expect(parsed.disabled).toEqual({ path: '/busy' });
	});

	it('keeps the raw event/functionCall Action union on onChange', () => {
		const event = { event: { name: 'picked' } };
		const call = { functionCall: { call: 'openUrl', args: {} } };

		expect(MultipleChoiceSchema.parse({ ...multipleChoice, onChange: event }).onChange).toEqual(
			event,
		);
		expect(MultipleChoiceSchema.parse({ ...multipleChoice, onChange: call }).onChange).toEqual(
			call,
		);
	});

	it.each([
		['label', { label: { path: '/l' } }],
		['placeholder', { placeholder: { path: '/p' } }],
		['invalid', { invalid: { path: '/i' } }],
		['option label', { options: [{ label: { path: '/o' }, value: 'a' }] }],
		['accessibility label', { accessibility: { label: { path: '/a' } } }],
	])('is literal-only for %s', (_name, patch) => {
		expect(() => MultipleChoiceSchema.parse({ ...multipleChoice, ...patch })).toThrow();
	});

	it('accepts literal presentation', () => {
		const parsed = MultipleChoiceSchema.parse({
			...multipleChoice,
			placeholder: 'Pick one',
			invalid: true,
			accessibility: { label: 'Priority picker' },
		});

		expect(parsed.placeholder).toBe('Pick one');
		expect(parsed.invalid).toBe(true);
	});

	it('rejects an unknown style and a non-string option value', () => {
		expect(() => MultipleChoiceSchema.parse({ ...multipleChoice, style: 'chips' })).toThrow();
		expect(() =>
			MultipleChoiceSchema.parse({
				...multipleChoice,
				options: [{ label: 'High', value: 1 }],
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

	it('parses a pie chart slice accessors', () => {
		const parsed = PieChartSchema.parse({
			data: [{ type: 'Lemon', label: 'Lemon', value: 3 }],
			colorAccessor: 'type',
			valueAccessor: 'value',
			labelAccessor: 'label',
			showMarkLabels: true,
		});

		expect(parsed.labelAccessor).toBe('label');
		expect(parsed.showMarkLabels).toBe(true);
	});

	it('rejects a bound title, an empty data array, and a pie chart missing its value', () => {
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
			PieChartSchema.parse({
				data: [{ type: 'Lemon', value: 3 }],
				colorAccessor: 'type',
				labelAccessor: 'type',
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
	type Accessibility = { description?: string; label?: string } | undefined;

	it('exposes literal accessibility on Forge component props', () => {
		// Fails to compile if `accessibility` regresses to `unknown` or widens.
		// Charts have no accessibility prop; UI Kit charts do not take one.
		const resultPanelIsLiteral: Equal<
			AgenticForgeV09ResultPanelProps['accessibility'],
			Accessibility
		> = true;
		const multipleChoiceIsLiteral: Equal<
			AgenticForgeV09MultipleChoiceProps['accessibility'],
			Accessibility
		> = true;
		const barChartHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09BarChartProps ? true : false,
			false
		> = true;
		const lineChartHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09LineChartProps ? true : false,
			false
		> = true;
		const pieChartHasNone: Equal<
			'accessibility' extends keyof AgenticForgeV09PieChartProps ? true : false,
			false
		> = true;
		const instanceIsLiteral: Equal<
			Extract<AgenticForgeV09ComponentInstance, { component: 'ResultPanel' }>['accessibility'],
			Accessibility
		> = true;

		expect([
			resultPanelIsLiteral,
			multipleChoiceIsLiteral,
			barChartHasNone,
			lineChartHasNone,
			pieChartHasNone,
			instanceIsLiteral,
		]).toEqual([true, true, true, true, true, true]);
	});

	it('rejects binding and functionCall shaped accessibility at compile time', () => {
		const props: AgenticForgeV09ResultPanelProps = { title: 't', summary: 's' };

		// @ts-expect-error -- a { path } binding is not a literal string
		props.accessibility = { label: { path: '/a' } };
		// @ts-expect-error -- a functionCall is not a literal string
		props.accessibility = { description: { call: 'f', args: {} } };
		props.accessibility = { label: 'ok', description: 'ok' };

		expect(props.accessibility).toEqual({ label: 'ok', description: 'ok' });
	});
});
