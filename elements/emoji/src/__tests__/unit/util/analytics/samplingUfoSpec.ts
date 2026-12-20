import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { clearSampled as clearSampledSource } from '../../../../util/analytics/clearSampled';
import { isExperienceSampled as isExperienceSampledSource } from '../../../../util/analytics/isExperienceSampled';
import {
	clearSampled,
	isExperienceSampled,
	ufoExperiencesSampled,
	withSampling,
} from '../../../../util/analytics/samplingUfo';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import { withSampling as withSamplingSource } from '../../../../util/analytics/withSampling';

const EXPERIENCE_ID = 'with-sampling-spec';

const config = {
	type: ExperienceTypes.Operation,
	performanceType: ExperiencePerformanceTypes.Custom,
};

/**
 * Creates a real UFO experience whose state-changing methods are stubbed, so the tests only
 * observe what the sampling wrapper forwards and never push events to the UFO event stream.
 */
const createExperience = (instanceId: string | null = 'instance-1') => {
	const experience = new UFOExperience(EXPERIENCE_ID, config, instanceId);
	const spies = {
		start: jest.spyOn(experience, 'start').mockResolvedValue(undefined),
		success: jest.spyOn(experience, 'success').mockResolvedValue(true),
		failure: jest.spyOn(experience, 'failure').mockResolvedValue(true),
		abort: jest.spyOn(experience, 'abort').mockResolvedValue(true),
		addMetadata: jest.spyOn(experience, 'addMetadata').mockImplementation(() => {}),
		mark: jest.spyOn(experience, 'mark').mockImplementation(() => {}),
		markFMP: jest.spyOn(experience, 'markFMP').mockImplementation(() => {}),
		markInlineResponse: jest.spyOn(experience, 'markInlineResponse').mockImplementation(() => {}),
	};
	return { experience, spies };
};

const sample = () => true;
const doNotSample = () => false;

describe('samplingUfo', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	describe('ufoExperiencesSampled', () => {
		it('starts out without any sampling records', () => {
			expect(ufoExperiencesSampled).toStrictEqual({});
		});

		it('is the store that withSampling records its sampling decisions in', async () => {
			const experience = new UFOExperience(
				'sampling-ufo-spec',
				{ type: ExperienceTypes.Operation, performanceType: ExperiencePerformanceTypes.Custom },
				'instance-1',
			);
			jest.spyOn(experience, 'start').mockResolvedValue(undefined);

			await withSampling(experience).start({ samplingRate: 1 });

			expect(ufoExperiencesSampled).toStrictEqual({
				'sampling-ufo-spec': { sampled: true, sampledInstance: { 'instance-1': true } },
			});
		});

		it('is the store that clearSampled empties', () => {
			ufoExperiencesSampled['sampling-ufo-spec'] = { sampled: true, sampledInstance: {} };

			clearSampled();

			expect(ufoExperiencesSampled).toStrictEqual({});
		});
	});

	describe('deprecated re-exports', () => {
		it('re-exports clearSampled', () => {
			expect(clearSampled).toBe(clearSampledSource);
		});

		it('re-exports isExperienceSampled', () => {
			expect(isExperienceSampled).toBe(isExperienceSampledSource);
		});

		it('re-exports withSampling', () => {
			expect(withSampling).toBe(withSamplingSource);
		});
	});
});

