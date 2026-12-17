import type { SSRStreamedRegionsState } from '../../common/vc/types';
import { getSSRStreamEntries } from './get-ssr-stream-entries';
import type { ViewportEntryData } from './types';

const viewport = { width: 1000, height: 800 };
const interactionWindow = { start: 0, stop: 3000 };

const createStream = (
	overrides: Partial<SSRStreamedRegionsState> = {},
): SSRStreamedRegionsState => ({
	installedAt: 10,
	regions: [
		{
			id: 'S:0',
			swapTime: 500,
			paintTime: 520,
			rect: { x: 200, y: 100, width: 800, height: 700 },
		},
	],
	pendingCount: 0,
	done: true,
	...overrides,
});

const describeEntries = (entries: ReturnType<typeof getSSRStreamEntries>) =>
	entries?.map(({ time, data }) => {
		const { elementName, rect } = data as ViewportEntryData;
		return { time, elementName, rect: [rect.x, rect.y, rect.width, rect.height] };
	});

describe('getSSRStreamEntries', () => {
	it('credits the shell across the viewport and each region at its own paint time', () => {
		const entries = getSSRStreamEntries({
			shellTime: 300,
			firstContentfulPaint: 310,
			stream: createStream(),
			viewport,
			...interactionWindow,
		});

		expect(describeEntries(entries)).toEqual([
			{ time: 310, elementName: 'SSR', rect: [0, 0, 1000, 800] },
			{ time: 520, elementName: 'SSR:stream:S:0', rect: [200, 100, 800, 700] },
		]);
	});

	it('does not credit anything before first contentful paint', () => {
		const entries = getSSRStreamEntries({
			shellTime: 300,
			firstContentfulPaint: 900,
			stream: createStream(),
			viewport,
			...interactionWindow,
		});

		expect(describeEntries(entries)?.map(({ time }) => time)).toEqual([900, 900]);
	});

	it("falls back to the recorder's first frame when there is no first contentful paint", () => {
		const entries = getSSRStreamEntries({
			shellTime: 300,
			firstContentfulPaint: undefined,
			stream: createStream({ shellPaintTime: 340 }),
			viewport,
			...interactionWindow,
		});

		expect(describeEntries(entries)?.map(({ time }) => time)).toEqual([340, 520]);
	});

	it('returns only the shell when nothing streamed in after it', () => {
		const entries = getSSRStreamEntries({
			shellTime: 300,
			firstContentfulPaint: 310,
			stream: createStream({ regions: [] }),
			viewport,
			...interactionWindow,
		});

		expect(describeEntries(entries)).toEqual([
			{ time: 310, elementName: 'SSR', rect: [0, 0, 1000, 800] },
		]);
	});

	it('drops regions that are empty or outside the viewport', () => {
		const entries = getSSRStreamEntries({
			shellTime: 300,
			firstContentfulPaint: 310,
			stream: createStream({
				regions: [
					{
						id: 'S:1',
						swapTime: 400,
						paintTime: 410,
						rect: { x: 0, y: 900, width: 100, height: 100 },
					},
					{ id: 'S:2', swapTime: 400, paintTime: 410, rect: { x: 0, y: 0, width: 0, height: 0 } },
				],
			}),
			viewport,
			...interactionWindow,
		});

		expect(describeEntries(entries)?.map(({ elementName }) => elementName)).toEqual(['SSR']);
	});

	it.each([
		['there is no shell mark', { shellTime: undefined, stream: createStream() }],
		['there is no recorder', { shellTime: 300, stream: undefined }],
		['the recorder started after the shell', { shellTime: 5, stream: createStream() }],
		[
			'a region is still waiting to be measured',
			{ shellTime: 300, stream: createStream({ pendingCount: 1 }) },
		],
		['the stream is still parsing', { shellTime: 300, stream: createStream({ done: false }) }],
	])('returns null when %s', (_, { shellTime, stream }) => {
		expect(
			getSSRStreamEntries({
				shellTime,
				firstContentfulPaint: 310,
				stream,
				viewport,
				...interactionWindow,
			}),
		).toBeNull();
	});

	it('leaves out regions that paint after the interaction stops', () => {
		const entries = getSSRStreamEntries({
			shellTime: 300,
			firstContentfulPaint: 310,
			stream: createStream(),
			viewport,
			start: 0,
			stop: 500,
		});

		expect(describeEntries(entries)?.map(({ elementName }) => elementName)).toEqual(['SSR']);
	});

	it.each([
		['before the interaction starts', { start: 400, stop: 3000 }],
		['after the interaction stops', { start: 0, stop: 200 }],
	])('returns null when the shell paints %s', (_, { start, stop }) => {
		expect(
			getSSRStreamEntries({
				shellTime: 300,
				firstContentfulPaint: 310,
				stream: createStream(),
				viewport,
				start,
				stop,
			}),
		).toBeNull();
	});
});
