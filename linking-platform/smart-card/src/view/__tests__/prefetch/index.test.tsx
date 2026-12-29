jest.mock('../../../utils/analytics/analytics');
jest.mock('../../../utils/shouldSample');
jest.mock('react-lazily-render', () => (data: any) => data.content);
jest.mock('react-transition-group/Transition', () => (data: any) => data.children);
jest.mock('uuid', () => {
	const actualUuid = jest.requireActual('uuid');
	return {
		...actualUuid,
		__esModule: true,
		v4: jest.fn(),
	};
});

import React from 'react';

import * as jestExtendedMatchers from 'jest-extended';
// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v4 as uuid } from 'uuid';

import type CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider as Provider } from '@atlaskit/link-provider/smart-card-provider';
import {
	MockIntersectionObserverFactory,
	type MockIntersectionObserverOpts,
} from '@atlaskit/link-test-helpers/intersection-observer';
import type { JestFunction } from '@atlaskit/media-test-helpers/jestHelpers';
import { screen } from '@atlassian/testing-library/screen';
import { render, waitFor } from '@atlassian/testing-library/testing-library/react';

import * as startUfoExperienceModule from '../../../state/analytics/startUfoExperience';
import * as succeedUfoExperienceModule from '../../../state/analytics/succeedUfoExperience';
import { fakeFactory } from '../../../utils/fake-factory';
import { mocks } from '../../../utils/mocks';
import { Card } from '../../Card';
// ShouldSample needs to be loaded for beforeEach inside to be picked up before test runs
import '../../../utils/shouldSample';

expect.extend(jestExtendedMatchers);