describe('clearSampled', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	it('removes every sampling record', () => {
		ufoExperiencesSampled['emoji-rendered'] = {
			sampled: true,
			sampledInstance: { '1f600': true, '1f44d': false },
		};
		ufoExperiencesSampled['emoji-resource-fetched'] = { sampled: false, sampledInstance: {} };

		clearSampled();

		expect(ufoExperiencesSampled).toStrictEqual({});
	});

	it('empties the shared record store in place rather than replacing it', () => {
		const storeBeforeClear = ufoExperiencesSampled;
		ufoExperiencesSampled['emoji-rendered'] = { sampled: true, sampledInstance: {} };

		clearSampled();

		expect(ufoExperiencesSampled).toBe(storeBeforeClear);
		expect(Object.keys(storeBeforeClear)).toHaveLength(0);
	});

	it('does nothing when there are no sampling records', () => {
		expect(() => clearSampled()).not.toThrow();
		expect(ufoExperiencesSampled).toStrictEqual({});
	});

	it('forgets which instances were sampled, so they stop reporting until they are started again', async () => {
		const experience = new UFOExperience(
			'clear-sampled-spec',
			{ type: ExperienceTypes.Operation, performanceType: ExperiencePerformanceTypes.Custom },
			'instance-1',
		);
		const startSpy = jest.spyOn(experience, 'start').mockResolvedValue(undefined);
		const successSpy = jest.spyOn(experience, 'success').mockResolvedValue(true);
		await withSampling(experience).start({ samplingRate: 1 });

		clearSampled();
		await withSampling(experience).success();

		expect(successSpy).not.toHaveBeenCalled();

		await withSampling(experience).start({ samplingRate: 1 });
		await withSampling(experience).success();

		expect(startSpy).toHaveBeenCalledTimes(2);
		expect(successSpy).toHaveBeenCalledTimes(1);
	});
});

describe('isExperienceSampled', () => {
	let randomSpy: jest.SpyInstance<number, []>;

	beforeEach(() => {
		randomSpy = jest.spyOn(Math, 'random');
	});

	afterEach(() => {
		randomSpy.mockRestore();
	});

	it('always samples at a rate of 1 without rolling the dice', () => {
		randomSpy.mockReturnValue(0.999);

		expect(isExperienceSampled(1)).toBe(true);
		expect(randomSpy).not.toHaveBeenCalled();
	});

	it('never samples at a rate of 0 without rolling the dice', () => {
		randomSpy.mockReturnValue(0);

		expect(isExperienceSampled(0)).toBe(false);
		expect(randomSpy).not.toHaveBeenCalled();
	});

	describe('at a rate of 1 in 2', () => {
		it.each([
			[0, true],
			[0.25, true],
			[0.5, true],
			[0.51, false],
			[0.99, false],
		])('with a random value of %s resolves to %s', (random, expected) => {
			randomSpy.mockReturnValue(random);

			expect(isExperienceSampled(2)).toBe(expected);
		});
	});

	describe('at a rate of 1 in 100', () => {
		it.each([
			[0.005, true],
			[0.01, true],
			[0.011, false],
			[0.5, false],
		])('with a random value of %s resolves to %s', (random, expected) => {
			randomSpy.mockReturnValue(random);

			expect(isExperienceSampled(100)).toBe(expected);
		});
	});

	it('rolls the dice once per call', () => {
		randomSpy.mockReturnValue(0.9);

		isExperienceSampled(10);

		expect(randomSpy).toHaveBeenCalledTimes(1);
	});

	it('re-evaluates on every call rather than remembering a previous result', () => {
		randomSpy.mockReturnValueOnce(0.9).mockReturnValueOnce(0.1);

		expect(isExperienceSampled(2)).toBe(false);
		expect(isExperienceSampled(2)).toBe(true);
	});
});

