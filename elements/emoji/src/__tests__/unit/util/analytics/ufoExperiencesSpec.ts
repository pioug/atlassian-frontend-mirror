import { ConcurrentExperience } from '@atlaskit/ufo/concurrent-experience';
import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { hasUfoMarked as hasUfoMarkedSource } from '../../../../util/analytics/hasUfoMarked';
import { sampledUfoEmojiResourceFetched as sampledUfoEmojiResourceFetchedSource } from '../../../../util/analytics/sampledUfoEmojiResourceFetched';
import { sampledUfoRenderedEmoji as sampledUfoRenderedEmojiSource } from '../../../../util/analytics/sampledUfoRenderedEmoji';
import {
	hasUfoMarked,
	sampledUfoEmojiResourceFetched,
	sampledUfoRenderedEmoji,
	ufoExperiences,
} from '../../../../util/analytics/ufoExperiences';

describe('ufoExperiences', () => {
	it('defines exactly the six emoji experiences', () => {
		expect(Object.keys(ufoExperiences).sort()).toStrictEqual([
			'emoji-picker-opened',
			'emoji-rendered',
			'emoji-resource-fetched',
			'emoji-searched',
			'emoji-selection-recorded',
			'emoji-uploaded',
		]);
	});

	describe('concurrent experiences', () => {
		it.each(['emoji-rendered', 'emoji-resource-fetched'] as const)(
			'%s hands out one experience per instance id, named after the experience',
			(name) => {
				const experience = ufoExperiences[name];
				const instanceId = `ufo-experiences-spec-${name}`;

				expect(experience).toBeInstanceOf(ConcurrentExperience);
				expect(experience.experienceId).toBe(name);

				const instance = experience.getInstance(instanceId);

				expect(instance).toBeInstanceOf(UFOExperience);
				expect(instance.id).toBe(name);
				expect(instance.instanceId).toBe(instanceId);
				expect(experience.getInstance(instanceId)).toBe(instance);
				expect(experience.getInstance(`${instanceId}-other`)).not.toBe(instance);
			},
		);

		it('emoji-rendered is a custom operation of the emoji component', () => {
			expect(ufoExperiences['emoji-rendered'].config).toMatchObject({
				platform: { component: 'emoji' },
				type: ExperienceTypes.Operation,
				performanceType: ExperiencePerformanceTypes.Custom,
			});
		});

		it('emoji-rendered reports the fmp, metadata, media, mount and onload timings', () => {
			expect(ufoExperiences['emoji-rendered'].config.timings).toStrictEqual([
				{ key: 'fmp', endMark: 'fmp' },
				{
					key: 'emoji-metadata',
					component: 'resourced-emoji',
					startMark: 'emoji-metadata_start',
					endMark: 'emoji-metadata_end',
				},
				{
					key: 'emoji-media',
					component: 'caching-emoji',
					startMark: 'emoji-media_start',
					endMark: 'emoji-media_end',
				},
				{ key: 'emoji-mount', component: 'emoji', endMark: 'emoji-mount_end' },
				{ key: 'emoji-onload', startMark: 'emoji-onload_start', endMark: 'emoji-onload_end' },
			]);
		});

		it('passes the timings on to the emoji-rendered instances', () => {
			const instance = ufoExperiences['emoji-rendered'].getInstance('ufo-experiences-spec-timings');

			expect(instance.timings.map((timing) => timing.key)).toStrictEqual([
				'fmp',
				'emoji-metadata',
				'emoji-media',
				'emoji-mount',
				'emoji-onload',
			]);
		});

		it('emoji-resource-fetched is a page segment load of the emoji provider', () => {
			expect(ufoExperiences['emoji-resource-fetched'].config).toStrictEqual({
				platform: { component: 'emoji-provider' },
				type: ExperienceTypes.Load,
				performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
			});
		});
	});

	describe('single experiences', () => {
		it.each([
			[
				'emoji-picker-opened',
				'emoji-picker',
				ExperienceTypes.Load,
				ExperiencePerformanceTypes.PageSegmentLoad,
			],
			[
				'emoji-selection-recorded',
				'emoji-provider',
				ExperienceTypes.Experience,
				ExperiencePerformanceTypes.InlineResult,
			],
			[
				'emoji-uploaded',
				'emoji-picker',
				ExperienceTypes.Experience,
				ExperiencePerformanceTypes.InlineResult,
			],
			[
				'emoji-searched',
				'emoji-picker',
				ExperienceTypes.Experience,
				ExperiencePerformanceTypes.InlineResult,
			],
		] as const)(
			'%s is a single experience of the %s component',
			(name, component, type, performanceType) => {
				const experience = ufoExperiences[name];

				expect(experience).toBeInstanceOf(UFOExperience);
				expect(experience.id).toBe(name);
				expect(experience.instanceId).toBeNull();
				expect(experience.type).toBe(type);
				expect(experience.performanceType).toBe(performanceType);
				expect(experience.config.platform).toStrictEqual({ component });
			},
		);
	});

	describe('deprecated re-exports', () => {
		it('re-exports sampledUfoRenderedEmoji', () => {
			expect(sampledUfoRenderedEmoji).toBe(sampledUfoRenderedEmojiSource);
		});

		it('re-exports hasUfoMarked', () => {
			expect(hasUfoMarked).toBe(hasUfoMarkedSource);
		});

		it('re-exports sampledUfoEmojiResourceFetched', () => {
			expect(sampledUfoEmojiResourceFetched).toBe(sampledUfoEmojiResourceFetchedSource);
		});
	});
});
