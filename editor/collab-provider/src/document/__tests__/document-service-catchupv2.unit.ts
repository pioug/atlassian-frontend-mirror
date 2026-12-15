import { createMockService } from './document-service.mock';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import { CatchupEventReason } from '../../helpers/const';
import { catchupv2 } from '../catchupv2';
import type { DocumentService } from '../document-service';

jest.mock('../catchupv2', () => {
	return {
		__esModule: true,
		catchupv2: jest.fn(),
	};
});
jest.mock('lodash/throttle', () => ({
	default: jest.fn((fn) => fn),
	__esModule: true,
}));
jest.mock('@atlaskit/platform-feature-flags/fg', () => ({
	...jest.requireActual('@atlaskit/platform-feature-flags/fg'),
	fg: jest.fn(),
}));

function spyOnProcessQueue(service: DocumentService) {
	const processQueue = jest.fn(service['processQueue'].bind(service));
	service['processQueue'] = processQueue;
	return processQueue;
}

describe('catchupv2 trigged in document service', () => {
	afterEach(() => jest.clearAllMocks());
	afterAll(() => {
		jest.resetAllMocks();
	});

	// Mock setTimeout for testing retry delays
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});
	it('Does not process catchupv2 with queue is already paused', async () => {
		const { service, stepQueue } = createMockService();
		stepQueue.pauseQueue();
		await service.throttledCatchupv2();
		expect(catchupv2).not.toHaveBeenCalled();
	});

	it('catchupv2 is noop when namespace is locked', async () => {
		const { service, isNameSpaceLockedMock } = createMockService();
		isNameSpaceLockedMock.mockReturnValue(true);
		await service['catchupv2']();
		expect(isNameSpaceLockedMock).toHaveBeenCalledTimes(1);
		expect(catchupv2).not.toHaveBeenCalled();
	});

	it('Calls catchupv2 when process queue is not paused', async () => {
		const { service, analyticsHelperMock, fetchCatchupv2Mock, stepQueue } = createMockService();

		const processQueue = spyOnProcessQueue(service);
		jest.spyOn(service, 'sendStepsFromCurrentState');
		await service.throttledCatchupv2();
		expect(catchupv2).toHaveBeenCalledWith({
			getCurrentPmVersion: service.getCurrentPmVersion,
			fetchCatchupv2: fetchCatchupv2Mock,
			updateMetadata: service['metadataService'].updateMetadata,
			analyticsHelper: analyticsHelperMock,
			onStepsAdded: service.onStepsAdded,
			catchUpOutofSync: false,
			onCatchupComplete: expect.any(Function),
		});

		expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith('catchup', 'SUCCESS', {
			latency: 0,
			version: 0,
		});

		// After execution, the queue must be unpaused
		expect(stepQueue.isPaused()).toEqual(false);

		expect(processQueue).toHaveBeenCalled();
		expect(service.sendStepsFromCurrentState).toHaveBeenCalled();
	});

	it('Resets stepRejectCounter after catchupv2', async () => {
		const { service } = createMockService();
		service['stepRejectCounter'] = 10;
		await service.throttledCatchupv2();
		expect(catchupv2).toHaveBeenCalled();
		expect(service['stepRejectCounter']).toEqual(0);
	});

	it('Handles catchupv2 throwing an exception', async () => {
		const { service, analyticsHelperMock, stepQueue } = createMockService();
		jest.mocked(catchupv2).mockRejectedValueOnce('Err');
		const processQueue = spyOnProcessQueue(service);
		jest.spyOn(service, 'sendStepsFromCurrentState');

		await service.throttledCatchupv2();
		expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith('catchup', 'FAILURE', {
			latency: 0,
		});

		// The service must continue processing even if catchup throws an exception
		expect(stepQueue.isPaused()).toEqual(false);
		expect(processQueue).toHaveBeenCalled();
		expect(service.sendStepsFromCurrentState).toHaveBeenCalled();
	});

	it('Logs action event with reconnection reason and metadata when catching up after reconnection', async () => {
		const { service, analyticsHelperMock, stepQueue } = createMockService();
		jest.mocked(catchupv2).mockRejectedValueOnce('Err');
		const processQueue = spyOnProcessQueue(service);
		jest.spyOn(service, 'sendStepsFromCurrentState');

		const reconnectionMetadata = {
			offlineReplaceStepsLength: undefined,
			offlineStepsLength: undefined,
			unconfirmedStepsLength: 5,
			disconnectionPeriodSeconds: 60,
		};

		await service['catchupv2'](CatchupEventReason.RECONNECTED, reconnectionMetadata);
		expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith('catchup', 'FAILURE', {
			latency: 0,
			reason: CatchupEventReason.RECONNECTED,
			unconfirmedStepsLength: 5,
			disconnectionPeriodSeconds: 60,
		});

		// The service must continue processing even if catchup throws an exception
		expect(stepQueue.isPaused()).toEqual(false);
		expect(processQueue).toHaveBeenCalled();
		expect(service.sendStepsFromCurrentState).toHaveBeenCalled();
	});

	describe('Feature flag: platform_collab_provider_skip_client_side_errors', () => {
		it('Skips analytics event when feature flag is enabled and error is TypeError; Failed to fetch', async () => {
			const { service, analyticsHelperMock, stepQueue } = createMockService();
			jest.mocked(fg).mockReturnValue(true); // Feature flag enabled

			const fetchError = new Error('TypeError; Failed to fetch');
			jest.mocked(catchupv2).mockRejectedValueOnce(fetchError);

			const processQueue = spyOnProcessQueue(service);
			jest.spyOn(service, 'sendStepsFromCurrentState');

			await service.throttledCatchupv2();

			// Analytics event should NOT be called for fetch errors when feature flag is enabled
			expect(analyticsHelperMock.sendActionEvent).not.toHaveBeenCalled();

			// The service must continue processing even if catchup throws an exception
			expect(stepQueue.isPaused()).toEqual(false);
			expect(processQueue).toHaveBeenCalled();
			expect(service.sendStepsFromCurrentState).toHaveBeenCalled();
		});

		it('Sends analytics event when feature flag is enabled and error is NOT TypeError; Failed to fetch', async () => {
			const { service, analyticsHelperMock, stepQueue } = createMockService();
			jest.mocked(fg).mockReturnValue(true); // Feature flag enabled

			const otherError = new Error('Some other error');
			jest.mocked(catchupv2).mockRejectedValueOnce(otherError);

			const processQueue = spyOnProcessQueue(service);
			jest.spyOn(service, 'sendStepsFromCurrentState');

			await service.throttledCatchupv2();

			// Analytics event SHOULD be called for non-fetch errors when feature flag is enabled
			expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith('catchup', 'FAILURE', {
				latency: 0,
			});

			// The service must continue processing even if catchup throws an exception
			expect(stepQueue.isPaused()).toEqual(false);
			expect(processQueue).toHaveBeenCalled();
			expect(service.sendStepsFromCurrentState).toHaveBeenCalled();
		});
	});
});
