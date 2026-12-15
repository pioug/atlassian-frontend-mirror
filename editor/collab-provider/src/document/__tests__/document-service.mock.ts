import AnalyticsHelper from '../../analytics/analytics-helper';
import { MetadataService } from '../../metadata/metadata-service';
import { ParticipantsService } from '../../participants/participants-service';
import type { CommitStepService } from '../../provider/commit-step';
import type { Config } from '../../types';
import { DocumentService } from '../document-service';
import type { StepQueueState } from '../step-queue-state';

jest.mock('../../analytics/analytics-helper');

export const createMockService = (
	config: Partial<Config> = {},
	getConnected = () => true,
): {
	analyticsHelperMock: any;
	broadcastMock: jest.Mock<any, any, any>;
	commitStepServiceMock: CommitStepService;
	fetchCatchupv2Mock: jest.Mock<any, any, any>;
	fetchGeneratedDiffStepsMock: jest.Mock<any, any, any>;
	fetchReconcileMock: jest.Mock<any, any, any>;
	getUserIdMock: jest.Mock<any, any, any>;
	isNameSpaceLockedMock: jest.Mock<any, any, any>;
	onErrorHandledMock: jest.Mock<any, any, any>;
	participantsServiceMock: ParticipantsService;
	providerEmitCallbackMock: jest.Mock<any, any, any>;
	sendMetadataMock: jest.Mock<any, any, any>;
	service: DocumentService;
	stepQueue: StepQueueState;
} => {
	const participantsServiceMock = new ParticipantsService(
		undefined,
		undefined,
		jest.fn(),
		undefined,
		undefined,
		jest.fn(),
		jest.fn(),
		() => ({ clientId: 'client', sessionId: 'session', userId: undefined }),
		jest.fn(),
	);
	jest.spyOn(participantsServiceMock, 'updateLastActive').mockImplementation();
	jest.spyOn(participantsServiceMock, 'emitTelepointersFromSteps').mockImplementation();
	jest.spyOn(participantsServiceMock, 'getCollabMode').mockImplementation();
	jest.spyOn(participantsServiceMock, 'upsertAIProviderParticipantLocally').mockImplementation();

	const fetchCatchupv2Mock = jest.fn();
	const fetchReconcileMock = jest.fn();
	const fetchGeneratedDiffStepsMock = jest.fn();
	const providerEmitCallbackMock = jest.fn();
	const sendMetadataMock = jest.fn();
	const broadcastMock = jest.fn();
	const getUserIdMock = jest.fn();
	const onErrorHandledMock = jest.fn();
	const metadataService = new MetadataService(providerEmitCallbackMock, sendMetadataMock);
	const isNameSpaceLockedMock = jest.fn().mockReturnValue(false);
	const options = { __livePage: config.__livePage ?? false };

	const service = new DocumentService(
		participantsServiceMock,
		new AnalyticsHelper('document-service-test'),
		fetchCatchupv2Mock,
		fetchReconcileMock,
		fetchGeneratedDiffStepsMock,
		providerEmitCallbackMock,
		broadcastMock,
		getUserIdMock,
		onErrorHandledMock,
		metadataService,
		isNameSpaceLockedMock,
		Boolean(config.enableErrorOnFailedDocumentApply),
		options,
		getConnected,
	);

	const analyticsHelperMock = jest.mocked(AnalyticsHelper).mock.instances[0];
	const stepQueue = service['stepQueue'];
	const commitStepServiceMock = service['commitStepService'];

	// `CommitStepService` starts out ready to commit (see its constructor). When the class is
	// automocked by a consuming test file, `getReadyToCommitStatus` returns `undefined` instead,
	// which makes `DocumentService.send` bail out early. Restore the real default here so tests
	// only have to opt in to the "not ready" case explicitly.
	if (jest.isMockFunction(commitStepServiceMock?.getReadyToCommitStatus)) {
		jest.mocked(commitStepServiceMock.getReadyToCommitStatus).mockReturnValue(true);
	}

	return {
		service,
		analyticsHelperMock,
		participantsServiceMock,
		fetchCatchupv2Mock,
		fetchReconcileMock,
		fetchGeneratedDiffStepsMock,
		providerEmitCallbackMock,
		sendMetadataMock,
		broadcastMock,
		getUserIdMock,
		stepQueue,
		onErrorHandledMock,
		isNameSpaceLockedMock,
		commitStepServiceMock,
	};
};
