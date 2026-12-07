import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { clearSampled } from '../../../../util/analytics/clearSampled';
import { hasUfoMarked } from '../../../../util/analytics/hasUfoMarked';
import { withSampling } from '../../../../util/analytics/withSampling';

const createStartedExperience = async () => {
	const experience = new UFOExperience(
		'has-ufo-marked-spec',
		{ type: ExperienceTypes.Operation, performanceType: ExperiencePerformanceTypes.Custom },
		'instance-1',
	);
	await experience.start();
	return experience;
};

describe('hasUfoMarked', () => {
	afterEach(() => {
		clearSampled();
	});

	it('is false for an experience that has no marks', async () => {
		const experience = await createStartedExperience();

		expect(hasUfoMarked(experience, 'emoji-onload_start')).toBe(false);
	});

	it('is true once the experience has been marked with that name', async () => {
		const experience = await createStartedExperience();

		experience.mark('emoji-onload_start');

		expect(hasUfoMarked(experience, 'emoji-onload_start')).toBe(true);
	});

	it('is false for a name that differs from the existing marks', async () => {
		const experience = await createStartedExperience();

		experience.mark('emoji-onload_start');

		expect(hasUfoMarked(experience, 'emoji-onload_end')).toBe(false);
		expect(hasUfoMarked(experience, 'emoji-onload')).toBe(false);
	});

	it('finds a mark among several marks', async () => {
		const experience = await createStartedExperience();

		experience.mark('emoji-metadata_start');
		experience.mark('emoji-metadata_end');
		experience.mark('emoji-mount_end');

		expect(hasUfoMarked(experience, 'emoji-metadata_end')).toBe(true);
	});

	it('finds the FMP mark by its "fmp" name', async () => {
		const experience = await createStartedExperience();

		expect(hasUfoMarked(experience, 'fmp')).toBe(false);

		experience.markFMP();

		expect(hasUfoMarked(experience, 'fmp')).toBe(true);
	});

	it('reads the marks of an experience wrapped with sampling', async () => {
		const experience = await createStartedExperience();
		experience.mark('emoji-mount_end');

		const sampledExperience = withSampling(experience);

		expect(hasUfoMarked(sampledExperience, 'emoji-mount_end')).toBe(true);
		expect(hasUfoMarked(sampledExperience, 'emoji-onload_end')).toBe(false);
	});
});
