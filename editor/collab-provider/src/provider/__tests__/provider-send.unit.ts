/* eslint-disable
  @atlaskit/design-system/no-to-match-snapshot,
  @atlaskit/design-system/no-unsafe-inline-snapshot
  -- TODO(IND-4952): existing snapshot tests will be removed in a follow-up cleanup PR.
  See https://hello.atlassian.net/wiki/spaces/afm/pages/7146174189/LDR+Unit+Tests+-+Ban+Snapshot+tests+in+Platform
  and raise concerns in https://atlassian.enterprise.slack.com/archives/C0BD4K40BLH
*/

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { AnalyticsWebClient } from '@atlaskit/analytics-listeners/types';
import { Slice } from '@atlaskit/editor-prosemirror/model';
import { EditorState } from '@atlaskit/editor-prosemirror/state';
import { ReplaceStep } from '@atlaskit/editor-prosemirror/transform';
import type { Step } from '@atlaskit/editor-prosemirror/transform-override';
import { createEditorState } from '@atlaskit/editor-test-helpers/create-editor-state';
import { doc, p } from '@atlaskit/editor-test-helpers/doc-builder';
import { getCollabState, sendableSteps } from '@atlaskit/prosemirror-collab';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import type { Provider } from '..';
import { DocumentService } from '../../document/document-service';
import { EVENT_STATUS, CatchupEventReason } from '../../helpers/const';
import { createSocketIOCollabProvider } from '../../socket-io-provider';
import { AcknowledgementResponseTypes } from '../../types';

/**
 * This file was identified as having accessibility violations.
 * The violations have been temporarily suppressed to allow for incremental fixing.
 * Please run accessibility checks and remove this suppression when all issues are resolved.
 */
skipAutoA11yFile();

jest.mock('lodash/throttle', () => jest.fn((fn) => fn));
jest.mock('@atlaskit/prosemirror-collab', () => {
	const originPC = jest.requireActual('@atlaskit/prosemirror-collab');
	return {
		...originPC,
		sendableSteps: jest.fn(),
		getCollabState: jest.fn(),
	};
});

function getDocumentService(provider: Provider): DocumentService {
	const service = provider['documentService'];
	if (!(service instanceof DocumentService)) {
		throw new Error('The provider was expected to have a document service');
	}
	return service;
}

