import { CantSyncUpError } from '../../errors/custom-errors';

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

jest.mock('../../provider/commit-step');

jest.mock('../../provider');
jest.mock('@atlaskit/prosemirror-collab', () => {
	return {
		getCollabState: jest.fn(),
		sendableSteps: jest.fn(),
	};
});

import { createMockService } from './document-service.mock';

import { defaultSchema, getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import type { ReplaceStepPM } from '@atlaskit/editor-common/collab';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import { ReplaceStep } from '@atlaskit/editor-prosemirror/transform';
import { Step as ProseMirrorStep } from '@atlaskit/editor-prosemirror/transform-override';
import { doc, p } from '@atlaskit/editor-test-helpers/doc-builder';
import { getCollabState, sendableSteps } from '@atlaskit/prosemirror-collab';

import type AnalyticsHelper from '../../analytics/analytics-helper';
import step from '../../helpers/__tests__/__fixtures__/clean-step-for-empty-doc.json';
import { ACK_MAX_TRY } from '../../helpers/const';
import type { StepsPayload } from '../../types';
import { catchupv2 } from '../catchupv2';
import type { DocumentService } from '../document-service';

const proseMirrorStep = ProseMirrorStep.fromJSON(getSchemaBasedOnStage('stage0'), step);
const editorState = EditorState.create({ schema: defaultSchema });

type MockCollabState = { version?: number } | undefined;
function mockCollabState(state: MockCollabState) {
	const mock = jest.mocked(getCollabState);
	if (!state) {
		mock.mockReturnValue(undefined);
	} else if (state.version === undefined) {
		// @ts-expect-error Verify the missing-version handling for malformed collaboration state.
		mock.mockReturnValue({ unconfirmed: [] });
	} else {
		mock.mockReturnValue({ version: state.version, unconfirmed: [] });
	}
}

function mockSendableSteps(
	steps: readonly ProseMirrorStep[],
	origins: readonly Transaction[] = [],
) {
	jest.mocked(sendableSteps).mockReturnValue({ version: 1, clientID: 'client', steps, origins });
}

function remoteStep(clientId: string, userId: string): ReplaceStepPM {
	return {
		stepType: 'replace',
		clientId,
		userId,
		from: 0,
		to: 0,
		slice: { content: [], openStart: 0, openEnd: 0 },
	};
}

describe('document-service', () => {
	afterEach(() => jest.clearAllMocks());
	afterAll(() => {
		jest.resetAllMocks();
	});

	describe('steps', () => {
		describe('commitUnconfirmedSteps', () => {
			let service: DocumentService;
			let analyticsMock: AnalyticsHelper;
			beforeEach(() => {
				jest.useFakeTimers({ doNotFake: ['performance'] });
				const mocks = createMockService();
				analyticsMock = mocks.analyticsHelperMock;
				service = mocks.service;
				jest.spyOn(service, 'getUnconfirmedSteps');
				jest.spyOn(service, 'getUnconfirmedStepsOrigins');
				jest.spyOn(service, 'sendStepsFromCurrentState');
			});

			afterEach(() => {
				jest.useRealTimers();
			});

			const runCommitUnconfirmedStepsTest = async ({
				collabState,
				expectedVersion = 0,
				expectErrorAnalytics = false,
				errorAnalyticsParams,
			}: {
				collabState: MockCollabState;
				errorAnalyticsParams: any;
				expectedVersion: number;
				expectErrorAnalytics: boolean;
			}) => {
				expect.assertions(expectErrorAnalytics ? 5 : 3);

				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([proseMirrorStep]);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([editorState.tr]);
				service.setup({
					getState: jest.fn(),
					onSyncUpError: jest.fn(),
					clientId: 'test',
				});

				mockCollabState(collabState);
				const commitPromise = service.commitUnconfirmedSteps('publish');
				const expectThrowPromise = expect(commitPromise).rejects.toThrow(
					"Can't sync up with Collab Service",
				);

				await jest.advanceTimersByTimeAsync(500 * (ACK_MAX_TRY + 1));

				await expectThrowPromise;
				expect(service.sendStepsFromCurrentState).toHaveBeenCalledTimes(61);
				expect(service['onSyncUpError']).toHaveBeenCalledWith({
					clientId: 'test',
					lengthOfUnconfirmedSteps: 1,
					maxRetries: 60,
					tries: 61,
					version: expectedVersion,
				});
				if (expectErrorAnalytics) {
					expect(analyticsMock.sendErrorEvent).toHaveBeenCalledTimes(64);
					expect(analyticsMock.sendErrorEvent).toHaveBeenCalledWith(
						new Error(errorAnalyticsParams.errorMessage),
						errorAnalyticsParams.errorContext,
					);
				}
			};

			it('Does nothing if there are no steps to be saved', async () => {
				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([]);

				await service.commitUnconfirmedSteps('publish');
				expect(service.getUnconfirmedSteps).toHaveBeenCalledTimes(1);
				expect(service.getUnconfirmedStepsOrigins).not.toHaveBeenCalled();
				expect(service.sendStepsFromCurrentState).not.toHaveBeenCalled();
			});

			it('Calls sendStepsFromCurrentState if there are some steps to save', async () => {
				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([proseMirrorStep]);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([editorState.tr]);
				const commitPromise = service.commitUnconfirmedSteps('publish');
				await Promise.resolve(); // Force commitUnconfirmedSteps to start executing until the first sleep
				// Mock all steps being committed
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([]);
				await jest.advanceTimersByTimeAsync(500);
				await commitPromise;
				expect(service.sendStepsFromCurrentState).toHaveBeenCalledTimes(1);

				expect(true).toEqual(true);
			});

			it('Keeps calling sendStepsFromCurrentState if the steps to save have not been saved yet', async () => {
				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([proseMirrorStep]);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([editorState.tr]);
				const commitPromise = service.commitUnconfirmedSteps('publish');
				await jest.advanceTimersByTimeAsync(1000);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([]);
				await jest.advanceTimersByTimeAsync(500);
				await commitPromise;
				expect(service.sendStepsFromCurrentState).toHaveBeenCalledTimes(3);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledTimes(1);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledWith(
					'commitUnconfirmedSteps',
					'SUCCESS',
					{
						latency: undefined,
						numUnconfirmedSteps: 1,
					},
				);
			});

			it('Keeps track of transaction to see if it has been comitted', async () => {
				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([proseMirrorStep]);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([editorState.tr]);
				const commitPromise = service.commitUnconfirmedSteps('publish');
				await jest.advanceTimersByTimeAsync(500);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([
					editorState.tr, // The step has now been committed
				]);
				await jest.advanceTimersByTimeAsync(500);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([]);
				await commitPromise;
				expect(service.sendStepsFromCurrentState).toHaveBeenCalledTimes(2);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledWith(
					'commitUnconfirmedSteps',
					'SUCCESS',
					{
						latency: undefined,
						numUnconfirmedSteps: 1,
					},
				);
			});

			it('Stops trying to commit steps when there are no more steps to save', async () => {
				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([proseMirrorStep]);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([editorState.tr]);
				const commitPromise = service.commitUnconfirmedSteps('publish');
				await Promise.resolve(); // Force commitUnconfirmedSteps to start executing until the first sleep
				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([]);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([]);
				await jest.advanceTimersByTimeAsync(500);
				await commitPromise;
				expect(service.sendStepsFromCurrentState).toHaveBeenCalledTimes(1);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledWith(
					'commitUnconfirmedSteps',
					'SUCCESS',
					{
						latency: undefined,
						numUnconfirmedSteps: 1,
					},
				);
			});

			it('Throws an error when it retries too many times to save steps', async () => {
				expect.assertions(7);
				jest.mocked(service.getUnconfirmedSteps).mockReturnValue([proseMirrorStep]);
				jest.mocked(service.getUnconfirmedStepsOrigins).mockReturnValue([editorState.tr]);
				jest.mocked(service.sendStepsFromCurrentState).mockImplementation(() => {});
				const commitPromise = service.commitUnconfirmedSteps('publish');
				// Call done when the commitPromise throws
				const expectThrowPromise = expect(commitPromise).rejects.toThrow(
					"Can't sync up with Collab Service",
				);

				await jest.advanceTimersByTimeAsync(500 * (ACK_MAX_TRY + 1));
				await expectThrowPromise;
				expect(service.sendStepsFromCurrentState).toHaveBeenCalledTimes(61);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledTimes(1);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledWith(
					'commitUnconfirmedSteps',
					'FAILURE',
					{
						latency: undefined,
						numUnconfirmedSteps: 1,
					},
				);
				expect(analyticsMock.sendErrorEvent).toHaveBeenCalledTimes(2);
				expect(analyticsMock.sendErrorEvent).toHaveBeenNthCalledWith(
					1,
					new Error('Editor state is undefined'),
					'commitUnconfirmedSteps called without state',
				);
				expect(analyticsMock.sendErrorEvent).toHaveBeenNthCalledWith(
					2,
					new CantSyncUpError(
						"Can't sync up with Collab Service: unable to send unconfirmed steps and max retry reached",
						{
							unconfirmedStepsInfo:
								"{ type: 'replace', contentTypes: 'text', stepSizeInBytes: 87 }",
						},
					),
					'Error while committing unconfirmed steps',
				);
			});

			it('Calls onSyncUpError when it failed to commit steps', async () => {
				await runCommitUnconfirmedStepsTest({
					collabState: { version: 1 },
					expectedVersion: 1,
					expectErrorAnalytics: false,
					errorAnalyticsParams: {},
				});
			});

			it('Calls onSyncUpError when it failed to commit steps, version 0 for missing collab state and log error event', async () => {
				await runCommitUnconfirmedStepsTest({
					collabState: undefined,
					expectedVersion: 0,
					expectErrorAnalytics: true,
					errorAnalyticsParams: {
						errorMessage: 'No collab state when calling ProseMirror function',
						errorContext: 'collab-provider: commitUnconfirmedSteps called without collab state',
					},
				});
			});

			it('Calls onSyncUpError when it failed to commit steps, version 0 for collab state missing version info and log error event', async () => {
				await runCommitUnconfirmedStepsTest({
					collabState: {},
					expectedVersion: 0,
					expectErrorAnalytics: true,
					errorAnalyticsParams: {
						errorMessage: 'Collab state missing version info when calling ProseMirror function',
						errorContext:
							'collab-provider: commitUnconfirmedSteps called with collab state missing version info',
					},
				});
			});
		});

		describe('getFinalAcknowledgedState', () => {
			afterEach(() => {
				jest.useRealTimers();
			});

			beforeEach(() => {
				jest.useFakeTimers({ doNotFake: ['performance'] });
			});

			it('Returns current document state after trying to commit all steps', async () => {
				const mocks = createMockService();
				const analyticsMock = mocks.analyticsHelperMock;
				const service = mocks.service;
				jest.spyOn(service, 'commitUnconfirmedSteps');
				const currentState = {
					title: null,
					stepVersion: 1,
					content: { version: 1, type: 'doc', content: [] },
				} satisfies Awaited<ReturnType<DocumentService['getCurrentState']>>;
				jest.spyOn(service, 'getCurrentState').mockResolvedValue(currentState);
				jest.mocked(service.commitUnconfirmedSteps).mockResolvedValue(undefined);
				const result = await service.getFinalAcknowledgedState('publish');
				expect(service.commitUnconfirmedSteps).toHaveBeenCalledTimes(1);
				expect(result).toEqual(currentState);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledTimes(1);
				expect(analyticsMock.sendActionEvent).toHaveBeenCalledWith('publishPage', 'SUCCESS', {
					latency: undefined,
				});
			});

			it('Calls reconcile if commitUnconfirmedSteps fails', async () => {
				const { service, fetchReconcileMock, analyticsHelperMock } = createMockService();
				jest.spyOn(service, 'commitUnconfirmedSteps').mockRejectedValue(new Error('My Error'));
				jest.spyOn(service, 'getCurrentState').mockResolvedValue({
					title: 'title',
					stepVersion: 2,
					content: {
						version: 1,
						type: 'doc',
						content: [
							{
								type: 'paragraph',
								content: [
									{
										type: 'text',
										text: 'Hello ',
									},
									{
										type: 'text',
										text: 'world',
										marks: [
											{
												type: 'strong',
											},
										],
									},
								],
							},
						],
					},
				});
				fetchReconcileMock.mockResolvedValue({
					document:
						'{"version":1,"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"This is a sample text para for demo purposes"}]}]}',
					version: 2,
				});

				await service.getFinalAcknowledgedState('publish');
				expect(fetchReconcileMock).toHaveBeenCalledWith(
					'{"version":1,"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Hello "},{"type":"text","text":"world","marks":[{"type":"strong"}]}]}]}',
					'fe-final-ack',
				);
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith('publishPage', 'SUCCESS', {
					latency: undefined,
				});
			});

			it('Throws error when both commitUnconfirmedSteps and reconcile fail', async () => {
				const { service, fetchReconcileMock, analyticsHelperMock } = createMockService();
				jest.spyOn(service, 'commitUnconfirmedSteps').mockRejectedValue(new Error('My Error'));
				jest.spyOn(service, 'getCurrentState').mockResolvedValue({
					title: 'title',
					stepVersion: 2,
					content: {
						version: 1,
						type: 'doc',
						content: [
							{
								type: 'paragraph',
								content: [
									{
										type: 'text',
										text: 'Hello ',
									},
									{
										type: 'text',
										text: 'world',
										marks: [
											{
												type: 'strong',
											},
										],
									},
								],
							},
						],
					},
				});
				fetchReconcileMock.mockRejectedValue(new Error('Failed reconcile'));

				await expect(service.getFinalAcknowledgedState).rejects.toThrow('Failed reconcile');
				expect(service.commitUnconfirmedSteps).toHaveBeenCalledTimes(1);
				expect(fetchReconcileMock).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith('publishPage', 'FAILURE', {
					latency: undefined,
				});
			});
		});

		it('applyLocalSteps calls the provider emit callback', () => {
			const { service, providerEmitCallbackMock } = createMockService();
			service['applyLocalSteps']([proseMirrorStep]);
			expect(providerEmitCallbackMock).toHaveBeenCalledWith('local-steps', {
				steps: [proseMirrorStep],
			});
		});

		describe('getUnconfirmedSteps', () => {
			it('Errors when no state is found', () => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({
					getState: jest.fn(),
					clientId: undefined,
				});
				service.getUnconfirmedSteps();
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(
					new Error('No editor state when calling ProseMirror function'),
					'getUnconfirmedSteps called without state',
				);
				expect(sendableSteps).not.toHaveBeenCalled();
			});

			it('Returns unconfirmed steps from state', () => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({
					getState: jest.fn().mockReturnValue(editorState),
					clientId: undefined,
				});
				mockSendableSteps([proseMirrorStep]);
				const res = service.getUnconfirmedSteps();
				expect(analyticsHelperMock.sendErrorEvent).not.toHaveBeenCalled();
				expect(sendableSteps).toHaveBeenCalledWith(editorState);
				expect(res).toEqual([proseMirrorStep]);
			});
		});

		describe('getUnconfirmedStepsOrigins', () => {
			it('Errors when no state is found', () => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({
					getState: jest.fn(),
					clientId: undefined,
				});
				service.getUnconfirmedStepsOrigins();
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(
					new Error('No editor state when calling ProseMirror function'),
					'getUnconfirmedStepsOrigins called without state',
				);
				expect(sendableSteps).not.toHaveBeenCalled();
			});

			it('Returns unconfirmed steps original transactions from state', () => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({
					getState: jest.fn().mockReturnValue(editorState),
					clientId: undefined,
				});
				const origin = editorState.tr;
				mockSendableSteps([], [origin]);
				const res = service.getUnconfirmedStepsOrigins();
				expect(analyticsHelperMock.sendErrorEvent).not.toHaveBeenCalled();
				expect(sendableSteps).toHaveBeenCalledWith(editorState);
				expect(res).toEqual([origin]);
			});
		});

		describe('processSteps', () => {
			afterAll(() => {
				jest.useRealTimers();
			});
			it('Does nothing if there is no steps to process', () => {
				const { service, providerEmitCallbackMock, analyticsHelperMock } = createMockService();
				service['processSteps']({ steps: [], version: 1 });
				expect(providerEmitCallbackMock).not.toHaveBeenCalled();
				expect(analyticsHelperMock.sendErrorEvent).not.toHaveBeenCalled();
			});

			it('Processes a new step originating from the current client', () => {
				const { service, providerEmitCallbackMock } = createMockService();
				const THIS_CLIENT = 'THIS_CLIENT';
				service['clientId'] = THIS_CLIENT;
				service['processSteps']({
					steps: [remoteStep(THIS_CLIENT, 'test')],
					version: 1,
				});
				expect(providerEmitCallbackMock).toHaveBeenCalledTimes(1);
				expect(providerEmitCallbackMock).toHaveBeenCalledWith('data', {
					json: [remoteStep(THIS_CLIENT, 'test')],
					version: 1,

					userIds: [THIS_CLIENT], // TODO: ED-26957 - Should this userId be a client id (Socket-io id) or a user-userID?
				});
			});

			it('Emits telepointers on a new step ', () => {
				const { service, participantsServiceMock } = createMockService();
				const steps = [remoteStep('client', 'test')];
				service['processSteps']({
					steps,
					version: 1,
				});
				expect(participantsServiceMock.emitTelepointersFromSteps).toHaveBeenCalledWith(steps);
			});

			it('If no steps originate from (i.e. no confirmations on steps we added), try to save our steps again', async () => {
				jest.useFakeTimers();
				jest.spyOn(global, 'setTimeout');
				const { service } = createMockService();
				jest.spyOn(service, 'sendStepsFromCurrentState');
				const THIS_CLIENT = 'THIS_CLIENT';
				service['clientId'] = THIS_CLIENT;
				service['processSteps']({
					steps: [remoteStep('Other Client', 'test')],
					version: 1,
				});
				expect(setTimeout).toHaveBeenCalledTimes(1);
				expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 100);
				expect(service.sendStepsFromCurrentState).not.toHaveBeenCalled(); // Make sure the function is called in the timeout
				await jest.advanceTimersByTimeAsync(100);
				expect(service.sendStepsFromCurrentState).toHaveBeenCalledTimes(1);
			});

			it('Log if error processing when no steps originate from clientId but there are steps from same userId', () => {
				const { service, providerEmitCallbackMock, analyticsHelperMock } = createMockService();
				service['getUserId'] = jest.fn(() => 'testUser');
				service['clientId'] = 'clientId1';
				const mockError = new Error('MyMockError');
				providerEmitCallbackMock.mockImplementation(() => {
					throw mockError;
				});
				service['processSteps']({
					steps: [remoteStep('clientId2', 'testUser')],
					version: 1,
				});
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(
					mockError,
					'Error while processing steps with new clientId',
				);
			});

			it('catchupv2 : Handles errors thrown', () => {
				const { service, providerEmitCallbackMock, analyticsHelperMock } = createMockService({
					featureFlags: {},
				});

				jest.spyOn(service, 'throttledCatchupv2').mockImplementation();
				const mockError = new Error('MyMockError');
				providerEmitCallbackMock.mockImplementation(() => {
					throw mockError;
				});
				// processSteps shouldn't throw
				service['processSteps']({
					steps: [remoteStep('Other Client', 'test')],
					version: 1,
				});
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(
					mockError,
					'Error while processing steps',
				);
				expect(service.throttledCatchupv2).toHaveBeenCalledTimes(1);
			});
		});

		describe('getCurrentState', () => {
			const transformer = new JSONTransformer();
			const mockDocument: JSONDocNode = {
				type: 'doc',
				version: 1,
				content: [
					{
						type: 'paragraph',
						content: [
							{
								text: 'Hello, World!',
								type: 'text',
							},
							{
								text: '/',
								type: 'text',
							},
						],
					},
				],
			};
			const mockPMDocument = transformer.parse(mockDocument);
			// Parsing joins adjacent text nodes that have the same marks.
			const encodedDocument = {
				...mockDocument,
				content: [
					{
						type: 'paragraph',
						content: [{ text: 'Hello, World!/', type: 'text' }],
					},
				],
			};

			it('Encodes current document and returns the current state', async () => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({
					getState: jest.fn().mockReturnValue(EditorState.create({ doc: mockPMDocument })),
					clientId: undefined,
				});
				mockCollabState({ version: 1 });

				const state = await service.getCurrentState();
				expect(state).toEqual({
					content: encodedDocument,
					stepVersion: 1,
				});
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith(
					'getCurrentState',
					'SUCCESS',
					{
						latency: undefined,
					},
				);
			});

			const runGetCurrentStateTest = async ({
				state,
				collabState,
				expectedState,
				actionEventCalls,
				errorEvents,
			}: {
				actionEventCalls: number;
				collabState: MockCollabState;
				errorEvents: Array<[Error, string]>;
				expectedState: any;
				state: any;
			}) => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({
					getState: jest.fn().mockReturnValue(state),
					clientId: undefined,
				});
				mockCollabState(collabState);
				if (expectedState instanceof Error) {
					await expect(service.getCurrentState()).rejects.toThrow();
				} else {
					const state = await service.getCurrentState();
					expect(state).toEqual(expectedState);
				}
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledTimes(actionEventCalls);
				errorEvents.forEach(([error, message]) => {
					expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(error, message);
				});
			};

			it('Handles errors when missing editor state', async () => {
				await runGetCurrentStateTest({
					state: undefined,
					collabState: undefined,
					expectedState: new Error(),
					actionEventCalls: 1,
					errorEvents: [
						[new Error('Editor state is undefined'), 'getCurrentState called without state'],
						[expect.any(Error), 'Error while returning ADF version of current draft document'],
					],
				});
			});

			it('Log error event when missing collab state and using version 0 instead', async () => {
				await runGetCurrentStateTest({
					state: EditorState.create({ doc: mockPMDocument }),
					collabState: undefined,
					expectedState: {
						content: encodedDocument,
						stepVersion: 0,
					},
					actionEventCalls: 1,
					errorEvents: [
						[
							new Error('No collab state when calling ProseMirror function'),
							'collab-provider: getCurrentState called without collab state',
						],
					],
				});
			});

			it('Log error event when collab state missing version 0 and using version 0 instead', async () => {
				await runGetCurrentStateTest({
					state: EditorState.create({ doc: mockPMDocument }),
					collabState: {},
					expectedState: {
						content: encodedDocument,
						stepVersion: 0,
					},
					actionEventCalls: 1,
					errorEvents: [
						[
							new Error('Collab state missing version info when calling ProseMirror function'),
							'collab-provider: getCurrentState called with collab state missing version info',
						],
					],
				});
			});
		});

		describe('processQueue', () => {
			let service: DocumentService;
			let processStepsSpy: jest.Mock<void, [StepsPayload]>;
			let getCurrentPmVersionMock: jest.Mock;

			beforeEach(() => {
				const mocks = createMockService();
				service = mocks.service;
				processStepsSpy = jest.fn(service['processSteps'].bind(service));
				service['processSteps'] = processStepsSpy;
				getCurrentPmVersionMock = jest.fn();
				service.getCurrentPmVersion = getCurrentPmVersionMock;
			});

			it('Does nothing when the queue is paused', () => {
				const stepQueue = service['stepQueue'];
				stepQueue.pauseQueue();
				stepQueue.queueSteps({ steps: [remoteStep('client', 'test')], version: 2 });
				getCurrentPmVersionMock.mockReturnValue(1);
				service['processQueue']();
				expect(processStepsSpy).not.toHaveBeenCalled();
			});

			it('Does nothing when the queue is empty', () => {
				getCurrentPmVersionMock.mockReturnValue(1);
				service['processQueue']();
				expect(processStepsSpy).not.toHaveBeenCalled();
			});

			it('catchupv2 : Processes all the steps in the queue after catchupv2', async () => {
				const mocks = createMockService();
				service = mocks.service;
				processStepsSpy = jest.fn(service['processSteps'].bind(service));
				service['processSteps'] = processStepsSpy;
				getCurrentPmVersionMock = jest.fn();
				service.getCurrentPmVersion = getCurrentPmVersionMock;

				// Mock catchupv2 updating the document version to the first step
				let version = 0;
				getCurrentPmVersionMock.mockImplementation(() => version);
				jest.mocked(catchupv2).mockImplementation(async () => {
					version = 1;
					return false;
				});
				jest.spyOn(service, 'throttledCatchupv2'); // So we can be sure our test is calling catchupv2

				const step1: StepsPayload = {
					steps: [remoteStep('2', '1')],
					version: 2,
				};

				// Load some steps that will be added to the queue (missing step 1)
				service.onStepsAdded(step1);
				await Promise.resolve(); // give chance for catchup to be executed
				expect(catchupv2).toHaveBeenCalled();

				expect(service.throttledCatchupv2).toHaveBeenCalledTimes(1);

				// One for each call
				expect(processStepsSpy).toHaveBeenCalledTimes(1);
				expect(processStepsSpy).toHaveBeenNthCalledWith(1, step1);
			});
		});

		describe('getCurrentPmVersion', () => {
			const setupService = (
				state: any,
				collabState: MockCollabState,
			): { analyticsHelperMock: any; service: any } => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({ getState: jest.fn().mockReturnValue(state), clientId: 'id' });
				mockCollabState(collabState);
				return { service, analyticsHelperMock };
			};

			const expectErrorLoggingAndVersion = (
				analyticsHelperMock: { sendErrorEvent: jest.Mock },
				errorMessage: string,
				errorContext: string,
			): void => {
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(
					new Error(errorMessage),
					errorContext,
				);
			};

			it('Logs error and returns version as 0 when no editor state is setup', () => {
				const { service, analyticsHelperMock } = setupService(undefined, undefined);
				expect(service.getCurrentPmVersion()).toEqual(0);
				expectErrorLoggingAndVersion(
					analyticsHelperMock,
					'No editor state when calling ProseMirror function',
					'getCurrentPmVersion called without state',
				);
			});

			it('Logs error and returns version as 0 when no collab state is setup', () => {
				const { service, analyticsHelperMock } = setupService(editorState, undefined);
				expect(service.getCurrentPmVersion()).toEqual(0);
				expectErrorLoggingAndVersion(
					analyticsHelperMock,
					'No collab state when calling ProseMirror function',
					'collab-provider: getCurrentPmVersion called without collab state',
				);
			});

			it('Logs error and returns version as 0 when collab state missing version info', () => {
				const { service, analyticsHelperMock } = setupService(editorState, {});
				expect(service.getCurrentPmVersion()).toEqual(0);
				expectErrorLoggingAndVersion(
					analyticsHelperMock,
					'Collab state missing version info when calling ProseMirror function',
					'collab-provider: getCurrentPmVersion called with collab state missing version info',
				);
			});

			it('Returns the latest version from the state', () => {
				const { service, analyticsHelperMock } = createMockService();
				service.setup({
					getState: jest.fn().mockReturnValue(editorState),
					clientId: 'id',
				});
				mockCollabState({ version: 1 });
				const returnValue = service.getCurrentPmVersion();
				expect(returnValue).toEqual(1);
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(0);
				expect(getCollabState).toHaveBeenCalledTimes(1);
				expect(getCollabState).toHaveBeenCalledWith(editorState);
			});
		});
	});

	it('does not commit for merging if not ready to commit', () => {
		const { service, participantsServiceMock, commitStepServiceMock } = createMockService();

		jest.mocked(participantsServiceMock.getCollabMode).mockReturnValue('single');
		jest.mocked(commitStepServiceMock.getReadyToCommitStatus).mockReturnValue(false);
		mockSendableSteps([proseMirrorStep], [editorState.tr]);
		service.send(null, null, editorState);

		expect(commitStepServiceMock.commitStepQueue).not.toHaveBeenCalled();
	});

	it('commits step if ready to commit', () => {
		const { service, participantsServiceMock, commitStepServiceMock } = createMockService();

		jest.mocked(participantsServiceMock.getCollabMode).mockReturnValue('single');
		jest.mocked(commitStepServiceMock.getReadyToCommitStatus).mockReturnValue(true);
		mockSendableSteps([proseMirrorStep], [editorState.tr]);
		service.send(null, null, editorState);

		expect(commitStepServiceMock.commitStepQueue).toHaveBeenCalled();
	});

	it('locks the step to prevent merge if ready to commit', () => {
		const { service, participantsServiceMock, commitStepServiceMock } = createMockService();

		jest.mocked(participantsServiceMock.getCollabMode).mockReturnValue('single');
		jest.mocked(commitStepServiceMock.getReadyToCommitStatus).mockReturnValue(true);

		const createDoc = doc(p('Hello Old or New World'));
		const node = createDoc(defaultSchema);
		const mockStep = new ReplaceStep(1, 1, node.slice(0, node.content.size));
		const mockTr = new Transaction(node);
		jest.spyOn(mockTr, 'setMeta');

		mockSendableSteps([mockStep], [mockTr]);
		service.send(null, null, editorState);

		expect(mockTr.setMeta).toHaveBeenCalledWith('mergeIsLocked', true);
		expect(commitStepServiceMock.commitStepQueue).toHaveBeenCalled();
	});
});