describe('withSampling', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	describe('wrapping an experience', () => {
		it('registers an unsampled record for the experience id', () => {
			const { experience } = createExperience();

			withSampling(experience);

			expect(ufoExperiencesSampled[EXPERIENCE_ID]).toStrictEqual({
				sampled: false,
				sampledInstance: {},
			});
		});

		it('does not start the experience just by wrapping it', () => {
			const { experience, spies } = createExperience();

			withSampling(experience);

			expect(spies.start).not.toHaveBeenCalled();
		});

		it('keeps the sampling record of an experience that is wrapped again', async () => {
			const { experience } = createExperience();
			await withSampling(experience).start({ samplingRate: 1 });

			withSampling(experience);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(ufoExperiencesSampled[EXPERIENCE_ID].sampledInstance['instance-1']).toBe(true);
		});

		it('exposes the identifying properties of the wrapped experience', () => {
			const { experience } = createExperience('instance-42');

			const sampledExperience = withSampling(experience);

			expect(sampledExperience.id).toBe(EXPERIENCE_ID);
			expect(sampledExperience.instanceId).toBe('instance-42');
		});
	});

	describe('start', () => {
		it('starts a sampled experience with the given start time', async () => {
			const { experience, spies } = createExperience();

			await withSampling(experience).start({ samplingRate: 1, startTime: 1234 });

			expect(spies.start).toHaveBeenCalledTimes(1);
			expect(spies.start).toHaveBeenCalledWith(1234);
		});

		it('starts a sampled experience without a start time when none is given', async () => {
			const { experience, spies } = createExperience();

			await withSampling(experience).start({ samplingRate: 1 });

			expect(spies.start).toHaveBeenCalledWith(undefined);
		});

		it('records a sampled instance as sampled', async () => {
			const { experience } = createExperience('instance-a');

			await withSampling(experience).start({ samplingRate: 1 });

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(ufoExperiencesSampled[EXPERIENCE_ID].sampledInstance).toStrictEqual({
				'instance-a': true,
			});
		});

		it('does not start an experience that is not sampled and records the instance as unsampled', async () => {
			const { experience, spies } = createExperience('instance-a');

			await withSampling(experience).start({ samplingRate: 0 });

			expect(spies.start).not.toHaveBeenCalled();
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(ufoExperiencesSampled[EXPERIENCE_ID].sampledInstance).toStrictEqual({
				'instance-a': false,
			});
		});

		it('asks a custom sampling function with the sampling rate', async () => {
			const { experience } = createExperience();
			const samplingFunc = jest.fn().mockReturnValue(true);

			await withSampling(experience).start({ samplingRate: 25, samplingFunc });

			expect(samplingFunc).toHaveBeenCalledTimes(1);
			expect(samplingFunc).toHaveBeenCalledWith(25);
		});

		it('lets a custom sampling function override what the rate alone would decide', async () => {
			const sampledByFunc = createExperience('instance-a');
			const rejectedByFunc = createExperience('instance-b');

			await withSampling(sampledByFunc.experience).start({ samplingRate: 0, samplingFunc: sample });
			await withSampling(rejectedByFunc.experience).start({
				samplingRate: 1,
				samplingFunc: doNotSample,
			});

			expect(sampledByFunc.spies.start).toHaveBeenCalledTimes(1);
			expect(rejectedByFunc.spies.start).not.toHaveBeenCalled();
		});

		describe('with the default random sampling', () => {
			it('starts the experience when the random roll falls within the rate', async () => {
				jest.spyOn(Math, 'random').mockReturnValue(0.1);
				const { experience, spies } = createExperience();

				await withSampling(experience).start({ samplingRate: 2 });

				expect(spies.start).toHaveBeenCalledTimes(1);
			});

			it('does not start the experience when the random roll falls outside the rate', async () => {
				jest.spyOn(Math, 'random').mockReturnValue(0.9);
				const { experience, spies } = createExperience();

				await withSampling(experience).start({ samplingRate: 2 });

				expect(spies.start).not.toHaveBeenCalled();
			});
		});

		it('does not start or re-sample an instance that has already been sampled', async () => {
			const { experience, spies } = createExperience();
			const samplingFunc = jest.fn().mockReturnValue(true);
			await withSampling(experience).start({ samplingRate: 1 });

			await withSampling(experience).start({ samplingRate: 1, samplingFunc });

			expect(spies.start).toHaveBeenCalledTimes(1);
			expect(samplingFunc).not.toHaveBeenCalled();
		});

		it('gives an instance that was not sampled another chance on the next start', async () => {
			const { experience, spies } = createExperience();
			await withSampling(experience).start({ samplingRate: 2, samplingFunc: doNotSample });

			await withSampling(experience).start({ samplingRate: 2, samplingFunc: sample });

			expect(spies.start).toHaveBeenCalledTimes(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(ufoExperiencesSampled[EXPERIENCE_ID].sampledInstance['instance-1']).toBe(true);
		});

		it('samples each instance of the same experience independently', async () => {
			const first = createExperience('instance-a');
			const second = createExperience('instance-b');

			await withSampling(first.experience).start({ samplingRate: 2, samplingFunc: sample });
			await withSampling(second.experience).start({ samplingRate: 2, samplingFunc: doNotSample });

			expect(first.spies.start).toHaveBeenCalledTimes(1);
			expect(second.spies.start).not.toHaveBeenCalled();
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(ufoExperiencesSampled[EXPERIENCE_ID].sampledInstance).toStrictEqual({
				'instance-a': true,
				'instance-b': false,
			});
		});

		it('starts a sampled experience that has no instance id', async () => {
			const { experience, spies } = createExperience(null);

			await withSampling(experience).start({ samplingRate: 1, startTime: 99 });

			expect(spies.start).toHaveBeenCalledWith(99);
		});

		it('does not start an unsampled experience that has no instance id', async () => {
			const { experience, spies } = createExperience(null);

			await withSampling(experience).start({ samplingRate: 0 });

			expect(spies.start).not.toHaveBeenCalled();
			expect(ufoExperiencesSampled[EXPERIENCE_ID]).toStrictEqual({
				sampled: false,
				sampledInstance: {},
			});
		});
	});

	describe('for an instance that was sampled at start', () => {
		const startSampled = async () => {
			const created = createExperience();
			const sampledExperience = withSampling(created.experience);
			await sampledExperience.start({ samplingRate: 1 });
			return { ...created, sampledExperience };
		};

		it.each(['success', 'failure', 'abort'] as const)(
			'forwards %s with its config and resolves with the result of the experience',
			async (endState) => {
				const { sampledExperience, spies } = await startSampled();
				spies[endState].mockResolvedValue(false);
				const endStateConfig = { force: true, metadata: { reason: 'test' } };

				await expect(sampledExperience[endState](endStateConfig)).resolves.toBe(false);

				expect(spies[endState]).toHaveBeenCalledTimes(1);
				expect(spies[endState]).toHaveBeenCalledWith(endStateConfig);
			},
		);

		it('forwards an end state without a config', async () => {
			const { sampledExperience, spies } = await startSampled();

			await expect(sampledExperience.success()).resolves.toBe(true);

			expect(spies.success).toHaveBeenCalledWith(undefined);
		});

		it('forwards metadata', async () => {
			const { sampledExperience, spies } = await startSampled();

			sampledExperience.addMetadata({ source: 'picker' });

			expect(spies.addMetadata).toHaveBeenCalledWith({ source: 'picker' });
		});

		it('forwards a named mark with its timestamp', async () => {
			const { sampledExperience, spies } = await startSampled();

			sampledExperience.mark('emoji-onload_start', 500);

			expect(spies.mark).toHaveBeenCalledWith('emoji-onload_start', 500);
		});

		it('forwards the FMP mark with its timestamp', async () => {
			const { sampledExperience, spies } = await startSampled();

			sampledExperience.markFMP(600);

			expect(spies.markFMP).toHaveBeenCalledWith(600);
		});

		it('forwards the inline response mark with its timestamp', async () => {
			const { sampledExperience, spies } = await startSampled();

			sampledExperience.markInlineResponse(700);

			expect(spies.markInlineResponse).toHaveBeenCalledWith(700);
		});

		it('forwards calls made through a different wrapper of the same instance', async () => {
			const { experience, spies } = await startSampled();

			await withSampling(experience).success();

			expect(spies.success).toHaveBeenCalledTimes(1);
		});

		it('does not forward calls for another instance that was never started', async () => {
			await startSampled();
			const other = createExperience('instance-never-started');

			await expect(withSampling(other.experience).success()).resolves.toBeNull();

			expect(other.spies.success).not.toHaveBeenCalled();
		});
	});

	describe.each([
		['was not sampled at start', 'instance-1' as string | null, true],
		['was never started', 'instance-1' as string | null, false],
		['has no instance id and was not sampled at start', null, true],
	])('for an experience that %s', (_description, instanceId, startUnsampled) => {
		const createUnsampled = async () => {
			const created = createExperience(instanceId);
			const sampledExperience = withSampling(created.experience);
			if (startUnsampled) {
				await sampledExperience.start({ samplingRate: 0 });
			}
			return { ...created, sampledExperience };
		};

		it.each(['success', 'failure', 'abort'] as const)(
			'ignores %s and resolves with null',
			async (endState) => {
				const { sampledExperience, spies } = await createUnsampled();

				await expect(sampledExperience[endState]({ force: true })).resolves.toBeNull();

				expect(spies[endState]).not.toHaveBeenCalled();
			},
		);

		it('ignores metadata and marks', async () => {
			const { sampledExperience, spies } = await createUnsampled();

			expect(sampledExperience.addMetadata({ source: 'picker' })).toBeUndefined();
			expect(sampledExperience.mark('emoji-onload_start', 500)).toBeUndefined();
			expect(sampledExperience.markFMP(600)).toBeUndefined();
			expect(sampledExperience.markInlineResponse(700)).toBeUndefined();

			expect(spies.addMetadata).not.toHaveBeenCalled();
			expect(spies.mark).not.toHaveBeenCalled();
			expect(spies.markFMP).not.toHaveBeenCalled();
			expect(spies.markInlineResponse).not.toHaveBeenCalled();
		});
	});
});

