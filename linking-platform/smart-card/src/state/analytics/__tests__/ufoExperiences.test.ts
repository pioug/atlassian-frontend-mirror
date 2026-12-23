jest.mock('@atlaskit/ufo/concurrent-experience', () => ({
	...jest.requireActual('@atlaskit/ufo/concurrent-experience'),
	ConcurrentExperience: jest.fn(),
}));

import * as jestExtendedMatchers from 'jest-extended';

import type { JestFunction } from '@atlaskit/media-test-helpers/jestHelpers';
import { ConcurrentExperience } from '@atlaskit/ufo/concurrent-experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { addMetadataToExperience as AddMetadataToExperienceType } from '../addMetadataToExperience';
import type { failUfoExperience as FailUfoExperienceType } from '../failUfoExperience';
import type { startUfoExperience as StartUfoExperienceType } from '../startUfoExperience';
import type { succeedUfoExperience as SucceedUfoExperienceType } from '../succeedUfoExperience';

expect.extend(jestExtendedMatchers);

describe('ufoExperience', () => {
	const mockConcurrentExperience: jest.MockedClass<typeof ConcurrentExperience> =
		ConcurrentExperience as jest.MockedClass<typeof ConcurrentExperience>;
	const mockGetInstance: JestFunction<ConcurrentExperience['getInstance']> = jest.fn();
	const mockStart: jest.Mock = jest.fn();
	const mockAddMetadata: jest.Mock = jest.fn();
	const mockSuccess: jest.Mock = jest.fn();
	const mockFailure: jest.Mock = jest.fn();

	const testGetInstance: jest.Mock = jest.fn();

	let startUfoExperience: typeof StartUfoExperienceType;
	let succeedUfoExperience: typeof SucceedUfoExperienceType;
	let failUfoExperience: typeof FailUfoExperienceType;
	let addMetadataToExperience: typeof AddMetadataToExperienceType;
	let concurrentExperienceInstantiationCalls: unknown[][] = [];

	beforeAll(() => {
		mockGetInstance.mockReturnValue({
			start: mockStart,
			addMetadata: mockAddMetadata,
			success: mockSuccess,
			failure: mockFailure,
		} as any);

		mockConcurrentExperience.mockImplementation((experienceId, config) => {
			return {
				experienceId,
				config,
				getInstance: (instanceId) => testGetInstance(instanceId, experienceId),
				instances: {},
				release: jest.fn(),
			};
		});

		// Load the modules only after defining mockImplementations
		startUfoExperience = require('../startUfoExperience').startUfoExperience;
		succeedUfoExperience = require('../succeedUfoExperience').succeedUfoExperience;
		failUfoExperience = require('../failUfoExperience').failUfoExperience;
		addMetadataToExperience = require('../addMetadataToExperience').addMetadataToExperience;
		concurrentExperienceInstantiationCalls = [...mockConcurrentExperience.mock.calls];
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	function setExpectedExperienceIdCallback(expectedExperienceId: string) {
		testGetInstance.mockImplementation((instanceId: string, experienceId: string) => {
			expect(experienceId).toBe(expectedExperienceId);
			return mockGetInstance(instanceId);
		});
	}

	describe('ufoExperiences', () => {
		it('should instantiate ConcurrentExperiences', () => {
			const inlineExperienceConfig = {
				performanceType: ExperiencePerformanceTypes.InlineResult,
				platform: {
					component: 'smart-links',
				},
				type: ExperienceTypes.Experience,
			};

			expect(concurrentExperienceInstantiationCalls).toHaveLength(4);
			expect(concurrentExperienceInstantiationCalls).toEqual([
				[
					'smart-link-rendered',
					{
						performanceType: ExperiencePerformanceTypes.PageSegmentLoad,
						platform: {
							component: 'smart-links',
						},
						type: ExperienceTypes.Load,
					},
				],
				['smart-link-authenticated', inlineExperienceConfig],
				['smart-link-action-invocation', inlineExperienceConfig],
				[
					'smart-link-ai-summary',
					{
						platform: { component: 'smart-links' },
						type: ExperienceTypes.Experience,
						performanceType: ExperiencePerformanceTypes.InlineResult,
					},
				],
			]);
		});
	});

	describe('startUfoExperience', () => {
		it('should retrieve the correct UFO experience and start it with properties', () => {
			setExpectedExperienceIdCallback('smart-link-rendered');

			startUfoExperience('smart-link-rendered', 'a-test-id', {
				option1: 'Option 1 value',
				option2: 'Option 2 value',
			});

			expect(mockGetInstance).toHaveBeenCalledTimes(1);
			expect(mockGetInstance).toHaveBeenCalledWith('a-test-id');
			expect(mockAddMetadata).toHaveBeenCalledWith({
				option1: 'Option 1 value',
				option2: 'Option 2 value',
			});
			expect(mockStart).toHaveBeenCalledTimes(1);
			expect(mockStart).toHaveBeenCalledBefore(mockAddMetadata);
		});

		it('should not try adding metaData if properties are not provided', () => {
			setExpectedExperienceIdCallback('smart-link-authenticated');

			startUfoExperience('smart-link-authenticated', 'b-test-id');

			expect(mockGetInstance).toHaveBeenCalledTimes(1);
			expect(mockGetInstance).toHaveBeenCalledWith('b-test-id');
			expect(mockStart).toHaveBeenCalledTimes(1);
			expect(mockAddMetadata).not.toHaveBeenCalled();
		});

		describe('with platform_smartlink_cardssr_missing_events enabled', () => {
			beforeEach(() => {
				passGate('platform_smartlink_cardssr_missing_events');
			});

			it('should start the experience with the provided start time', () => {
				setExpectedExperienceIdCallback('smart-link-rendered');

				startUfoExperience('smart-link-rendered', 'c-test-id', { ssr: true }, 0);

				expect(mockGetInstance).toHaveBeenCalledWith('c-test-id');
				expect(mockStart).toHaveBeenCalledWith(0);
				expect(mockAddMetadata).toHaveBeenCalledWith({ ssr: true });
			});
		});

		describe('with platform_smartlink_cardssr_missing_events disabled', () => {
			beforeEach(() => {
				failGate('platform_smartlink_cardssr_missing_events');
			});

			it('should ignore the provided start time', () => {
				setExpectedExperienceIdCallback('smart-link-rendered');

				startUfoExperience('smart-link-rendered', 'c-test-id', { ssr: true }, 0);

				expect(mockGetInstance).toHaveBeenCalledWith('c-test-id');
				expect(mockStart).toHaveBeenCalledWith();
				expect(mockAddMetadata).toHaveBeenCalledWith({ ssr: true });
			});
		});
	});

	describe('succeedUfoExperience', () => {
		it('should be able to succeed an experience with provided metadata', () => {
			setExpectedExperienceIdCallback('smart-link-rendered');

			succeedUfoExperience('smart-link-rendered', 'a-test-id', {
				option1: 'Option 1 value',
				option2: 'Option 2 value',
			});

			expect(mockGetInstance).toHaveBeenCalledTimes(1);
			expect(mockGetInstance).toHaveBeenCalledWith('a-test-id');
			expect(mockSuccess).toHaveBeenCalledTimes(1);
			expect(mockSuccess).toHaveBeenCalledWith({
				metadata: {
					option1: 'Option 1 value',
					option2: 'Option 2 value',
				},
			});
		});

		it('should be able to succeed an experience without provided metadata', () => {
			setExpectedExperienceIdCallback('smart-link-authenticated');

			succeedUfoExperience('smart-link-authenticated', 'b-test-id', {});
			expect(mockGetInstance).toHaveBeenCalledTimes(1);
			expect(mockGetInstance).toHaveBeenCalledWith('b-test-id');
			expect(mockSuccess).toHaveBeenCalledTimes(1);
			expect(mockSuccess).toHaveBeenCalledWith({
				metadata: {},
			});
		});
	});

	describe('failUfoExperience', () => {
		it('should be able to fail an experience with provided metadata', () => {
			setExpectedExperienceIdCallback('smart-link-rendered');

			failUfoExperience('smart-link-rendered', 'a-test-id', {
				option1: 'Option 1 value',
				option2: 'Option 2 value',
			});

			expect(mockGetInstance).toHaveBeenCalledTimes(1);
			expect(mockGetInstance).toHaveBeenCalledWith('a-test-id');
			expect(mockFailure).toHaveBeenCalledTimes(1);
			expect(mockFailure).toHaveBeenCalledWith({
				metadata: {
					option1: 'Option 1 value',
					option2: 'Option 2 value',
				},
			});
		});

		it('should be able to fail an experience without provided metadata', () => {
			setExpectedExperienceIdCallback('smart-link-authenticated');

			failUfoExperience('smart-link-authenticated', 'b-test-id', {});

			expect(mockGetInstance).toHaveBeenCalledTimes(1);
			expect(mockGetInstance).toHaveBeenCalledWith('b-test-id');
			expect(mockFailure).toHaveBeenCalledTimes(1);
			expect(mockFailure).toHaveBeenCalledWith({
				metadata: {},
			});
		});
	});

	describe('addMetadataToExperience', () => {
		it('should add metadata to the specified experience', () => {
			setExpectedExperienceIdCallback('smart-link-rendered');

			addMetadataToExperience('smart-link-rendered', 'a-test-id', {
				option1: 'Option 1 value',
				option2: 'Option 2 value',
			});

			expect(mockGetInstance).toHaveBeenCalledTimes(1);
			expect(mockGetInstance).toHaveBeenCalledWith('a-test-id');
			expect(mockAddMetadata).toHaveBeenCalledTimes(1);
			expect(mockAddMetadata).toHaveBeenCalledWith({
				option1: 'Option 1 value',
				option2: 'Option 2 value',
			});
		});
	});
});