describe('smart-card: prefetching of content', () => {
	let mockClient: CardClient;
	let mockFetch: jest.Mock;
	let mockPrefetch: jest.Mock;
	let mockUrl: string;
	let mockGetEntries: jest.Mock;
	let mockIntersectionObserverOpts: MockIntersectionObserverOpts;

	const mockUuid = uuid as JestFunction<typeof uuid>;
	let mockStartUfoExperience: jest.SpyInstance;
	let mockSucceedUfoExperience: jest.SpyInstance;

	beforeEach(() => {
		mockStartUfoExperience = jest.spyOn(startUfoExperienceModule, 'startUfoExperience');
		mockSucceedUfoExperience = jest.spyOn(succeedUfoExperienceModule, 'succeedUfoExperience');
		mockFetch = jest.fn(() => Promise.resolve(mocks.success));
		mockPrefetch = jest.fn(() => Promise.resolve(mocks.success));
		mockClient = new (fakeFactory(mockFetch, undefined, mockPrefetch))();
		mockUrl = 'https://some.url';
		mockUuid.mockReturnValueOnce('some-uuid-1');
		mockGetEntries = jest.fn().mockImplementation(() => [{ isIntersecting: true }]);
		mockIntersectionObserverOpts = {
			disconnect: jest.fn(),
			getMockEntries: mockGetEntries,
		};
		// Gives us access to a mock IntersectionObserver, which we can
		// use to spoof visibility of a Smart Link.
		const intersectionObserverMock = MockIntersectionObserverFactory(mockIntersectionObserverOpts);
		window.IntersectionObserver = intersectionObserverMock;
		(
			globalThis as unknown as { IntersectionObserver: typeof IntersectionObserver }
		).IntersectionObserver = intersectionObserverMock;
	});

	afterEach(() => {
		mockStartUfoExperience.mockRestore();
		mockSucceedUfoExperience.mockRestore();
		jest.clearAllMocks();
		mockUuid.mockReset();
	});

	afterAll(() => {
		jest.clearAllMocks();
	});

	it('should capture and report a11y violations', async () => {
		jest.useFakeTimers();
		mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);
		const { container } = render(
			<Provider client={mockClient}>
				<Card appearance="inline" url={mockUrl} />
			</Provider>,
		);

		await expect(container).toBeAccessible();
	});

	it('does not prefetch URLs if they are already visible, rendering as Smart Link', async () => {
		jest.useFakeTimers();
		mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);
		render(
			<Provider client={mockClient}>
				<Card appearance="inline" url={mockUrl} />
			</Provider>,
		);
		const resolvedView = await screen.findByTestId('inline-card-resolved-view');
		// In this test, only the fetch path should have been called
		// since prefetching is not meant to be triggered when a URL
		// is already in the viewport.
		// - Assertions that we rendered the correct Smart Link (and the store
		// has the correct data in it) ⬇️.
		expect(resolvedView).toBeTruthy();
		expect(resolvedView).toHaveTextContent('I love cheese');
		// - Assertions that fetch was called ⬇️
		expect(mockFetch).toHaveBeenCalledTimes(1);
		// - Assertions that prefetch was not called ⬇️
		expect(mockPrefetch).not.toHaveBeenCalled();

		// Since there is a setTimeout in the window.IntersectionObserver, this test affected the other tests below it.
		// So I skipped 100ms to run properly the tests.
		jest.advanceTimersByTime(100);
		// - Assertions that we started and finished the UFO render experience in that order.
		expect(mockStartUfoExperience).toHaveBeenCalledWith('smart-link-rendered', 'some-uuid-1');
		expect(mockSucceedUfoExperience).toHaveBeenCalledWith('smart-link-rendered', 'some-uuid-1', {
			display: 'inline',
			extensionKey: 'object-provider',
		});
		expect(mockSucceedUfoExperience).toHaveBeenCalledAfter(mockStartUfoExperience as jest.Mock);
		jest.useRealTimers();
	});

	it('does prefetch URLs if they are not visible, rendering as lazy rendering placeholder', async () => {
		mockGetEntries.mockImplementation(() => [{ isIntersecting: false }]);
		render(
			<Provider client={mockClient}>
				<Card appearance="inline" url={mockUrl} />
			</Provider>,
		);
		const lazyPlaceholderView = await screen.findByTestId('lazy-render-placeholder');
		// In this test, the prefetch path is privileged, since the URL is not
		// in the viewport. The result in the DOM should be a placeholder for the link.
		// - Assertions that we rendered the correct Smart Link ⬇️.
		expect(lazyPlaceholderView).toBeTruthy();
		// - Assertions that fetch was not called ⬇️
		expect(mockFetch).not.toHaveBeenCalled();
		// - Assertions that prefetch was called ⬇️
		await waitFor(() => {
			expect(mockPrefetch).toHaveBeenCalledTimes(1);
		});
		// Isolate this assertion from delayed observer callbacks.
		mockStartUfoExperience.mockClear();
		mockSucceedUfoExperience.mockClear();

		// - Assertions that UFO experience has not been started or succeeded since
		// it is not in the viewport
		expect(mockStartUfoExperience).not.toHaveBeenCalled();
		expect(mockSucceedUfoExperience).not.toHaveBeenCalled();
	});

	it('loads a lazy rendering placeholder with the title text override if it is provided', async () => {
		mockGetEntries.mockImplementation(() => [{ isIntersecting: false }]);
		render(
			<Provider client={mockClient}>
				<Card appearance="inline" url={mockUrl} placeholder="spaghetti" />
			</Provider>,
		);
		const lazyPlaceholderView = await screen.findByTestId('lazy-render-placeholder');
		// In this test, the prefetch path is privileged, since the URL is not
		// in the viewport. The result in the DOM should be a placeholder for the link.
		// - Assertions that we rendered the correct Smart Link ⬇️.
		expect(lazyPlaceholderView).toBeTruthy();
		expect(lazyPlaceholderView).toHaveTextContent('spaghetti');
		// - Assertions that fetch was not called ⬇️
		expect(mockFetch).not.toHaveBeenCalled();
		// - Assertions that prefetch was called ⬇️
		expect(mockPrefetch).toHaveBeenCalledTimes(1);
		// Isolate this assertion from delayed observer callbacks.
		mockStartUfoExperience.mockClear();
		mockSucceedUfoExperience.mockClear();

		// - Assertions that UFO experience has not been started or succeeded since
		// it is not in the viewport
		expect(mockStartUfoExperience).not.toHaveBeenCalled();
		expect(mockSucceedUfoExperience).not.toHaveBeenCalled();
	});

	it('converts a lazy render placeholder into a Smart Link when it enters the viewPort', async () => {
		mockGetEntries.mockImplementation(() => [{ isIntersecting: false }]);
		render(
			<Provider client={mockClient}>
				<Card appearance="inline" url={mockUrl} />
			</Provider>,
		);
		const lazyPlaceholderView = await screen.findByTestId('lazy-render-placeholder');
		// In this test, the prefetch path is privileged, since the URL is not
		// in the viewport. The result in the DOM should be a placeholder for the link.
		// - Assertions that we rendered the correct Smart Link ⬇️.
		expect(lazyPlaceholderView).toBeTruthy();
		// Clear potential late callbacks from prior observer timers; this test
		// validates the transition behavior starting from the placeholder state.
		mockStartUfoExperience.mockClear();
		mockSucceedUfoExperience.mockClear();

		// - Assertions that UFO experience has not been started or succeeded since
		// it is not in the viewport
		expect(mockStartUfoExperience).not.toHaveBeenCalled();
		expect(mockSucceedUfoExperience).not.toHaveBeenCalled();

		mockGetEntries.mockImplementation(() => [{ isIntersecting: false }, { isIntersecting: true }]);

		const resolvedView = await screen.findByTestId('inline-card-resolved-view');

		expect(resolvedView).toBeTruthy();
		expect(resolvedView).toHaveTextContent('I love cheese');

		// - Assertions that we started and finished the UFO render experience in that order.
		await waitFor(() => {
			expect(mockStartUfoExperience).toHaveBeenCalledWith('smart-link-rendered', 'some-uuid-1');
		});
		await waitFor(() => {
			expect(mockSucceedUfoExperience).toHaveBeenCalledWith('smart-link-rendered', 'some-uuid-1', {
				display: 'inline',
				extensionKey: 'object-provider',
			});
		});
		expect(mockSucceedUfoExperience).toHaveBeenCalledAfter(jest.mocked(mockStartUfoExperience));
	});
});
