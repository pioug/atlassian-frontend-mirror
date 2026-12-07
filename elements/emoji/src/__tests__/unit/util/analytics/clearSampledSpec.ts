import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { clearSampled } from '../../../../util/analytics/clearSampled';
import { ufoExperiencesSampled } from '../../../../util/analytics/samplingUfo';
import { withSampling } from '../../../../util/analytics/withSampling';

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
