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
import { withSampling as withSamplingSource } from '../../../../util/analytics/withSampling';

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
