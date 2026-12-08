import { renderHook } from '@testing-library/react';

import { ConcurrentExperience } from '@atlaskit/ufo/concurrent-experience';
import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { ProviderTypes } from '../../../../types';
import { hasUfoMarked as hasUfoMarkedSource } from '../../../../util/analytics/hasUfoMarked';
import { sampledUfoEmojiResourceFetched as sampledUfoEmojiResourceFetchedSource } from '../../../../util/analytics/sampledUfoEmojiResourceFetched';
import { sampledUfoRenderedEmoji as sampledUfoRenderedEmojiSource } from '../../../../util/analytics/sampledUfoRenderedEmoji';
import { clearSampled, withSampling } from '../../../../util/analytics/samplingUfo';
import {
	hasUfoMarked,
	sampledUfoEmojiResourceFetched,
	sampledUfoRenderedEmoji,
	ufoExperiences,
} from '../../../../util/analytics/ufoExperiences';
import { useSampledUFOComponentExperience } from '../../../../util/analytics/useSampledUFOComponentExperience';

const createStartedExperience = async () => {
	const experience = new UFOExperience(
		'has-ufo-marked-spec',
		{ type: ExperienceTypes.Operation, performanceType: ExperiencePerformanceTypes.Custom },
		'instance-1',
	);
	await experience.start();
	return experience;
};

const fetchedInstance = (providerType: ProviderTypes) =>
	ufoExperiences['emoji-resource-fetched'].getInstance(providerType);

const renderedInstance = (instanceId: string) =>
	ufoExperiences['emoji-rendered'].getInstance(instanceId);

const SAMPLE_ALL = 1;
const SAMPLE_NONE = 0;

/**
 * Creates a real UFO experience instance whose state transitions are stubbed, so the tests only
 * observe what the hook asks of the experience.
 */
const createExperience = () => {
	const experience = new UFOExperience(
		'use-sampled-ufo-component-experience-spec',
		{ type: ExperienceTypes.Operation, performanceType: ExperiencePerformanceTypes.Custom },
		'instance-1',
	);
	const startSpy = jest.spyOn(experience, 'start').mockResolvedValue(undefined);
	const abortSpy = jest.spyOn(experience, 'abort').mockResolvedValue(true);
	return { experience, startSpy, abortSpy };
};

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

describe('sampledUfoEmojiResourceFetched', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	it.each([
		ProviderTypes.SITE,
		ProviderTypes.STANDARD,
		ProviderTypes.ATLASSIAN,
		ProviderTypes.UNKNOWN,
		ProviderTypes.SINGLE,
	])('wraps the emoji-resource-fetched instance of the %s provider', async (providerType) => {
		const startSpy = jest
			.spyOn(fetchedInstance(providerType), 'start')
			.mockResolvedValue(undefined);

		const sampledExperience = sampledUfoEmojiResourceFetched(providerType);
		await sampledExperience.start({ samplingRate: 1 });

		expect(sampledExperience.id).toBe('emoji-resource-fetched');
		expect(sampledExperience.instanceId).toBe(providerType);
		expect(startSpy).toHaveBeenCalledTimes(1);
	});

	it('keeps the provider types apart', async () => {
		const siteStartSpy = jest
			.spyOn(fetchedInstance(ProviderTypes.SITE), 'start')
			.mockResolvedValue(undefined);
		const standardStartSpy = jest
			.spyOn(fetchedInstance(ProviderTypes.STANDARD), 'start')
			.mockResolvedValue(undefined);

		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).start({ samplingRate: 1 });

		expect(siteStartSpy).toHaveBeenCalledTimes(1);
		expect(standardStartSpy).not.toHaveBeenCalled();
	});

	it('applies sampling: an unsampled fetch is neither started nor failed', async () => {
		const instance = fetchedInstance(ProviderTypes.SITE);
		const startSpy = jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const failureSpy = jest.spyOn(instance, 'failure').mockResolvedValue(true);

		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).start({ samplingRate: 0 });
		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).failure();

		expect(startSpy).not.toHaveBeenCalled();
		expect(failureSpy).not.toHaveBeenCalled();
	});

	it('shares the sampling decision between calls for the same provider', async () => {
		const instance = fetchedInstance(ProviderTypes.SITE);
		jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const failureSpy = jest.spyOn(instance, 'failure').mockResolvedValue(true);

		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).start({ samplingRate: 1 });
		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).failure({
			metadata: { reason: 'failed' },
		});

		expect(failureSpy).toHaveBeenCalledWith({ metadata: { reason: 'failed' } });
	});
});

