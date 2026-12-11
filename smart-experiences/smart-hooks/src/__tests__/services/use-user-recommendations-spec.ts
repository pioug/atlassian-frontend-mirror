import { act, renderHook, waitFor } from '@testing-library/react';
// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v4 as uuid } from 'uuid';

import createAndFireEvent from '@atlaskit/analytics-next/createAndFireEvents';
import { fetchUserRecommendations } from '@atlaskit/smart-common/recommendations-client';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { mockUserSearchData } from '../../../example-helpers/mock-urs-data';
import useUserRecommendations, {
	instrumentFailureOption,
} from '../../services/use-user-recommendations';
import { UsersFetchedUfoExperience } from '../../services/use-user-recommendations/ufoExperiences';
import type { UseUserRecommendationsProps } from '../../types';

jest.mock('../../services/use-user-recommendations/ufoExperiences', () => ({
	UsersFetchedUfoExperience: {
		getInstance: jest.fn(),
	},
}));

jest.mock('uuid', () => ({
	__esModule: true,
	v4: jest.fn(),
}));

jest.mock('@atlaskit/analytics-next/createAndFireEvents', () => ({
	...jest.requireActual('@atlaskit/analytics-next/createAndFireEvents'),
	__esModule: true,
	default: jest.fn().mockReturnValue(jest.fn().mockReturnValue(jest.fn())),
}));

jest.mock('@atlaskit/smart-common/recommendations-client', () => ({
	...jest.requireActual('@atlaskit/smart-common/recommendations-client'),
	fetchUserRecommendations: jest.fn(),
}));

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

const mockProps: UseUserRecommendationsProps = {
	fieldId: 'mockFieldId',
	tenantId: 'tenantId',
	productKey: 'jira',
};

