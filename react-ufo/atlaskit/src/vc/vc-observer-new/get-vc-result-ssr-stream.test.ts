import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { RevisionPayloadEntry } from '../../common/vc/types';
import { isVCRevisionEnabled } from '../../config';
import { getSSRShellTime } from '../../ssr';
import { default as VCObserverNew } from './index';
import VCCalculator_FY26_04 from './metric-calculator/fy26_04';
import VCCalculator_Next from './metric-calculator/vc-next';
import RawDataHandler from './raw-data-handler';
import type { VCObserverEntry, ViewportEntryData } from './types';

jest.mock('./viewport-observer');
jest.mock('./window-event-observer');
jest.mock('./metric-calculator/fy25_03');
jest.mock('./metric-calculator/fy26_04');
jest.mock('./metric-calculator/vc-next');
jest.mock('./raw-data-handler');
jest.mock('./get-element-name');
jest.mock('../../interaction-metrics');
jest.mock('../../config');
jest.mock('../../ssr');
jest.mock('../vc-observer/observers/ssr-placeholders');

const DONE_MARK = 1500;

const getSSREntries = (calculate: jest.Mock) =>
	(calculate.mock.calls[0][0].orderedEntries as VCObserverEntry[])
		.map(({ time, data }) => ({ time, elementName: (data as ViewportEntryData).elementName }))
		.filter(({ elementName }) => elementName.startsWith('SSR'));

describe('VCObserverNew getVCResult with streamed SSR regions', () => {
	let rawResult: RevisionPayloadEntry;

	beforeEach(() => {
		jest.clearAllMocks();
		(isVCRevisionEnabled as jest.Mock).mockImplementation(
			(revision: string) => revision === 'fy26.04' || revision === 'next',
		);
		(getSSRShellTime as jest.Mock).mockReturnValue(300);
		Object.defineProperty(performance, 'getEntriesByName', {
			configurable: true,
			value: (name: string) => (name === 'first-contentful-paint' ? [{ startTime: 310 }] : []),
		});
		(VCCalculator_FY26_04.prototype.calculate as jest.Mock).mockResolvedValue(null);
		(VCCalculator_Next.prototype.calculate as jest.Mock).mockResolvedValue(null);
		rawResult = { revision: 'raw-handler', clean: true, 'metric:vc90': null, rawData: {} };
		(RawDataHandler as unknown as jest.Mock).mockImplementation(() => ({
			getRawData: jest.fn().mockResolvedValue(rawResult),
		}));
		window.__SSR_STREAMED_REGIONS__ = {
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
		};
	});

	afterEach(() => {
		delete window.__SSR_STREAMED_REGIONS__;
		delete (performance as Partial<Performance>).getEntriesByName;
	});

	const getVCResult = ({ includeSSRInV3 = true, stop = 3000 } = {}) =>
		new VCObserverNew({}).getVCResult({
			start: 0,
			stop,
			ssr: DONE_MARK,
			includeSSRInV3,
			interactionType: 'page_load',
			isPageVisible: true,
		});

	it('credits the shell and regions at their paint times in the next revision only', async () => {
		passGate('platform_ufo_ssr_streamed_regions');

		await getVCResult();

		expect(getSSREntries(VCCalculator_FY26_04.prototype.calculate as jest.Mock)).toEqual([
			{ time: DONE_MARK, elementName: 'SSR' },
		]);
		expect(getSSREntries(VCCalculator_Next.prototype.calculate as jest.Mock)).toEqual([
			{ time: 310, elementName: 'SSR' },
			{ time: 520, elementName: 'SSR:stream:S:0' },
		]);
		expect(rawResult.rawData?.ssrStream).toEqual({
			sh: 310,
			reg: [{ t: 520, r: [200, 100, 1000, 800] }],
		});
	});

	it('keeps the single SSR entry at the done mark with the gate off', async () => {
		failGate('platform_ufo_ssr_streamed_regions');

		await getVCResult();

		expect(getSSREntries(VCCalculator_Next.prototype.calculate as jest.Mock)).toEqual([
			{ time: DONE_MARK, elementName: 'SSR' },
		]);
		expect(rawResult.rawData?.ssrStream).toBeUndefined();
	});

	it('keeps the single SSR entry when the streamed timeline is incomplete', async () => {
		passGate('platform_ufo_ssr_streamed_regions');
		window.__SSR_STREAMED_REGIONS__!.installedAt = 400;

		await getVCResult();

		expect(getSSREntries(VCCalculator_Next.prototype.calculate as jest.Mock)).toEqual([
			{ time: DONE_MARK, elementName: 'SSR' },
		]);
		expect(rawResult.rawData?.ssrStream).toBeUndefined();
	});

	it('adds no SSR entries to the next revision when the product leaves SSR out of it', async () => {
		passGate('platform_ufo_ssr_streamed_regions');

		await getVCResult({ includeSSRInV3: false });

		expect(getSSREntries(VCCalculator_Next.prototype.calculate as jest.Mock)).toEqual([]);
		expect(rawResult.rawData?.ssrStream).toEqual({
			sh: 310,
			reg: [{ t: 520, r: [200, 100, 1000, 800] }],
		});
	});

	it('keeps regions that paint after the interaction stops out of both the next revision and the raw data', async () => {
		passGate('platform_ufo_ssr_streamed_regions');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		window.__SSR_STREAMED_REGIONS__!.regions[0].paintTime = 2500;

		await getVCResult({ stop: 2000 });

		expect(getSSREntries(VCCalculator_Next.prototype.calculate as jest.Mock)).toEqual([
			{ time: 310, elementName: 'SSR' },
		]);
		expect(rawResult.rawData?.ssrStream).toEqual({ sh: 310, reg: [] });
	});
});