describe('Sampling UFO experience', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	test('start UFO Experience with sampling rate 1 should start successfully', () => {
		const experience = ufoExperiences['emoji-rendered'].getInstance('test-1');

		const startSpy = jest.spyOn(experience, 'start');

		withSampling(experience).start({ samplingRate: 1 });

		expect(startSpy).toHaveBeenCalled();
	});

	test('sampling rate 0 with UFO Experience should not start experience', () => {
		const experience = ufoExperiences['emoji-rendered'].getInstance('test-2');

		const startSpy = jest.spyOn(experience, 'start');

		withSampling(experience).start({ samplingRate: 0 });

		expect(startSpy).not.toHaveBeenCalled();
	});

	test('sampling rate -1 with UFO Experience should start experience', () => {
		const experience = ufoExperiences['emoji-rendered'].getInstance('test-3');

		const startSpy = jest.spyOn(experience, 'start');

		withSampling(experience).start({ samplingRate: -1 });

		expect(startSpy).toHaveBeenCalled();
	});

	test('sampling rate should not be override if same instance has already started with UFO Experience', () => {
		const experience = ufoExperiences['emoji-rendered'].getInstance('test-5');

		const startSpy = jest.spyOn(experience, 'start');
		withSampling(experience).start({ samplingRate: 1 });
		withSampling(experience).start({
			samplingRate: 0.2,
			samplingFunc: () => true,
		});

		// should only start with the first one
		expect(startSpy).toHaveBeenCalledTimes(1);
	});

	test('sampling rate 0.5 with start UFO Experience should not start 50% of instances', () => {
		const experience = ufoExperiences['emoji-rendered'];
		const instances1 = experience.getInstance('test-10');
		const instances2 = experience.getInstance('test-11');
		const instances3 = experience.getInstance('test-12');
		const instances4 = experience.getInstance('test-13');

		const startSpy1 = jest.spyOn(instances1, 'start');
		const startSpy2 = jest.spyOn(instances2, 'start');
		const startSpy3 = jest.spyOn(instances3, 'start');
		const startSpy4 = jest.spyOn(instances4, 'start');
		const successSpy1 = jest.spyOn(instances1, 'success');
		const successSpy2 = jest.spyOn(instances2, 'success');
		const successSpy3 = jest.spyOn(instances3, 'success');
		const successSpy4 = jest.spyOn(instances4, 'success');

		// make sampling func to return true/false to mimic 50% chance
		withSampling(instances1).start({
			samplingRate: 0.5,
			samplingFunc: () => true,
		});
		withSampling(instances2).start({
			samplingRate: 0.5,
			samplingFunc: () => false,
		});
		withSampling(instances3).start({
			samplingRate: 0.5,
			samplingFunc: () => true,
		});
		withSampling(instances4).start({
			samplingRate: 0.5,
			samplingFunc: () => false,
		});

		withSampling(instances1).success();
		withSampling(instances2).success();
		withSampling(instances3).success();
		withSampling(instances4).success();

		expect(startSpy1).toHaveBeenCalled();
		expect(startSpy2).not.toHaveBeenCalled();
		expect(startSpy3).toHaveBeenCalled();
		expect(startSpy4).not.toHaveBeenCalled();

		// not sampled experience should ignore success call
		expect(successSpy1).toHaveBeenCalled();
		expect(successSpy2).not.toHaveBeenCalled();
		expect(successSpy3).toHaveBeenCalled();
		expect(successSpy4).not.toHaveBeenCalled();
	});
});