describe('useUserRecommendations hook', () => {
	let uuidMock = uuid as jest.Mock;
	let fetchUserRecommendationsMock = fetchUserRecommendations as jest.Mock;

	// analytics
	let fireEventMock = createAndFireEvent() as jest.Mock;
	let usersFetchedUfoStartMock: jest.Mock;
	let usersFetchedUfoSuccessMock: jest.Mock;
	let usersFetchedUfoFailMock: jest.Mock;
	let usersFetchedUfoAbortMock: jest.Mock;
	let UsersFetchedUfoExperienceInstanceMock = UsersFetchedUfoExperience;

	beforeEach(() => {
		jest.useFakeTimers();

		fetchUserRecommendationsMock.mockReturnValue(Promise.resolve(mockUserSearchData));

		uuidMock
			.mockReturnValueOnce('renderId')
			.mockReturnValueOnce('1')
			.mockReturnValueOnce('2')
			.mockReturnValue('sessionId');

		usersFetchedUfoStartMock = jest.fn();
		usersFetchedUfoSuccessMock = jest.fn();
		usersFetchedUfoFailMock = jest.fn();
		usersFetchedUfoAbortMock = jest.fn();
		(UsersFetchedUfoExperienceInstanceMock.getInstance as jest.Mock).mockReturnValue({
			start: usersFetchedUfoStartMock,
			success: usersFetchedUfoSuccessMock,
			failure: usersFetchedUfoFailMock,
			abort: usersFetchedUfoAbortMock,
		});
	});

	afterEach(() => {
		jest.useRealTimers();
		uuidMock.mockReset();
		jest.clearAllMocks();
		jest.resetModules();
	});

	const setUpInstrumentation = (result: { current: ReturnType<typeof useUserRecommendations> }) => {
		expect(result.current.recommendations).toEqual(instrumentFailureOption);
		expect(result.current.isLoading).toEqual(false);
		expect(result.current.error).toBeUndefined();

		act(() => {
			// instantiate analytics handlers to satisfy instrumentation verification
			result.current.selectUserFactory();
			result.current.triggerSearchFactory();
		});

		expect(result.current.recommendations).toEqual([]);
		expect(result.current.isLoading).toEqual(false);
		expect(result.current.error).toBeUndefined();
	};

	it('should return recommendations', async () => {
		const { result } = renderHook(() => useUserRecommendations(mockProps));

		setUpInstrumentation(result);

		act(() => {
			// search for users
			result.current.triggerSearchFactory()('');
		});

		expect(result.current.recommendations).toEqual([]);
		expect(result.current.isLoading).toEqual(true);
		expect(result.current.error).toBeUndefined();
		expect(fetchUserRecommendationsMock).toHaveBeenCalledTimes(1);

		// wait for search to resolve
		await waitFor(() => {
			expect(result.current.recommendations).toEqual(mockUserSearchData);
			expect(result.current.isLoading).toEqual(false);
			expect(result.current.error).toBeUndefined();
		});
	});

	it('forwards agent options to the recommendations request', async () => {
		const agentFilter = { checkRunnableBy: true };
		const { result } = renderHook(() =>
			useUserRecommendations({
				...mockProps,
				includeAgents: true,
				agentFilter,
				minimumAgents: 3,
			}),
		);

		setUpInstrumentation(result);
		act(() => result.current.triggerSearchFactory()(''));

		expect(fetchUserRecommendationsMock.mock.calls[0][0]).toEqual(
			expect.objectContaining({
				includeAgents: true,
				agentFilter,
				minimumAgents: 3,
			}),
		);
		await waitFor(() => expect(result.current.isLoading).toBe(false));
	});

	it('should return no recommendations and error if error downstream', async () => {
		const expectedError = new Error('400 - Bad Request');
		fetchUserRecommendationsMock.mockReturnValue(Promise.reject(expectedError));

		const { result } = renderHook(() => useUserRecommendations(mockProps));

		setUpInstrumentation(result);

		act(() => {
			// search for users
			result.current.triggerSearchFactory()('');
		});

		expect(result.current.recommendations).toEqual([]);
		expect(result.current.isLoading).toEqual(true);
		expect(result.current.error).toBeUndefined();

		// wait for search to resolve
		await waitFor(() => {
			expect(result.current.recommendations).toEqual([]);
			expect(result.current.isLoading).toEqual(false);
			expect(result.current.error).toBe(expectedError);
		});
	});

	it('should respect preload', async () => {
		const { result } = renderHook(() => useUserRecommendations({ ...mockProps, preload: true }));

		expect(result.current.recommendations).toEqual(instrumentFailureOption);
		expect(result.current.isLoading).toEqual(true);
		expect(result.current.error).toBeUndefined();

		act(() => {
			// instantiate analytics handlers to satisfy instrumentation verification
			result.current.selectUserFactory();
			result.current.triggerSearchFactory();
		});

		await waitFor(() => {
			expect(result.current.recommendations).toEqual(mockUserSearchData);
			expect(result.current.isLoading).toEqual(false);
			expect(result.current.error).toBeUndefined();
		});
	});

	it('should return error message option if not instrumented', () => {
		const {
			result: {
				current: { recommendations, isLoading, error },
			},
		} = renderHook(() => useUserRecommendations(mockProps));

		expect(recommendations).toEqual(instrumentFailureOption);
		expect(isLoading).toEqual(false);
		expect(error).toBeUndefined();
	});

	it('should not refetch if current query was the same as last query', async () => {
		// disable debounce since debounce may cause potential fetch to not refetch
		const { result } = renderHook(() =>
			useUserRecommendations({ ...mockProps, debounceTimeMs: 0 }),
		);

		setUpInstrumentation(result);

		act(() => {
			// search for users
			result.current.triggerSearchFactory()('');
		});

		// wait for search to resolve
		await waitFor(() => {
			expect(fetchUserRecommendationsMock).toHaveBeenCalledTimes(1);
		});

		act(() => {
			// search for users
			result.current.triggerSearchFactory()('');
		});

		// no state change so no need to wait for next update
		expect(result.current.recommendations).toEqual(mockUserSearchData);
		// memoization means hook will skip loading phase
		expect(result.current.isLoading).toEqual(false);
		expect(result.current.error).toBeUndefined();

		// still called only once
		expect(fetchUserRecommendationsMock).toHaveBeenCalledTimes(1);
	});

	describe('with Analytics', () => {
		beforeEach(() => {});

		it('should change sessions between searches', async () => {
			// SETUP
			const { result } = renderHook(() => useUserRecommendations(mockProps));
			setUpInstrumentation(result);

			// ACT & TEST
			await act(() => {
				// search for users
				result.current.triggerSearchFactory()('');
			});

			await act(() => {
				// clicks on user
				// @ts-expect-error - TS2532: Indexed access may return undefined.
				result.current.selectUserFactory()(mockUserSearchData[0].id);
			});

			await waitFor(() => {
				expect(fireEventMock).toHaveBeenCalledWith(
					expect.objectContaining({
						action: 'selected',
						actionSubject: 'user',
						attributes: expect.objectContaining({
							context: 'mockFieldId',
							loadedUsersSize: mockUserSearchData.length,
							maxNumberOfResults: 25,
							position: 0,
							productKey: 'jira',
							queryLength: 0,
							renderId: 'renderId',
							selectedUser: '2234',
							sessionId: '1',
							tenantId: 'tenantId',
						}),
						eventType: 'track',
						source: '@atlaskit/smart-hooks/use-user-recommendations',
					}),
				);
			});

			// changes input
			await act(() => {
				result.current.triggerSearchFactory()('ad');
			});

			// clicks on user
			await act(() => {
				// @ts-expect-error - TS2532: Indexed access may return undefined.
				result.current.selectUserFactory()(mockUserSearchData[3].id);
			});

			await waitFor(() => {
				expect(fireEventMock).toHaveBeenCalledWith(
					expect.objectContaining({
						action: 'selected',
						actionSubject: 'user',
						attributes: expect.objectContaining({
							position: 3,
							queryLength: 2,
							renderId: 'renderId',
							selectedUser: '12312412',
							sessionId: '2',
						}),
					}),
				);
			});
		});

		it('should track UFO search experience success', async () => {
			// SETUP
			const { result } = renderHook(() => useUserRecommendations(mockProps));
			setUpInstrumentation(result);

			// ACT & TEST
			act(() => {
				// search for users
				result.current.triggerSearchFactory()('');
			});
			expect(usersFetchedUfoStartMock).toHaveBeenCalledTimes(1);

			// wait for search to resolve
			await waitFor(() => {
				expect(usersFetchedUfoSuccessMock).toHaveBeenCalledTimes(1);
			});
		});

		it('should track UFO search experience fail', async () => {
			// SETUP
			fetchUserRecommendationsMock.mockReturnValue(Promise.reject());
			const { result } = renderHook(() => useUserRecommendations(mockProps));
			setUpInstrumentation(result);

			// ACT & TEST
			act(() => {
				// search for users
				result.current.triggerSearchFactory()('');
			});
			expect(usersFetchedUfoStartMock).toHaveBeenCalledTimes(1);

			// wait for search to resolve
			await waitFor(() => {
				expect(usersFetchedUfoFailMock).toHaveBeenCalledTimes(1);
			});
		});

		it('should abort UFO search experience if new search is triggered', async () => {
			// SETUP
			// abortcontroller signal does not cancel fetch because client is mocked
			// so simulate race condition by cancelling the first call
			fetchUserRecommendationsMock
				.mockReturnValueOnce(
					new Promise((_, reject) => {
						setTimeout(() => {
							let error = new Error('AbortError');
							error.name = 'AbortError';
							reject(error);
						}, 10);
					}),
				)
				.mockReturnValueOnce(
					new Promise((resolve) => {
						setTimeout(() => {
							resolve(mockUserSearchData);
						}, 20);
					}),
				);
			const { result } = renderHook(() =>
				useUserRecommendations({ ...mockProps, debounceTimeMs: 0 }),
			);
			setUpInstrumentation(result);

			// ACT & TEST
			act(() => {
				// search for users
				result.current.triggerSearchFactory()('');
			});

			jest.advanceTimersByTime(5);

			act(() => {
				// search for users
				result.current.triggerSearchFactory()('a');
			});

			jest.advanceTimersByTime(100);

			// wait for search to resolve
			await waitFor(() => {
				expect(usersFetchedUfoAbortMock).toHaveBeenCalledTimes(1);
			});
		});
	});
});