describe('sampledUfoRenderedEmoji', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	it('wraps the emoji-rendered instance keyed by the emoji id', async () => {
		const startSpy = jest
			.spyOn(renderedInstance('rendered-spec-id'), 'start')
			.mockResolvedValue(undefined);

		const sampledExperience = sampledUfoRenderedEmoji({
			id: 'rendered-spec-id',
			shortName: ':rendered-spec:',
		});
		await sampledExperience.start({ samplingRate: 1 });

		expect(sampledExperience.id).toBe('emoji-rendered');
		expect(sampledExperience.instanceId).toBe('rendered-spec-id');
		expect(startSpy).toHaveBeenCalledTimes(1);
	});

	it.each([
		['missing', undefined],
		['empty', ''],
	])(
		'falls back to the instance keyed by the short name when the emoji id is %s',
		async (_description, id) => {
			const startSpy = jest
				.spyOn(renderedInstance(':rendered-spec-short-name:'), 'start')
				.mockResolvedValue(undefined);

			const sampledExperience = sampledUfoRenderedEmoji({
				id,
				shortName: ':rendered-spec-short-name:',
			});
			await sampledExperience.start({ samplingRate: 1 });

			expect(sampledExperience.instanceId).toBe(':rendered-spec-short-name:');
			expect(startSpy).toHaveBeenCalledTimes(1);
		},
	);

	it('prefers the emoji id over the short name', () => {
		const sampledExperience = sampledUfoRenderedEmoji({
			id: 'rendered-spec-preferred-id',
			shortName: ':rendered-spec-ignored:',
		});

		expect(sampledExperience.instanceId).toBe('rendered-spec-preferred-id');
	});

	it('applies sampling: an unsampled emoji is neither started nor completed', async () => {
		const instance = renderedInstance('rendered-spec-unsampled');
		const startSpy = jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const successSpy = jest.spyOn(instance, 'success').mockResolvedValue(true);
		const emojiId = { id: 'rendered-spec-unsampled', shortName: ':rendered-spec:' };

		await sampledUfoRenderedEmoji(emojiId).start({ samplingRate: 0 });
		await sampledUfoRenderedEmoji(emojiId).success();

		expect(startSpy).not.toHaveBeenCalled();
		expect(successSpy).not.toHaveBeenCalled();
	});

	it('shares the sampling decision between calls for the same emoji', async () => {
		const instance = renderedInstance('rendered-spec-shared');
		jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const successSpy = jest.spyOn(instance, 'success').mockResolvedValue(true);
		const emojiId = { id: 'rendered-spec-shared', shortName: ':rendered-spec:' };

		await sampledUfoRenderedEmoji(emojiId).start({ samplingRate: 1 });
		await sampledUfoRenderedEmoji(emojiId).success({ metadata: { reason: 'loaded' } });

		expect(successSpy).toHaveBeenCalledWith({ metadata: { reason: 'loaded' } });
	});
});

