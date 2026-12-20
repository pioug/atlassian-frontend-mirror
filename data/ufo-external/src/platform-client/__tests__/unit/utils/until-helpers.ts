import { UFOExperience } from '../../../core/experience/experience';
import { UFOExperienceState } from '../../../core/experience/experience-state';
import {
	ExperiencePerformanceTypes,
	ExperienceTypes,
} from '../../../core/experience/experience-types';
import { untilAll } from '../../../utils/until-helpers';

describe('untilAll helper', () => {
	test('untilAll with 1 success experience', async () => {
		const experience = new UFOExperience('test', {
			type: ExperienceTypes.Load,
			performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
		});
		experience.start();
		experience.success();

		const until = untilAll([{ experience }])();
		const data = await experience.exportData();
		const res = until(data);
		expect(res.done).toBe(true);
		expect(res.state).toBe(UFOExperienceState.SUCCEEDED);
	});

	test('untilAll with 1 failed experience', async () => {
		const experience = new UFOExperience('test', {
			type: ExperienceTypes.Load,
			performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
		});
		experience.start();
		experience.failure();

		const until = untilAll([{ experience }])();
		const data = await experience.exportData();
		const res = until(data);
		expect(res.done).toBe(true);
		expect(res.state).toBe(UFOExperienceState.FAILED);
	});

	test('untilAll with 2 success experience', async () => {
		const experiences = [
			new UFOExperience('test1', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
			new UFOExperience('test2', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
		];
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].success();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].success();

		const until = untilAll(experiences.map((experience) => ({ experience })))();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data1 = await experiences[0].exportData();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data2 = await experiences[1].exportData();
		const res1 = until(data1);
		const res2 = until(data2);
		expect(res1.done).toBe(false);
		expect(res1.state).toBe(undefined);
		expect(res2.done).toBe(true);
		expect(res2.state).toBe(UFOExperienceState.SUCCEEDED);
	});

	test('untilAll with 1 success 1 failure experience', async () => {
		const experiences = [
			new UFOExperience('test1', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
			new UFOExperience('test2', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
		];
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].success();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].failure();

		const until = untilAll(experiences.map((experience) => ({ experience })))();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data1 = await experiences[0].exportData();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data2 = await experiences[1].exportData();
		const res1 = until(data1);
		const res2 = until(data2);
		expect(res1.done).toBe(false);
		expect(res1.state).toBe(undefined);
		expect(res2.done).toBe(true);
		expect(res2.state).toBe(UFOExperienceState.FAILED);
	});

	test('untilAll with 1 failure 1 success experience', async () => {
		const experiences = [
			new UFOExperience('test1', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
			new UFOExperience('test2', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
		];
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].failure();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].success();

		const until = untilAll(experiences.map((experience) => ({ experience })))();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data1 = await experiences[0].exportData();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data2 = await experiences[1].exportData();
		const res1 = until(data1);
		const res2 = until(data2);
		expect(res1.done).toBe(true);
		expect(res1.state).toBe(UFOExperienceState.FAILED);
		expect(res2.done).toBe(false);
		expect(res2.state).toBe(undefined);
	});

	test('untilAll with 1 failure 1 success experience', async () => {
		const experiences = [
			new UFOExperience('test1', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
			new UFOExperience('test2', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
		];
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].failure();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].success();

		const until = untilAll(experiences.map((experience) => ({ experience })))();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data1 = await experiences[0].exportData();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const data2 = await experiences[1].exportData();
		const res1 = until(data1);
		const res2 = until(data2);
		expect(res1.done).toBe(true);
		expect(res1.state).toBe(UFOExperienceState.FAILED);
		expect(res2.done).toBe(false);
		expect(res2.state).toBe(undefined);
	});

	test('untilAll should ignore failures from unrelated experiences', async () => {
		const experiences = [
			new UFOExperience('child1', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
			new UFOExperience('child2', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
		];
		const unrelated = new UFOExperience('unrelated', {
			type: ExperienceTypes.Load,
			performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
		});

		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].start();
		unrelated.start();
		unrelated.failure();

		const until = untilAll(experiences.map((experience) => ({ experience })))();
		const unrelatedData = await unrelated.exportData();

		// An unrelated experience failing should NOT cause untilAll to complete
		const res = until(unrelatedData);
		expect(res.done).toBe(false);
	});

	test('untilAll should still propagate failures from actual dependencies', async () => {
		const experiences = [
			new UFOExperience('dep1', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
			new UFOExperience('dep2', {
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			}),
		];

		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[1].start();
		// @ts-expect-error - TS2532 - Value may be undefined.
		experiences[0].failure();

		const until = untilAll(experiences.map((experience) => ({ experience })))();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const dep1Data = await experiences[0].exportData();

		// A dependency failing SHOULD still cause untilAll to complete with FAILED
		const res = until(dep1Data);
		expect(res.done).toBe(true);
		expect(res.state).toBe(UFOExperienceState.FAILED);
	});
});