describe('#sendData', () => {
	jest.useFakeTimers();
	let fakeStep: Step;
	let anyEditorState: EditorState;
	let provider: Provider;
	let commitServiceBroadcastSpy: jest.SpyInstance;
	let requestAnimationFrameSpy: jest.SpiedFunction<typeof window.requestAnimationFrame>;
	let fakeAnalyticsWebClient: AnalyticsWebClient;
	const documentAri = 'ari:cloud:confluence:ABC:page/testpage';

	beforeEach(() => {
		fakeAnalyticsWebClient = {
			sendOperationalEvent: jest.fn(),
			sendScreenEvent: jest.fn(),
			sendTrackEvent: jest.fn(),
			sendUIEvent: jest.fn(),
		};
		const testProviderConfigWithAnalytics = {
			url: `http://provider-url:6661`,
			documentAri: documentAri,
			userId: 'user-123',
			productInfo: {
				product: 'confluence',
				subProduct: 'live',
			},
			analyticsClient: fakeAnalyticsWebClient,
		};
		provider = createSocketIOCollabProvider(testProviderConfigWithAnalytics);

		provider['channel']['connected'] = true;

		jest.runOnlyPendingTimers();
		jest.clearAllTimers();

		const commitStepServiceMock = getDocumentService(provider)['commitStepService'];
		const broadcast = jest.fn(commitStepServiceMock['broadcast']);
		commitStepServiceMock['broadcast'] = broadcast;
		commitServiceBroadcastSpy = broadcast;

		fakeStep = new ReplaceStep(1, 1, Slice.empty);

		const { collab } = jest.requireActual<typeof import('@atlaskit/prosemirror-collab')>(
			'@atlaskit/prosemirror-collab',
		);
		anyEditorState = EditorState.create({
			doc: doc(p('lol'))(defaultSchema),
			plugins: [collab({ clientID: 3771180701 })],
		});

		const getStateMock = () => anyEditorState;
		provider.initialize(getStateMock);

		// So we can check sendOperationalEvent is called
		requestAnimationFrameSpy = jest
			.spyOn(window, 'requestAnimationFrame')
			.mockImplementation((cb) => {
				cb(0);
				return 0;
			});
	});

	afterEach(() => {
		jest.clearAllMocks();
		jest.runOnlyPendingTimers();
	});

	it('catchupv2 : triggers catchupv2 on processSteps failure', () => {
		const documentService = getDocumentService(provider);
		const catchupv2Spy = jest.fn(documentService['catchupv2']);
		documentService['catchupv2'] = catchupv2Spy;
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		// A transport response can contain an invalid step list despite its declared type.
		Reflect.apply(documentService['processSteps'], documentService, [
			{ version: 1625, steps: 'hot garbarge' },
		]);

		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				collabService: 'ncs',
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				network: {
					status: 'ONLINE',
				},
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				errorCode: undefined,
				errorStack: expect.any(String),
				errorName: 'TypeError',
				errorMessage: 'Error while processing steps',
				originalErrorMessage: 'steps.map is not a function',
			},
			nonPrivacySafeAttributes: {
				error: new TypeError('steps.map is not a function'),
			},
			source: 'unknown',
			tags: ['editor'],
		});
		expect(catchupv2Spy).toHaveBeenCalledTimes(1);
		expect(catchupv2Spy).toHaveBeenCalledWith(
			CatchupEventReason.PROCESS_STEPS,
			undefined,
			undefined,
		);
	});

	it('broadcasts message to steps:commit when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);
		expect(commitServiceBroadcastSpy).toHaveBeenCalledWith(
			'steps:commit',
			expect.anything(),
			expect.any(Function),
		);
	});

	it('serializes steps with clientId and userId when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);
		expect(commitServiceBroadcastSpy).toHaveBeenCalledWith(
			'steps:commit',
			expect.objectContaining({
				steps: [
					expect.objectContaining({
						...fakeStep.toJSON(),
						userId: 'user-123',
					}),
				],
			}),
			expect.any(Function),
		);
	});

	it.skip('calls onStepsAdded on successful response when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);

		const ackCallback = commitServiceBroadcastSpy.mock.calls[0][2];

		provider['emit'] = jest.fn(() => provider);
		jest.spyOn(global.Math, 'random').mockReturnValue(0.069);

		ackCallback({
			type: AcknowledgementResponseTypes.SUCCESS,
			version: 2,
		});

		expect(provider['emit']).toHaveBeenCalledWith('data', {
			json: [
				{
					clientId: 3771180701,
					from: 1,
					stepType: 'replace',
					to: 1,
					userId: undefined,
				},
			],
			userIds: [3771180701],
			version: 2,
		});
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'addSteps',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				eventStatus: EVENT_STATUS.SUCCESS_10x_SAMPLED,
				type: 'ACCEPTED',
				latency: 0,
				stepType: {
					replace: 1,
				},
			},
			tags: ['editor'],
			source: 'unknown',
		});

		requestAnimationFrameSpy.mockRestore();
		jest.spyOn(global.Math, 'random').mockRestore();
	});

	it.skip('handles step conflicts due to late head version update when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);

		const ackCallback = commitServiceBroadcastSpy.mock.calls[0][2];

		provider['emit'] = jest.fn(() => provider);
		jest.spyOn(global.Math, 'random').mockReturnValue(0.069);

		ackCallback({
			type: AcknowledgementResponseTypes.ERROR,
			error: { data: { code: 'HEAD_VERSION_UPDATE_FAILED' } },
		});

		expect(provider['emit']).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);

		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(2);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenNthCalledWith(2, {
			action: 'addSteps',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				subProduct: 'live',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				eventStatus: 'FAILURE',
				type: 'REJECTED',
				latency: 0,
			},
			tags: ['editor'],
			source: 'unknown',
		});
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				errorCode: 'HEAD_VERSION_UPDATE_FAILED',
				errorMessage: 'Error while adding steps - Acknowledgement Error',
				originalErrorMessage: undefined,
			},
			nonPrivacySafeAttributes: {
				error: {
					data: {
						code: 'HEAD_VERSION_UPDATE_FAILED',
					},
				},
			},
			tags: ['editor'],
			source: 'unknown',
		});

		requestAnimationFrameSpy.mockRestore();
		jest.spyOn(global.Math, 'random').mockRestore();
	});

	it.skip('handles step conflicts due to version number already exists error when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);

		const ackCallback = commitServiceBroadcastSpy.mock.calls[0][2];

		provider['emit'] = jest.fn(() => provider);
		jest.spyOn(global.Math, 'random').mockReturnValue(0.069);

		ackCallback({
			type: AcknowledgementResponseTypes.ERROR,
			error: { data: { code: 'VERSION_NUMBER_ALREADY_EXISTS' } },
		});

		expect(provider['emit']).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(2);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenNthCalledWith(2, {
			action: 'addSteps',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				eventStatus: 'FAILURE',
				type: 'REJECTED',
				latency: 0,
			},
			tags: ['editor'],
			source: 'unknown',
		});
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				errorCode: 'VERSION_NUMBER_ALREADY_EXISTS',
				errorMessage: 'Error while adding steps - Acknowledgement Error',
				originalErrorMessage: undefined,
			},
			nonPrivacySafeAttributes: {
				error: {
					data: {
						code: 'VERSION_NUMBER_ALREADY_EXISTS',
					},
				},
			},
			tags: ['editor'],
			source: 'unknown',
		});

		requestAnimationFrameSpy.mockRestore();
		jest.spyOn(global.Math, 'random').mockRestore();
	});

	it('auto-triggers a step commit on step conflict when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);

		const ackCallback = commitServiceBroadcastSpy.mock.calls[0][2];

		provider['emit'] = jest.fn(() => provider);
		jest.spyOn(global.Math, 'random').mockReturnValue(0.069);

		jest.spyOn(getDocumentService(provider), 'sendStepsFromCurrentState');
		ackCallback({
			type: AcknowledgementResponseTypes.ERROR,
			error: { data: { code: 'VERSION_NUMBER_ALREADY_EXISTS' } },
		});
		expect(getDocumentService(provider).sendStepsFromCurrentState).not.toHaveBeenCalled();

		// Fast forward and exhaust only currently pending timers
		// (but not any new timers that get created during that process)
		jest.runOnlyPendingTimers();

		expect(getDocumentService(provider).sendStepsFromCurrentState).toHaveBeenCalledTimes(1);
		expect(getDocumentService(provider).sendStepsFromCurrentState).toHaveBeenCalledWith();

		requestAnimationFrameSpy.mockRestore();
		jest.spyOn(global.Math, 'random').mockRestore();
	});

	// TODO: ED-26957 - Jest 29 upgrade Expected number of calls: 2
	it.skip('handles technical error response when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);

		const ackCallback = commitServiceBroadcastSpy.mock.calls[0][2];

		provider['emit'] = jest.fn(() => provider);
		jest.spyOn(global.Math, 'random').mockReturnValue(0.069);

		ackCallback({
			type: AcknowledgementResponseTypes.ERROR,
			error: { data: { code: 'SOME_TECHNICAL_ERROR' } },
		});

		expect(provider['emit']).toHaveBeenCalledTimes(1);
		// expect(provider['emit']).toHaveBeenCalledWith('error', {
		//   code: 'INTERNAL_SERVICE_ERROR',
		//   message: 'Collab service has experienced an internal server error',
		//   status: 500,
		// });
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(2);

		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenNthCalledWith(1, {
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				errorCode: 'SOME_TECHNICAL_ERROR',
				errorMessage: 'Error handled',
				errorName: undefined,
				originalErrorMessage: undefined,
			},
			nonPrivacySafeAttributes: {
				error: {
					data: {
						code: 'SOME_TECHNICAL_ERROR',
					},
				},
			},
			tags: ['editor'],
			source: 'unknown',
		});
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'addSteps',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				eventStatus: 'FAILURE',
				type: 'ERROR',
				latency: 0,
			},
			tags: ['editor'],
			source: 'unknown',
		});
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenNthCalledWith(2, {
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				errorCode: 'SOME_TECHNICAL_ERROR',
				errorMessage: 'Error while adding steps - Acknowledgement Error',
				originalErrorMessage: undefined,
			},
			nonPrivacySafeAttributes: {
				error: {
					data: {
						code: 'SOME_TECHNICAL_ERROR',
					},
				},
			},
			tags: ['editor'],
			source: 'unknown',
		});

		requestAnimationFrameSpy.mockRestore();
		jest.spyOn(global.Math, 'random').mockRestore();
	});

	// Ignored via go/ees007
	// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
	// FIXME: Jest 29 upgrade - Expected number of calls: 2
	it.skip('emits analytics event on invalid acknowledgement when there are sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [fakeStep],
		});
		jest.mocked(getCollabState).mockReturnValue({ version: 1, unconfirmed: [] });

		provider.send(null, null, anyEditorState);

		const ackCallback = commitServiceBroadcastSpy.mock.calls[0][2];

		provider['emit'] = jest.fn(() => provider);
		jest.spyOn(global.Math, 'random').mockReturnValue(0.069);

		ackCallback({ wat: true });

		expect(provider['emit']).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				subProduct: 'live',
				errorName: 'Error',
				errorMessage: 'Error while adding steps - Invalid Acknowledgement',
				originalErrorMessage: undefined,
			},
			nonPrivacySafeAttributes: {
				error: new Error('Response type: No response type'),
			},
			tags: ['editor'],
			source: 'unknown',
		});

		requestAnimationFrameSpy.mockRestore();
		jest.spyOn(global.Math, 'random').mockRestore();
	});

	it('does not send a broadcast message when no sendable steps are returned', () => {
		jest.mocked(sendableSteps).mockReturnValue(null);

		provider.send(null, null, anyEditorState);

		expect(commitServiceBroadcastSpy).not.toHaveBeenCalled();
	});

	it('does not send a broadcast message when there are no sendable steps', () => {
		jest.mocked(sendableSteps).mockReturnValue({
			clientID: 3771180701,
			version: 1,
			origins: [],
			steps: [],
		});

		provider.send(null, null, anyEditorState);

		expect(commitServiceBroadcastSpy).not.toHaveBeenCalled();
	});

	it('logs the obfuscated steps', async () => {
		provider['isViewOnly'] = jest.fn(() => true);

		const createDoc = doc(p('Hello Old or New World'));
		const node = createDoc(defaultSchema);

		// Create a mock replace step from the node slice.
		const mockStep = new ReplaceStep(1, 1, node.slice(0, node.content.size));

		jest
			.mocked(sendableSteps)
			.mockReturnValueOnce({
				clientID: 3771180701,
				version: 1,
				origins: [],
				steps: [mockStep],
			})
			.mockReturnValueOnce({
				clientID: 3771180701,
				version: 1,
				origins: [],
				steps: [mockStep],
			});

		provider.send(null, createEditorState(createDoc), createEditorState(createDoc));

		await jest.advanceTimersByTimeAsync(1000);

		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalled();

		const { attributes } = jest.mocked(fakeAnalyticsWebClient.sendTrackEvent).mock.calls[1][0];

		expect(attributes).toMatchObject({
			stepsFromOldState:
				'[{"stepType":{"type":"replace","contentTypes":"paragraph"},"stepContent":[{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Lorem Ips um Dol Orsit"}],"attrs":{"localId":null}}]}],"stepPositions":{"from":1,"to":1}}]',
			stepsFromNewState:
				'[{"stepType":{"type":"replace","contentTypes":"paragraph"},"stepContent":[{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Lorem Ips um Dol Orsit"}],"attrs":{"localId":null}}]}],"stepPositions":{"from":1,"to":1}}]',
		});
	});

	it('logs an empty string when no steps are present', async () => {
		provider['isViewOnly'] = jest.fn(() => true);

		const createDoc = doc(p('Hello Old or New World'));

		jest.mocked(sendableSteps).mockReturnValueOnce(null).mockReturnValueOnce(null);

		provider.send(null, createEditorState(createDoc), createEditorState(createDoc));

		await jest.advanceTimersToNextTimerAsync(1);

		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalled();

		const { attributes } = jest.mocked(fakeAnalyticsWebClient.sendTrackEvent).mock.calls[1][0];

		expect(attributes).toHaveProperty('stepsFromOldState', '');
		expect(attributes).toHaveProperty('stepsFromNewState', '');
	});
});