describe('useSampledUFOComponentExperience', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	it('returns nothing', () => {
		const { experience } = createExperience();

		const { result } = renderHook(() => useSampledUFOComponentExperience(experience, SAMPLE_ALL));

		expect(result.current).toBeNull();
	});

	describe('starting the experience', () => {
		it('starts a sampled experience when the component mounts', () => {
			const { experience, startSpy } = createExperience();

			renderHook(() => useSampledUFOComponentExperience(experience, SAMPLE_ALL));

			expect(startSpy).toHaveBeenCalledTimes(1);
		});

		it('does not start an experience that is not sampled', () => {
			const { experience, startSpy } = createExperience();

			renderHook(() => useSampledUFOComponentExperience(experience, SAMPLE_NONE));

			expect(startSpy).not.toHaveBeenCalled();
		});

		it('uses the sampling rate to decide whether to start', () => {
			jest.spyOn(Math, 'random').mockReturnValue(0.9);
			const { experience, startSpy } = createExperience();

			renderHook(() => useSampledUFOComponentExperience(experience, 2));

			expect(startSpy).not.toHaveBeenCalled();
		});

		it('does not start the experience again when the component re-renders', () => {
			const { experience, startSpy } = createExperience();
			const { rerender } = renderHook(() =>
				useSampledUFOComponentExperience(experience, SAMPLE_ALL),
			);

			rerender();
			rerender();

			expect(startSpy).toHaveBeenCalledTimes(1);
		});

		it('does not start the experience again when another component mounts for the same instance', () => {
			const { experience, startSpy } = createExperience();
			renderHook(() => useSampledUFOComponentExperience(experience, SAMPLE_ALL));

			renderHook(() => useSampledUFOComponentExperience(experience, SAMPLE_ALL));

			expect(startSpy).toHaveBeenCalledTimes(1);
		});
	});

	describe('metadata', () => {
		it('adds the given metadata to the experience on mount', () => {
			const { experience } = createExperience();

			renderHook(() =>
				useSampledUFOComponentExperience(experience, SAMPLE_ALL, {
					source: 'Emoji',
					emojiId: '1f600',
				}),
			);

			expect(experience.metadata).toStrictEqual({ source: 'Emoji', emojiId: '1f600' });
		});

		it('leaves the experience metadata empty when no metadata is given', () => {
			const { experience } = createExperience();
			const addMetadataSpy = jest.spyOn(experience, 'addMetadata');

			renderHook(() => useSampledUFOComponentExperience(experience, SAMPLE_ALL));

			expect(addMetadataSpy).not.toHaveBeenCalled();
			expect(experience.metadata).toStrictEqual({});
		});

		it('keeps the metadata an experience already has instead of overriding it', () => {
			const { experience } = createExperience();
			renderHook(() =>
				useSampledUFOComponentExperience(experience, SAMPLE_ALL, { source: 'ResourcedEmoji' }),
			);

			renderHook(() =>
				useSampledUFOComponentExperience(experience, SAMPLE_ALL, {
					source: 'CachingEmoji',
					emojiId: '1f600',
				}),
			);

			expect(experience.metadata).toStrictEqual({ source: 'ResourcedEmoji' });
		});

		it('does not add the metadata again when the component re-renders with new metadata', () => {
			const { experience } = createExperience();
			const { rerender } = renderHook(
				({ metadata }) => useSampledUFOComponentExperience(experience, SAMPLE_ALL, metadata),
				{ initialProps: { metadata: { source: 'first' } } },
			);

			rerender({ metadata: { source: 'second' } });

			expect(experience.metadata).toStrictEqual({ source: 'first' });
		});
	});

	describe('aborting the experience', () => {
		it('aborts a sampled experience when the component unmounts', () => {
			const { experience, abortSpy } = createExperience();
			const { unmount } = renderHook(() =>
				useSampledUFOComponentExperience(experience, SAMPLE_ALL),
			);

			expect(abortSpy).not.toHaveBeenCalled();

			unmount();

			expect(abortSpy).toHaveBeenCalledTimes(1);
		});

		it('does not abort the experience when the component only re-renders', () => {
			const { experience, abortSpy } = createExperience();
			const { rerender } = renderHook(() =>
				useSampledUFOComponentExperience(experience, SAMPLE_ALL),
			);

			rerender();

			expect(abortSpy).not.toHaveBeenCalled();
		});

		it('does not abort an experience that was not sampled when the component unmounts', () => {
			const { experience, abortSpy } = createExperience();
			const { unmount } = renderHook(() =>
				useSampledUFOComponentExperience(experience, SAMPLE_NONE),
			);

			unmount();

			expect(abortSpy).not.toHaveBeenCalled();
		});
	});
});
