import { createMockService } from './document-service.mock';

import type { ReplaceStepPM } from '@atlaskit/editor-common/collab';

import type AnalyticsHelper from '../../analytics/analytics-helper';
import type { StepsPayload } from '../../types';
import type { DocumentService } from '../document-service';

function createStep(userId = 'remote-user'): ReplaceStepPM {
	return {
		stepType: 'replace',
		userId,
		clientId: 'remote-client',
		from: 0,
		to: 0,
		slice: { content: [], openStart: 0, openEnd: 0 },
	};
}

describe('onStepsAdded', () => {
	let service: DocumentService;
	let analyticsMock: AnalyticsHelper;
	let participantsServiceMock: ReturnType<typeof createMockService>['participantsServiceMock'];
	let processStepsMock: jest.Mock<void, [StepsPayload]>;
	let queueStepsSpy: jest.SpyInstance;
	let onErrorHandledMock: jest.Mock;

	beforeEach(() => {
		jest.useFakeTimers();
		const mocks = createMockService();
		analyticsMock = mocks.analyticsHelperMock;
		participantsServiceMock = mocks.participantsServiceMock;
		service = mocks.service;
		jest.spyOn(service, 'getCurrentPmVersion');
		processStepsMock = jest.fn(service['processSteps'].bind(service));
		service['processSteps'] = processStepsMock;
		queueStepsSpy = jest.spyOn(mocks.stepQueue, 'queueSteps');
		jest.spyOn(service, 'getCurrentState').mockResolvedValue({
			title: null,
			content: { type: 'doc', version: 1, content: [] },
			stepVersion: 1,
		});
		onErrorHandledMock = mocks.onErrorHandledMock;
	});
	afterEach(() => jest.clearAllMocks());

	it('Does nothing if no steps are sent', () => {
		// @ts-expect-error Exercise a malformed server response with an absent step list.
		service.onStepsAdded({ steps: null, version: 1 });
		expect(processStepsMock).not.toHaveBeenCalled();
		// Make sure we didn't call anything because of error
		expect(analyticsMock.sendErrorEvent).not.toHaveBeenCalled();
		expect(participantsServiceMock.updateLastActive).not.toHaveBeenCalled();
	});

	it('Drops the step if the local doc version is equal or ahead of the step version', () => {
		const fakeSteps = [createStep()];
		jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);
		service.onStepsAdded({ steps: fakeSteps, version: 1 });
		expect(processStepsMock).not.toHaveBeenCalled();
		expect(analyticsMock.sendErrorEvent).not.toHaveBeenCalled();
	});

	it('Process the steps if the new step batch version is the expected version', () => {
		const stepAddData: StepsPayload = {
			steps: [createStep()],
			version: 2,
		};
		jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);
		service.onStepsAdded(stepAddData);
		expect(processStepsMock).toHaveBeenCalledTimes(1);
		expect(processStepsMock).toHaveBeenCalledWith(stepAddData);
	});

	describe('catchupv2', () => {
		beforeEach(() => {
			jest.useFakeTimers();
			const mocks = createMockService();
			analyticsMock = mocks.analyticsHelperMock;
			participantsServiceMock = mocks.participantsServiceMock;
			service = mocks.service;
			jest.spyOn(service, 'getCurrentPmVersion');
			processStepsMock = jest.fn(service['processSteps'].bind(service));
			service['processSteps'] = processStepsMock;
			queueStepsSpy = jest.spyOn(mocks.stepQueue, 'queueSteps');
			jest.spyOn(service, 'throttledCatchupv2').mockImplementation();
			jest.spyOn(service, 'getCurrentState').mockResolvedValue({
				title: null,
				content: { type: 'doc', version: 1, content: [] },
				stepVersion: 1,
			});
			onErrorHandledMock = mocks.onErrorHandledMock;
		});
		afterEach(() => jest.clearAllMocks());

		it('Adds the steps to be processed later by calling queueSteps when the version is in the future (we have a step gap)', () => {
			const stepAddData: StepsPayload = {
				steps: [createStep()],
				version: 3,
			};
			jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);
			service.onStepsAdded(stepAddData);
			expect(queueStepsSpy).toHaveBeenCalledTimes(1);
			expect(queueStepsSpy).toHaveBeenCalledWith(stepAddData);
			expect(processStepsMock).not.toHaveBeenCalled();
			expect(service.throttledCatchupv2).toHaveBeenCalledTimes(1);
		});

		it('Does nothing when the step received has already been received', () => {
			const stepAddData: StepsPayload = {
				steps: [createStep()],
				version: 3,
			};
			jest.mocked(service.getCurrentPmVersion).mockReturnValue(5);
			service.onStepsAdded(stepAddData);
			expect(queueStepsSpy).not.toHaveBeenCalled();
			expect(processStepsMock).not.toHaveBeenCalled();
			expect(service.throttledCatchupv2).not.toHaveBeenCalled();
		});
	});

	describe('Handles errors', () => {
		it('handles errors thrown on getCurrentPmVersion', () => {
			const stepAddData: StepsPayload = {
				steps: [createStep()],
				version: 2,
			};
			jest.spyOn(service, 'getCurrentPmVersion').mockImplementation(() => {
				throw new Error('Errr');
			});
			service.onStepsAdded(stepAddData);
			expect(analyticsMock.sendErrorEvent).toHaveBeenCalledWith(
				new Error('Errr'),
				'Error while adding steps in the provider',
			);
			expect(onErrorHandledMock).toHaveBeenCalledWith({
				data: { code: 'ADD_STEPS_ERROR', status: 500 },
				message: 'Error while adding steps in the provider',
			});
		});
		it('handles errors thrown on processSteps', () => {
			const stepAddData: StepsPayload = {
				steps: [createStep()],
				version: 2,
			};
			processStepsMock.mockImplementation(() => {
				throw new Error('Errr');
			});
			jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);

			service.onStepsAdded(stepAddData);
			expect(analyticsMock.sendErrorEvent).toHaveBeenCalledWith(
				new Error('Errr'),
				'Error while adding steps in the provider',
			);
			expect(onErrorHandledMock).toHaveBeenCalledWith({
				data: { code: 'ADD_STEPS_ERROR', status: 500 },
				message: 'Error while adding steps in the provider',
			});
		});
		it('handles errors thrown on queue steps', () => {
			const stepAddData: StepsPayload = {
				steps: [createStep()],
				version: 4,
			};
			queueStepsSpy.mockImplementation(() => {
				throw new Error('Errr');
			});
			jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);

			service.onStepsAdded(stepAddData);
			expect(analyticsMock.sendErrorEvent).toHaveBeenCalledWith(
				new Error('Errr'),
				'Error while adding steps in the provider',
			);
			expect(onErrorHandledMock).toHaveBeenCalledWith({
				data: { code: 'ADD_STEPS_ERROR', status: 500 },
				message: 'Error while adding steps in the provider',
			});
		});
	});

	describe('update participants', () => {
		it('updates participants even if the step version is equal or ahead of the step version', () => {
			const fakeSteps = [createStep('user1'), createStep('user2')];
			jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);
			service.onStepsAdded({ steps: fakeSteps, version: 1 });
			expect(participantsServiceMock.updateLastActive).toHaveBeenCalledWith(['user1', 'user2']);
		});

		it('updates participants when the new step batch version is the expected version', () => {
			const stepAddData: StepsPayload = {
				steps: [createStep('user1'), createStep('user2')],
				version: 3,
			};
			jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);
			service.onStepsAdded(stepAddData);
			expect(processStepsMock).toHaveBeenCalledWith(stepAddData);
			expect(participantsServiceMock.updateLastActive).toHaveBeenCalledWith(['user1', 'user2']);
		});

		it('updates participants when we have a step gap and new step batch', () => {
			const stepAddData: StepsPayload = {
				steps: [createStep('user1'), createStep('user2')],
				version: 6,
			};
			jest.mocked(service.getCurrentPmVersion).mockReturnValue(1);
			service.onStepsAdded(stepAddData);
			expect(queueStepsSpy).toHaveBeenCalledTimes(1);
			expect(queueStepsSpy).toHaveBeenCalledWith(stepAddData);
			expect(processStepsMock).not.toHaveBeenCalled();
			expect(participantsServiceMock.updateLastActive).toHaveBeenCalledWith(['user1', 'user2']);
		});
	});
});
