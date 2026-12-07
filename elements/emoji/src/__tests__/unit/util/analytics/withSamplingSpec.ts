import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { clearSampled } from '../../../../util/analytics/clearSampled';
import { ufoExperiencesSampled } from '../../../../util/analytics/samplingUfo';
import { withSampling } from '../../../../util/analytics/withSampling';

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

			expect(ufoExperiencesSampled[EXPERIENCE_ID].sampledInstance).toStrictEqual({
				'instance-a': true,
			});
		});

		it('does not start an experience that is not sampled and records the instance as unsampled', async () => {
			const { experience, spies } = createExperience('instance-a');

			await withSampling(experience).start({ samplingRate: 0 });

			expect(spies.start).not.toHaveBeenCalled();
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
			expect(ufoExperiencesSampled[EXPERIENCE_ID].sampledInstance['instance-1']).toBe(true);
		});

		it('samples each instance of the same experience independently', async () => {
			const first = createExperience('instance-a');
			const second = createExperience('instance-b');

			await withSampling(first.experience).start({ samplingRate: 2, samplingFunc: sample });
			await withSampling(second.experience).start({ samplingRate: 2, samplingFunc: doNotSample });

			expect(first.spies.start).toHaveBeenCalledTimes(1);
			expect(second.spies.start).not.toHaveBeenCalled();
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
