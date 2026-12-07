import { renderHook } from '@testing-library/react';

import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { clearSampled } from '../../../../util/analytics/clearSampled';
import { useSampledUFOComponentExperience } from '../../../../util/analytics/useSampledUFOComponentExperience';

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
