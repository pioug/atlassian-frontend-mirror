jest.useFakeTimers({ doNotFake: ['nextTick', 'performance'] });

jest.mock('@atlaskit/prosemirror-collab', () => ({
	sendableSteps: (state: any) => state.collab,
	getCollabState: (state: any) => state.collab,
}));

jest.mock('../../channel', () => {
	const events = new Map<string, (...args: any) => {}>();

	function Channel() {
		return {
			emit: (event: string, ...args: any[]) => {
				const handler = events.get(event);
				if (handler) {
					handler(...args);
				}
			},
			on: jest.fn().mockImplementation(function (this: any, eventName, callback) {
				events.set(eventName, callback);
				// Ignored via go/ees005
				return this;
			}),
			connect: jest.fn(),
			disconnect: jest.fn(),
			getConnected: () => true,
			broadcast: () => jest.fn(),
			fetchCatchupv2: () => jest.fn(),
			sendMetadata: () => jest.fn(),
			fetchReconcile: () => jest.fn(),
		};
	}
	return {
		Channel,
	};
});

jest.mock('../../document/catchupv2', () => {
	return {
		catchupv2: jest.fn().mockImplementation(() => Promise.resolve()),
	};
});

jest.mock('lodash/throttle', () => jest.fn((fn) => fn));

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { UserPermitType } from '@atlaskit/editor-common/collab';
import { Node, Slice } from '@atlaskit/editor-prosemirror/model';
import { EditorState } from '@atlaskit/editor-prosemirror/state';
import { ReplaceStep } from '@atlaskit/editor-prosemirror/transform';
import { nextTick } from '@atlaskit/editor-test-helpers/next-tick';
import ProseMirrorCollab from '@atlaskit/prosemirror-collab';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { Provider } from '../';
import { MAX_STEP_REJECTED_ERROR } from '../';
import { nextProviderEvent } from '../../__tests__/_next-provider-event';
import AnalyticsHelper from '../../analytics/analytics-helper';
import { Api } from '../../api/api';
import { NullApi } from '../../api/null-api';
import { Channel } from '../../channel';
import { catchupv2 } from '../../document/catchupv2';
import { DocumentService } from '../../document/document-service';
import { NullDocumentService } from '../../document/null-document-service';
import { ProviderInitialisationError } from '../../errors/custom-errors';
import type { InternalError } from '../../errors/internal-errors';
import { INTERNAL_ERROR_CODE } from '../../errors/internal-errors';
import { NCS_ERROR_CODE } from '../../errors/ncs-errors';
import { ACK_MAX_TRY, CatchupEventReason } from '../../helpers/const';
import * as Utilities from '../../helpers/utils';
import * as Telepointer from '../../participants/telepointers-helper';
import { createSocketIOCollabProvider } from '../../socket-io-provider';
import type { InitialDraft } from '../../types';
import { CommitStepService } from '../commit-step';

const testProviderConfig = {
	url: `http://provider-url:66661`,
	documentAri: 'ari:cloud:confluence:ABC:page/testpage',
};

const initialDraftDocument: InitialDraft['document'] = {
	type: 'doc',
	version: 1,
	content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Test document' }] }],
};

const earlyInitDocument: InitialDraft['document'] = {
	type: 'doc',
	version: 1,
	content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Early init document' }] }],
};

function getDocumentService(provider: Provider): DocumentService {
	const service = provider['documentService'];
	if (!(service instanceof DocumentService)) {
		throw new Error('Expected an editing provider with a document service');
	}
	return service;
}

const testProviderConfigWithDraft = {
	initialDraft: {
		document: initialDraftDocument,
		version: 1,
		metadata: { title: 'random-title' },
	},
	...testProviderConfig,
	isBufferingEnabled: true,
};

const testProviderPresenceConfig = {
	...testProviderConfig,
	isPresenceOnly: true,
};

const clientId = 'some-random-prosemirror-client-Id';

const editorState: any = {
	plugins: [
		{
			key: 'collab$',
			spec: {
				config: {
					clientID: clientId,
				},
			},
		},
	],
	collab: {
		steps: [],
		origins: [],
		version: 0,
	},
	doc: Node.fromJSON(defaultSchema, {
		type: 'doc',
		content: [
			{
				type: 'paragraph',
				content: [
					{ type: 'text', text: 'Hello, World!' },
					{
						// Add a node that looks different in ADF
						type: 'text',
						marks: [
							{
								type: 'typeAheadQuery',
								attrs: {
									trigger: '/',
								},
							},
						],
						text: '/',
					},
				],
			},
		],
	}),
};

describe('Provider', () => {
	let channel: any;

	beforeEach(() => {
		const analyticsHelper = new AnalyticsHelper(testProviderConfig.documentAri);
		channel = new Channel(
			{
				...testProviderConfig,
				createSocket: () => {
					throw new Error('Unexpected socket connection in the channel mock');
				},
			},
			analyticsHelper,
		);
	});

	afterEach(jest.clearAllMocks);

	describe('setup', () => {
		it('forwards channel recovery requests to the host product', () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const onRecoveryRequired = jest.fn();
			provider.on('recovery:required', onRecoveryRequired);
			provider.setup({ getState: () => editorState });

			const payload = { reason: 'steps_migration' };
			channel.emit('recovery:required', payload);

			expect(onRecoveryRequired).toHaveBeenCalledTimes(1);
			expect(onRecoveryRequired).toHaveBeenCalledWith(payload);
		});

		it.each([undefined, null, {}, { reason: 404 }])(
			'ignores malformed recovery requests: %p',
			(payload) => {
				const provider = createSocketIOCollabProvider(testProviderConfig);
				const onRecoveryRequired = jest.fn();
				provider.on('recovery:required', onRecoveryRequired);
				provider.setup({ getState: () => editorState });

				channel.emit('recovery:required', payload);

				expect(onRecoveryRequired).not.toHaveBeenCalled();
			},
		);

		it('Should throw an error when cookies are not enabled', () => {
			const sendErrorEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendErrorEvent');
			Object.defineProperty(global.navigator, 'cookieEnabled', {
				value: false,
				writable: true,
			});
			const provider = createSocketIOCollabProvider(testProviderConfig);
			expect(() => {
				provider.setup({ getState: () => editorState });
			}).toThrow('Cookies are not enabled. Please enable cookies to use collaborative editing.');
			expect(sendErrorEventSpy).toHaveBeenCalledWith(
				new ProviderInitialisationError(
					'Cookies are not enabled. Please enable cookies to use collaborative editing.',
				),
				'Error while initialising the provider - cookies disabled',
			);
			Object.defineProperty(global.navigator, 'cookieEnabled', {
				value: true,
			});
		});
		it('Should initialize provider and calls catchupv2 on connect', async () => {
			expect.assertions(4);
			const sid = 'expected-sid-123';
			const provider = createSocketIOCollabProvider({
				...testProviderConfigWithDraft,
			});
			const sendStepsFromCurrentStateSpy = jest.spyOn(
				getDocumentService(provider),
				'sendStepsFromCurrentState',
			);
			provider.on('init', (data) => {
				expect(data).toEqual({
					doc: initialDraftDocument,
					version: 1,
					metadata: { title: 'random-title' },
				});
			});
			provider.setup({ getState: () => editorState });
			channel.emit('connected', { sid, initialized: true });
			expect(provider['isProviderInitialized']).toEqual(true);
			expect(provider['isBuffered']).toEqual(true);
			expect(sendStepsFromCurrentStateSpy).toHaveBeenCalledTimes(1);
		});

		it('Should start document setup and channel connection', () => {
			expect.assertions(3);
			const provider = createSocketIOCollabProvider(testProviderConfigWithDraft);
			const mockEditorState = jest.fn(() => editorState);
			const documentSetupSpy = jest.spyOn(getDocumentService(provider), 'setup');
			const initializeChannelSpy = jest.fn(provider['initializeChannel']);
			provider['initializeChannel'] = initializeChannelSpy;
			provider.setup({ getState: mockEditorState });
			expect(documentSetupSpy).toHaveBeenCalledTimes(1);
			expect(documentSetupSpy).toHaveBeenCalledWith({
				getState: mockEditorState,
				clientId: 'some-random-prosemirror-client-Id',
				onSyncUpError: undefined,
			});
			expect(initializeChannelSpy).toHaveBeenCalledTimes(1);
		});
		it('Should fire analytics events on initialization and buffering', async () => {
			expect.assertions(3);
			const sid = 'expected-sid-123';
			const provider = createSocketIOCollabProvider(testProviderConfigWithDraft);
			const sendActionEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');
			provider.on('init', (data) => {
				expect(data).toEqual({
					doc: initialDraftDocument,
					version: 1,
					metadata: { title: 'random-title' },
				});
			});
			provider.setup({ getState: () => editorState });
			expect(sendActionEventSpy).toHaveBeenCalledWith('providerInitialized', 'INFO', {
				isBuffered: true,
			});
			channel.emit('connected', { sid, initialized: true });
			expect(sendActionEventSpy).toHaveBeenCalledWith('hasUnconfirmedSteps', 'INFO', {
				numUnconfirmedSteps: 0,
			});
		});

		it('Should use DocumentService and Api when isPresenceOnly is false', () => {
			const provider = createSocketIOCollabProvider(testProviderConfigWithDraft);
			expect(provider['documentService']).toBeInstanceOf(DocumentService);
			expect(provider['api']).toBeInstanceOf(Api);
		});
	});

	describe('setupForPresenceOnly', () => {
		it('Should throw an error when cookies are not enabled', () => {
			const sendErrorEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendErrorEvent');
			Object.defineProperty(global.navigator, 'cookieEnabled', {
				value: false,
				writable: true,
			});
			const provider = createSocketIOCollabProvider(testProviderPresenceConfig);
			expect(() => {
				provider.setupForPresenceOnly(clientId);
			}).toThrow('Cookies are not enabled. Please enable cookies to use collaborative editing.');
			expect(sendErrorEventSpy).toHaveBeenCalledWith(
				new ProviderInitialisationError(
					'Cookies are not enabled. Please enable cookies to use collaborative editing.',
				),
				'Error while initialising the provider - cookies disabled',
			);
			Object.defineProperty(global.navigator, 'cookieEnabled', {
				value: true,
			});
		});

		it('Should call initializeChannel once', () => {
			const provider = createSocketIOCollabProvider(testProviderPresenceConfig);
			const initializeChannelSpy = jest.fn(provider['initializeChannel']);
			provider['initializeChannel'] = initializeChannelSpy;
			provider.setupForPresenceOnly(clientId);
			// make sure initializeChannel is called
			expect(initializeChannelSpy).toHaveBeenCalledTimes(1);
			provider.setupForPresenceOnly(clientId);
			// make sure initializeChannel is not called again
			expect(initializeChannelSpy).toHaveBeenCalledTimes(1);
		});

		it('Should use NullDocumentService and NullApi when isPresenceOnly is true', () => {
			const provider = createSocketIOCollabProvider(testProviderPresenceConfig);
			expect(provider['documentService']).toBeInstanceOf(NullDocumentService);
			expect(provider['api']).toBeInstanceOf(NullApi);
		});

		it('Should not set the presenceActivity of the provider when not passed in', () => {
			const provider = createSocketIOCollabProvider(testProviderPresenceConfig);

			provider.setupForPresenceOnly(clientId);

			expect(provider['presenceActivity']).toBeUndefined();
		});
	});

	describe('initialisation', () => {
		it('Should call initializeChannel once', () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const initializeChannelSpy = jest.fn(provider['initializeChannel']);
			provider['initializeChannel'] = initializeChannelSpy;
			provider.initialize(() => editorState);
			// make sure initializeChannel is called
			expect(initializeChannelSpy).toHaveBeenCalledTimes(1);
			provider.initialize(() => editorState);
			// make sure initializeChannel is not called again
			expect(initializeChannelSpy).toHaveBeenCalledTimes(1);
		});

		it('Should start the participant inactive remover when the channel is connected', () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);

			const participantsService = provider['participantsService'];
			jest.spyOn(participantsService, 'startInactiveRemover');

			provider.initialize(() => editorState);
			channel.emit('connected', { sid: 'sid-123' });
			expect(participantsService.startInactiveRemover).toHaveBeenCalledWith('sid-123');
		});

		it('Should start delay when batchProps are supplied', () => {
			const provider = createSocketIOCollabProvider({
				...testProviderConfig,
				batchProps: {
					getUsers: jest.fn(),
				},
			});

			const participantsService = provider['participantsService'];
			jest.spyOn(participantsService, 'initializeFirstBatchFetchUsers');

			provider.initialize(() => editorState);
			channel.emit('connected', { sid: 'sid-123' });
			expect(participantsService.initializeFirstBatchFetchUsers).toHaveBeenCalled();
		});

		it('Should throw error when batchProps and getUser is supplied', () => {
			const provider = createSocketIOCollabProvider({
				...testProviderConfig,
				batchProps: {
					getUsers: jest.fn(),
				},
				getUser: jest.fn(),
			});

			try {
				provider.initialize(() => editorState);
				channel.emit('connected', { sid: 'sid-123' });
			} catch (err) {
				expect(err).toEqual(
					new ProviderInitialisationError('Cannot supply getUser and batchProps together'),
				);
			}
		});

		test.each([
			{ fetchSize: undefined, batchSize: 25 },
			{ fetchSize: 2, batchSize: undefined },
			{ fetchSize: 2, batchSize: 25 },
		])(
			'Should call fetchMore with correct fetchSize when batchProps are supplied',
			async ({ fetchSize, batchSize }) => {
				const expectedSize = fetchSize ?? batchSize;
				const batchProps = {
					getUsers: jest.fn(),
					...(batchSize && { batchSize: batchSize }),
				};
				const provider = createSocketIOCollabProvider({
					...testProviderConfig,
					batchProps,
				});

				const participantsService = provider['participantsService'];
				jest.spyOn(participantsService, 'enrichParticipants');

				provider.initialize(() => editorState);
				await provider.fetchMore(fetchSize ? { fetchSize } : undefined);
				expect(participantsService.enrichParticipants).toHaveBeenCalledWith({
					...batchProps,
					batchSize: expectedSize,
				});
			},
		);

		it('Should throw error when fetchMore is called with no batchProps', async () => {
			const provider = createSocketIOCollabProvider({
				...testProviderConfig,
			});

			const participantsService = provider['participantsService'];
			jest.spyOn(participantsService, 'enrichParticipants');

			provider.initialize(() => editorState);
			try {
				await provider.fetchMore();
			} catch {
				expect(participantsService.enrichParticipants).not.toHaveBeenCalled();
			}
		});

		it("Should emit 'connecting' when the connection is being established", async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const emitted = nextProviderEvent(provider, 'connecting');

			provider.initialize(() => editorState);

			const { initial } = await emitted;
			expect(initial).toBe(true);
		});
		it("Should emit 'connected' when the connection is successfully established", async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.on('connected', ({ sid, initial }) => {
				expect(sid).toBe('sid-123');
				expect(initial).toBe(true);
			});
			provider.initialize(() => editorState);
			channel.emit('connected', { sid: 'sid-123' });
		});
		it("Should emit 'init' with the initialisation data from the collab service", async () => {
			let expectedSid: any;
			const sid = 'expected-sid-123';
			const userId = 'user-123';
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.on('connected', ({ sid }) => {
				expectedSid = sid;
			});
			provider.on('init', ({ doc, version, metadata }: any) => {
				expect(expectedSid).toBe(sid);
				expect(doc).toBe('bla');
				expect(version).toBe(1);
				expect(metadata).toEqual({
					title: 'some-random-title',
				});
			});
			provider.initialize(() => editorState);
			channel.emit('connected', { sid });
			channel.emit('init', {
				doc: 'bla',
				version: 1,
				userId,
				metadata: {
					title: 'some-random-title',
				},
			});
		});
		it("Should emit 'init' with the initial draft data from the provider config", async () => {
			const testProviderConfigWithDraft = {
				initialDraft: {
					document: initialDraftDocument,
					version: 1,
					metadata: { title: 'random-title' },
				},
				...testProviderConfig,
			};
			const sid = 'expected-sid-123';
			const provider = createSocketIOCollabProvider(testProviderConfigWithDraft);
			provider.on('init', (data) => {
				expect(data).toEqual({
					doc: initialDraftDocument,
					version: 1,
					metadata: { title: 'random-title' },
				});
			});
			provider.initialize(() => editorState);
			channel.emit('connected', { sid, initialized: true });
		});
	});

	describe('getInitPayload', () => {
		it('Should return undefined before the provider has been initialised', () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			expect(provider.getInitPayload()).toBeUndefined();
		});

		it('Should return the cached init payload after the channel emits init', () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.initialize(() => editorState);
			channel.emit('connected', { sid: 'sid-123' });
			channel.emit('init', {
				doc: 'cached-doc',
				version: 7,
				userId: 'user-123',
				metadata: { title: 'cached-title' },
			});

			expect(provider.getInitPayload()).toEqual({
				doc: 'cached-doc',
				version: 7,
				metadata: { title: 'cached-title' },
				caller: 'initHandler',
			});
		});

		it('Should return the cached init payload from initialDraft (early init)', async () => {
			const testProviderConfigWithDraft = {
				initialDraft: {
					document: earlyInitDocument,
					version: 3,
					metadata: { title: 'early-init-title' },
				},
				...testProviderConfig,
			};
			const provider = createSocketIOCollabProvider(testProviderConfigWithDraft);
			provider.initialize(() => editorState);
			channel.emit('connected', { sid: 'sid-123', initialized: true });

			expect(provider.getInitPayload()).toEqual({
				doc: earlyInitDocument,
				version: 3,
				metadata: { title: 'early-init-title' },
				caller: 'connectedHandler',
			});
		});

		describe('after destroy', () => {
			const gate = 'collab_security_hardening';

			const initializeProvider = () => {
				const provider = createSocketIOCollabProvider(testProviderConfig);
				provider.initialize(() => editorState);
				channel.emit('connected', { sid: 'sid-123' });
				channel.emit('init', {
					doc: 'cached-doc',
					version: 7,
					userId: 'user-123',
					metadata: { title: 'cached-title' },
				});
				return provider;
			};

			it('Should return undefined when the gate is on', () => {
				passGate(gate);
				const provider = initializeProvider();

				provider.destroy();

				expect(provider.getInitPayload()).toBeUndefined();
			});

			it('Should not re-apply the initialDraft on the next connection when the gate is on', () => {
				passGate(gate);
				const provider = createSocketIOCollabProvider({
					...testProviderConfig,
					initialDraft: {
						document: earlyInitDocument,
						version: 3,
						metadata: { title: 'early-init-title' },
					},
				});
				provider.initialize(() => editorState);
				channel.emit('connected', { sid: 'sid-123', initialized: true });

				provider.destroy();
				channel.emit('connected', { sid: 'sid-456', initialized: true });

				expect(provider.getInitPayload()).toBeUndefined();
			});

			it('Should keep the cached init payload when the gate is off', () => {
				failGate(gate);
				const provider = initializeProvider();

				provider.destroy();

				expect(provider.getInitPayload()).toEqual(
					expect.objectContaining({ doc: 'cached-doc', version: 7 }),
				);
			});
		});
	});

	describe('presence', () => {
		it('Should not emit empty joined or left presence', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			let counter = 0;

			// Create a promise that will resolve when the handler is done
			const presenceHandled = new Promise<void>((resolve) => {
				provider.on('presence', ({ joined, left }) => {
					counter++;
					expect(joined?.length).toBe(1);
					expect(left).toBe(undefined); // Ensure no one left
					resolve(); // Resolve the promise when handler is complete
				});
			});

			provider.initialize(() => editorState);
			channel.emit('participant:updated', {
				sessionId: 'random-sessionId',
				timestamp: Date.now(),
				userId: 'blabla-userId',
				clientId: 'blabla-clientId',
			});
			channel.emit('participant:updated', {
				sessionId: 'random-sessionId',
				timestamp: Date.now(),
				userId: 'blabla-userId',
				clientId: 'blabla-clientId',
			});

			await presenceHandled; // Wait for the presence event to be handled
			expect(counter).toBe(1);
		});

		it('Should fire analytics events and updates participants on presence changes', async () => {
			const fakeAnalyticsWebClient = {
				sendOperationalEvent: jest.fn(),
				sendScreenEvent: jest.fn(),
				sendTrackEvent: jest.fn(),
				sendUIEvent: jest.fn(),
			};

			const provider = createSocketIOCollabProvider({
				...testProviderConfig,
				analyticsClient: fakeAnalyticsWebClient,
			});
			provider.initialize(() => editorState);

			const sendActionEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');

			// Create a promise that will resolve when the handler is done
			const presenceHandled = new Promise<void>((resolve) => {
				provider.on('presence', ({ joined, left }) => {
					expect(joined?.length).toBe(1);
					expect(left).toBe(undefined); // Ensure no one left
					resolve(); // Resolve the promise when handler is complete
				});
			});

			channel.emit('participant:updated', {
				sessionId: 'sessionId-1',
				timestamp: Date.now(),
				userId: 'userId-1',
				clientId: 'clientId-1',
			});

			channel.emit('participant:updated', {
				sessionId: 'sessionId-2',
				timestamp: Date.now(),
				userId: 'userId-2',
				clientId: 'clientId-2',
			});

			// Allow the event loop to process any asynchronous updates
			await presenceHandled;

			expect(sendActionEventSpy).toHaveBeenCalledTimes(2);
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(1, 'updateParticipants', 'SUCCESS', {
				participants: 1,
			});
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(2, 'updateParticipants', 'SUCCESS', {
				participants: 2,
			});
		});

		it("Should emit 'disconnected' to consumer", () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const mockFn = jest.fn();
			provider.on('disconnected', ({ reason, sid }) => {
				mockFn(reason, sid);
			});
			provider.initialize(() => editorState);
			channel.emit('connected', { sid: 'sid-1' });
			channel.emit('disconnect', { reason: 'transport close' });
			channel.emit('connected', { sid: 'sid-2' });
			channel.emit('disconnect', { reason: 'transport error' });
			channel.emit('connected', { sid: 'sid-3' });
			channel.emit('disconnect', { reason: 'ping timeout' });
			channel.emit('connected', { sid: 'sid-4' });
			channel.emit('disconnect', { reason: 'io client disconnect' });
			channel.emit('connected', { sid: 'sid-5' });
			channel.emit('disconnect', { reason: 'io server disconnect' });
			channel.emit('connected', { sid: 'sid-6' });
			channel.emit('disconnect', { reason: 'blah?' });
			expect(mockFn.mock.calls.length).toBe(6);
			expect(mockFn.mock.calls).toEqual([
				['SOCKET_CLOSED', 'sid-1'],
				['SOCKET_ERROR', 'sid-2'],
				['SOCKET_TIMEOUT', 'sid-3'],
				['CLIENT_DISCONNECT', 'sid-4'],
				['SERVER_DISCONNECT', 'sid-5'],
				['UNKNOWN_DISCONNECT', 'sid-6'],
			]);
		});
	});

	describe('Emit metadata cases', () => {
		it('Should emit metadata when title is changed', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.on('metadata:changed', (metadata) => {
				expect(metadata).toEqual({
					title: 'some-random-title',
				});
			});
			provider.initialize(() => editorState);
			channel.emit('metadata:changed', {
				title: 'some-random-title',
			});
		});
		it('Should emit metadata when title has changed to empty string', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.on('metadata:changed', (metadata) => {
				expect(metadata).toEqual({
					title: '',
				});
			});
			provider.initialize(() => editorState);
			channel.emit('metadata:changed', {
				title: '',
			});
		});
		it('Should emit metadata with editorWidth', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.on('metadata:changed', (metadata) => {
				expect(metadata).toEqual({
					editorWidth: 'full-page',
					version: 1,
				});
			});
			provider.initialize(() => editorState);
			channel.emit('metadata:changed', {
				editorWidth: 'full-page',
				version: 1,
			});
		});
		it('Should emit metadata when editor width is changed to empty string', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.on('metadata:changed', (metadata) => {
				expect(metadata).toEqual({
					editorWidth: '',
				});
			});
			provider.initialize(() => editorState);
			channel.emit('metadata:changed', {
				editorWidth: '',
			});
		});
		it('Should emit metadata during init', async () => {
			const userId = 'user-123';
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.on('init', ({ metadata }: any) => {
				expect(metadata).toEqual({
					title: 'some-random-title',
					editorWidth: 'some-random-width',
				});
				provider.on('metadata:changed', (metadata) => {
					expect(metadata).toEqual({
						title: 'some-random-title',
						editorWidth: 'some-random-width',
					});
				});
			});
			provider.initialize(() => editorState);
			channel.emit('init', {
				doc: 'bla',
				version: 1,
				userId,
				metadata: {
					title: 'some-random-title',
					editorWidth: 'some-random-width',
				},
			});
		});
	});

	describe('Emit errors to consumers', () => {
		it('Should emit failed_to_save dynamo errors to consumer', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const emitted = nextProviderEvent(provider, 'error');

			const failedOnDynamo: InternalError = {
				data: {
					status: 500,
					meta: 'No value returned from metadata while updating',
					code: NCS_ERROR_CODE.DYNAMO_ERROR,
				},
				message: 'Error while updating metadata',
			};
			provider.initialize(() => editorState);
			channel.emit('error', failedOnDynamo);

			expect(await emitted).toEqual({
				code: 'FAIL_TO_SAVE',
				message: 'Collab service is not able to save changes',
				recoverable: false,
				status: 500,
			});
		});

		it('Should emit no permission errors to consumer', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const emitted = nextProviderEvent(provider, 'error');

			const noPermissionError: InternalError = {
				data: {
					status: 403,
					code: NCS_ERROR_CODE.INSUFFICIENT_EDITING_PERMISSION,
					meta: {
						description:
							'The user does not have permission for collaborative editing of this resource or the resource was deleted',
					},
				},
				message: 'No permission!',
			};
			provider.initialize(() => editorState);
			channel.emit('error', noPermissionError);

			expect(await emitted).toEqual({
				code: 'NO_PERMISSION_ERROR',
				message: 'User does not have permissions to access this document or document is not found',
				recoverable: true,
				status: 403,
			});
		});

		it('Should emit catchupv2 failed errors to consumer', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);

			const emitted = nextProviderEvent(provider, 'error');

			const catchupError: InternalError = {
				data: {
					status: 500,
					code: INTERNAL_ERROR_CODE.CATCHUP_FAILED,
				},
				message: 'Cannot fetch catchupv2 from collab service',
			};
			provider.initialize(() => editorState);
			channel.emit('error', catchupError);

			expect(await emitted).toEqual({
				code: 'INTERNAL_SERVICE_ERROR',
				message: 'Collab Provider experienced an unrecoverable error',
				reason: 'CATCHUP_FAILED',
				recoverable: true,
				status: 500,
			});
		});

		it('Should emit 404 errors to consumer', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const emitted = nextProviderEvent(provider, 'error');

			provider.initialize(() => editorState);
			channel.emit('error', {
				data: {
					code: 'DOCUMENT_NOT_FOUND',
				},
			});

			expect(await emitted).toEqual({
				code: 'DOCUMENT_NOT_FOUND',
				message: 'The requested document is not found',
				recoverable: true,
				status: 404,
			});
		});
	});

	describe('catch-up-v2', () => {
		let sendActionEventSpy: jest.SpyInstance;
		const stepRejectedError: InternalError = {
			data: {
				code: NCS_ERROR_CODE.HEAD_VERSION_UPDATE_FAILED,
				meta: {
					currentVersion: 3,
					incomingVersion: 4,
				},
				status: 409,
			},
			message: 'Version number does not match current head version.',
		};

		beforeEach(() => {
			sendActionEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');
		});
		it('Should be triggered when reconnecting after being disconnected for more than 3s', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const throttledCatchupv2Spy = jest.spyOn(getDocumentService(provider), 'throttledCatchupv2');
			provider.initialize(() => editorState);

			jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 3 * 1000); // Time travel 3s to the past
			channel.emit('disconnect', {
				reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
			});

			channel.emit('connected', {
				sid: 'pweq3Q7NOPY4y88QAGyr',
				initialized: true,
			});

			expect(throttledCatchupv2Spy).toHaveBeenCalledTimes(1);
			expect(throttledCatchupv2Spy).toHaveBeenCalledWith(
				CatchupEventReason.RECONNECTED,
				{
					disconnectionPeriodSeconds: 3,
					unconfirmedStepsLength: 0,
				},
				'pweq3Q7NOPY4y88QAGyr',
			);
		});

		it('Should be triggered when initial draft is present and is reconnecting after being disconnected for more than 3s', async () => {
			// ensure that if initial draft exists, any reconnections do not attempt to re-update document/metadata with initial draft
			const provider = createSocketIOCollabProvider(testProviderConfigWithDraft);
			const throttledCatchupv2Spy = jest.spyOn(getDocumentService(provider), 'throttledCatchupv2');
			const updateDocumentSpy = jest.spyOn(getDocumentService(provider), 'updateDocument');
			provider.initialize(() => editorState);

			jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 3 * 1000); // Time travel 3s to the past
			channel.emit('disconnect', {
				reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
			});

			channel.emit('connected', {
				sid: 'pweq3Q7NOPY4y88QAGyr',
				initialized: true,
			});

			expect(updateDocumentSpy).toHaveBeenCalledTimes(1);
			expect(updateDocumentSpy).toHaveBeenCalledWith({
				caller: 'Provider.setup',
				doc: initialDraftDocument,
				metadata: { title: 'random-title' },
				version: 1,
			});
			expect(throttledCatchupv2Spy).toHaveBeenCalledTimes(1);
			expect(throttledCatchupv2Spy).toHaveBeenCalledWith(
				CatchupEventReason.RECONNECTED,
				{
					disconnectionPeriodSeconds: 3,
					unconfirmedStepsLength: 0,
				},
				'pweq3Q7NOPY4y88QAGyr',
			);
		});
		it('Should be triggered when confirmed steps from other participants were received from NCS that are further in the future than the local steps (aka some changes got lost before reaching us)', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const throttledCatchupv2Spy = jest.spyOn(getDocumentService(provider), 'throttledCatchupv2');
			provider.initialize(() => editorState);

			channel.emit('steps:added', {
				version: 9999, // High version, indicated we didn't get a ton of steps, expected version is 1
				steps: [
					{
						stepType: 'replace',
						from: 1479,
						to: 1479,
						slice: { content: [{ type: 'text', text: 'lol' }] },
						clientId: 666950124,
						userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
						createdAt: 1679027507189,
					},
				],
			});

			expect(throttledCatchupv2Spy).toHaveBeenCalledTimes(1);
			expect(throttledCatchupv2Spy).toHaveBeenCalledWith(CatchupEventReason.STEPS_ADDED);
		});

		it('Should be triggered after 15 rejected steps and reset the rejected steps counter', async () => {
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const throttledCatchupv2Spy = jest.spyOn(getDocumentService(provider), 'throttledCatchupv2');

			const initializationComplete = new Promise<void>((resolve) => {
				provider.initialize(() => {
					resolve(); // Resolve the promise when initialization is complete
					return editorState; // Return the editorState as required
				});
			});

			await initializationComplete;

			// Emit errors for the first batch
			for (let i = 1; i <= MAX_STEP_REJECTED_ERROR; i++) {
				channel.emit('error', stepRejectedError);
			}

			expect(throttledCatchupv2Spy).toHaveBeenCalledTimes(1);
			expect(throttledCatchupv2Spy).toHaveBeenCalledWith(CatchupEventReason.STEPS_REJECTED);
			expect(catchupv2).toHaveBeenCalledTimes(1);
			expect(catchupv2).toHaveBeenCalledWith({
				getCurrentPmVersion: expect.any(Function),
				fetchCatchupv2: expect.any(Function),
				updateMetadata: expect.any(Function),
				onCatchupComplete: expect.any(Function),
				analyticsHelper: expect.any(Object),
				clientId: 'some-random-prosemirror-client-Id',
				onStepsAdded: expect.any(Function),
				catchUpOutofSync: false,
				sessionId: undefined,
				reason: CatchupEventReason.STEPS_REJECTED,
				getState: expect.any(Function),
			});

			// Use a resolved promise to wait for all asynchronous tasks to complete
			await Promise.resolve();

			// Emit errors for the second batch
			for (let i = 1; i <= MAX_STEP_REJECTED_ERROR; i++) {
				channel.emit('error', stepRejectedError);
			}

			expect(throttledCatchupv2Spy).toHaveBeenCalledTimes(2);
			expect(throttledCatchupv2Spy).toHaveBeenCalledWith(CatchupEventReason.STEPS_REJECTED);
			expect(catchupv2).toHaveBeenCalledTimes(2);
			expect(catchupv2).toHaveBeenNthCalledWith(2, {
				getCurrentPmVersion: expect.any(Function),
				fetchCatchupv2: expect.any(Function),
				updateMetadata: expect.any(Function),
				onCatchupComplete: expect.any(Function),
				analyticsHelper: expect.any(Object),
				clientId: 'some-random-prosemirror-client-Id',
				onStepsAdded: expect.any(Function),
				reason: CatchupEventReason.STEPS_REJECTED,
				getState: expect.any(Function),
			});
		});
		it('Should reset the rejected step counter when catchup throws an error', async () => {
			const catchupv2Mock = jest.mocked(catchupv2).mockImplementation(() => {
				throw new Error('catchupv2 error');
			});

			const provider = createSocketIOCollabProvider(testProviderConfig);
			const throttledCatchupv2Spy = jest.spyOn(getDocumentService(provider), 'throttledCatchupv2');

			provider.initialize(() => editorState);
			for (let i = 1; i <= MAX_STEP_REJECTED_ERROR; i++) {
				channel.emit('error', stepRejectedError);
			}

			expect(throttledCatchupv2Spy).toHaveBeenCalledTimes(1);
			expect(catchupv2).toHaveBeenCalledTimes(1);
			expect(sendActionEventSpy).toHaveBeenCalledTimes(17);
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(17, 'catchup', 'FAILURE', {
				latency: 0,
				reason: 'onStepsRejected',
				unconfirmedStepsLength: undefined,
				disconnectionPeriodSeconds: undefined,
			});
			channel.emit('error', stepRejectedError);

			expect(sendActionEventSpy).toHaveBeenCalledTimes(18);
			expect(throttledCatchupv2Spy).toHaveBeenCalledTimes(1);
			expect(catchupv2Mock).toHaveBeenCalledTimes(1);
		});
	});

	describe('Presence failure', () => {
		it('Should send error when consumer sends a telepointer message', () => {
			const fakeError = new Error('Kaboooooom!');
			const sendErrorEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendErrorEvent');
			const provider = createSocketIOCollabProvider(testProviderConfig);

			jest.spyOn(global.Math, 'random').mockReturnValue(0.00006);
			jest.spyOn(Telepointer, 'telepointerCallback').mockImplementationOnce(() => {
				throw fakeError;
			});

			provider.sendMessage({
				type: 'telepointer',
				selection: { type: 'textSelection', anchor: 693, head: 693 },
				sessionId: 'cAA0xTLkAZj-r79VBzG0',
			});

			expect(sendErrorEventSpy).toHaveBeenCalledTimes(1);
			expect(sendErrorEventSpy).toHaveBeenCalledWith(
				fakeError,
				'Error while sending message - telepointer',
			);

			jest.spyOn(global.Math, 'random').mockRestore();
		});
	});

	describe('AI provider change messages', () => {
		it('sends the AI provider change when platform_move_presence_agents is disabled', () => {
			mockExpEnabled('agentic_presence_facepile_master_exp');
			failGate('platform_move_presence_agents');
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const sendAIProviderChangedSpy = jest.spyOn(
				provider['participantsService'],
				'sendAIProviderChanged',
			);

			provider.sendMessage({
				type: 'ai-provider:change',
				action: 'add',
				providerId: 'agent:test-agent',
			});

			expect(sendAIProviderChangedSpy).toHaveBeenCalledTimes(1);
		});

		it('sends the legacy AI provider change when the master experiment is disabled', () => {
			mockExpDisabled('agentic_presence_facepile_master_exp');
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const sendAIProviderChangedSpy = jest.spyOn(
				provider['participantsService'],
				'sendAIProviderChanged',
			);

			provider.sendMessage({
				type: 'ai-provider:change',
				action: 'add',
				providerId: 'agent:test-agent',
			});

			expect(sendAIProviderChangedSpy).toHaveBeenCalledTimes(1);
		});

		it('does not send the AI provider change when platform_move_presence_agents is enabled', () => {
			mockExpEnabled('agentic_presence_facepile_master_exp');
			passGate('platform_move_presence_agents');
			const provider = createSocketIOCollabProvider(testProviderConfig);
			const sendAIProviderChangedSpy = jest.spyOn(
				provider['participantsService'],
				'sendAIProviderChanged',
			);

			provider.sendMessage({
				type: 'ai-provider:change',
				action: 'add',
				providerId: 'agent:test-agent',
			});

			expect(sendAIProviderChangedSpy).not.toHaveBeenCalled();
		});
	});

	describe('API', () => {
		let sendActionEventSpy: jest.SpyInstance;
		let sendErrorEventSpy: jest.SpyInstance;
		let provider: Provider;
		let sendStepsFromCurrentStateSpy: jest.SpyInstance;

		beforeEach(() => {
			// Jest spies
			sendActionEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');
			sendErrorEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendErrorEvent');

			// Initialize provider
			provider = createSocketIOCollabProvider(testProviderConfig);
			provider.initialize(() => editorState);
			provider.setTitle("What's in a good title?");

			sendStepsFromCurrentStateSpy = jest

				.spyOn(getDocumentService(provider), 'sendStepsFromCurrentState')
				.mockImplementation(() => {});

			jest.spyOn(Utilities, 'sleep').mockResolvedValue(() => undefined);
		});

		it('getCurrentState with converted ADF doc: Should resolve to the current editor state for a valid ADF document', async () => {
			const currentState = await provider.getCurrentState();
			expect(currentState).toEqual({
				content: {
					content: [
						{
							content: [
								{
									text: 'Hello, World!',
									type: 'text',
								},
								{
									marks: [],
									text: '/',
									type: 'text',
								},
							],
							type: 'paragraph',
						},
					],
					type: 'doc',
					version: 1,
				},
				stepVersion: 0,
				title: "What's in a good title?",
			});
			expect(sendActionEventSpy).toHaveBeenCalledTimes(1);
			expect(sendActionEventSpy).toHaveBeenCalledWith(
				'getCurrentState',
				'SUCCESS',
				{ latency: undefined }, // Performance API undefined when running jest tests
			);
			expect(sendErrorEventSpy).not.toHaveBeenCalled();
		});

		it('getCurrentState with converted ADF doc: Should reject if document conversion to ADF fails', async () => {
			expect.assertions(5);
			provider.initialize(() => ({
				...editorState,
				doc: 'something invalid',
			}));
			try {
				await provider.getCurrentState();
			} catch (error) {
				const adfConverterError = new TypeError(
					"Cannot read properties of undefined (reading 'forEach')",
				);
				expect(error).toEqual(adfConverterError);
				expect(sendErrorEventSpy).toHaveBeenCalledTimes(2);
				expect(sendErrorEventSpy).toHaveBeenCalledWith(
					adfConverterError,
					'Error while returning ADF version of current draft document',
				);
				expect(sendActionEventSpy).toHaveBeenCalledTimes(1);
				expect(sendActionEventSpy).toHaveBeenCalledWith(
					'getCurrentState',
					'FAILURE',
					{ latency: undefined }, // Performance API undefined when running jest tests
				);
			}
		});

		it('getCurrentState with converted ADF doc: Should log error event when missing collab state and use version 0 instead', async () => {
			expect.assertions(3);
			jest.spyOn(ProseMirrorCollab, 'getCollabState').mockImplementationOnce(() => {
				return undefined;
			});
			const currentState = await provider.getCurrentState();
			expect(sendErrorEventSpy).toHaveBeenCalledTimes(1);
			expect(sendErrorEventSpy).toHaveBeenCalledWith(
				new Error('No collab state when calling ProseMirror function'),
				'collab-provider: getCurrentState called without collab state',
			);
			expect(currentState.stepVersion).toEqual(0);
		});

		it('getCurrentState with converted ADF doc: Should return the title if set', async () => {
			channel.emit('metadata:changed', {
				title: "What's in a better title?",
			});
			const currentState = await provider.getCurrentState();
			expect(currentState.title).toEqual("What's in a better title?");
			expect(sendActionEventSpy).toHaveBeenCalledTimes(1);
			expect(sendActionEventSpy).toHaveBeenCalledWith(
				'getCurrentState',
				'SUCCESS',
				{ latency: undefined }, // Performance API undefined when running jest tests
			);
			expect(sendErrorEventSpy).not.toHaveBeenCalled();
		});

		it('getFinalAcknowledgedState with converted ADF document: Should resolve to the final editor state', async () => {
			const finalAcknowledgedState = await provider.getFinalAcknowledgedState('publish');
			expect(finalAcknowledgedState).toEqual({
				title: "What's in a good title?",
				stepVersion: 0,
				content: {
					content: [
						{
							content: [
								{
									type: 'text',
									text: 'Hello, World!',
								},
								{
									type: 'text',
									text: '/',
									marks: [],
								},
							],
							type: 'paragraph',
						},
					],
					type: 'doc',
					version: 1,
				},
			});
			expect(sendActionEventSpy).toHaveBeenCalledTimes(2);
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(
				1,
				'getCurrentState',
				'SUCCESS',
				{ latency: undefined }, // Performance API undefined when running jest tests
			);
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(
				2,
				'publishPage',
				'SUCCESS',
				{ latency: undefined }, // Performance API undefined when running jest tests
			);
			expect(sendErrorEventSpy).not.toHaveBeenCalled();
		});

		it('getFinalAcknowledgedState with converted ADF document: Should include latest updated metadata', async () => {
			const verifyMetadataTitle = async (title: string) => {
				const ackState = await provider.getFinalAcknowledgedState('publish');
				expect(ackState).toEqual(
					expect.objectContaining({
						title,
					}),
				);
			};
			const provider = createSocketIOCollabProvider(testProviderConfig);
			provider.initialize(() => editorState);
			channel.emit('init', {
				doc: 'document-content',
				version: 1,
				metadata: {
					title: 'original-title',
				},
			});
			await nextTick();
			await verifyMetadataTitle('original-title');
			channel.emit('metadata:changed', {
				title: 'new-title',
			});
			await nextTick();
			await verifyMetadataTitle('new-title');
		});

		it('getFinalAcknowledgedState with converted ADF document: Should not log UGC when logging an error', async () => {
			expect.assertions(10);
			const invalidDocument = {
				type: 'doc',
				content: [
					{
						type: 'some-invalid-type',
						textContent: 'Super secret UGC',
					},
				],
			};
			provider.initialize(() => ({
				...editorState,
				doc: invalidDocument,
			}));
			try {
				await provider.getFinalAcknowledgedState('publish');
			} catch (error) {
				expect(error).toEqual(
					new TypeError("Cannot read properties of undefined (reading 'forEach')"),
				);
				expect(sendActionEventSpy).toHaveBeenCalledTimes(3);
				expect(sendActionEventSpy).toHaveBeenNthCalledWith(
					1,
					'getCurrentState',
					'FAILURE',
					{ latency: undefined }, // Performance API undefined when running jest tests
				);
				expect(sendActionEventSpy).toHaveBeenNthCalledWith(
					2,
					'getCurrentState',
					'FAILURE',
					{ latency: undefined }, // Performance API undefined when running jest tests
				);
				expect(sendActionEventSpy).toHaveBeenNthCalledWith(
					3,
					'publishPage',
					'FAILURE',
					{ latency: undefined }, // Performance API undefined when running jest tests
				);
				expect(sendErrorEventSpy).toHaveBeenCalledTimes(4);
				expect(sendErrorEventSpy).toHaveBeenNthCalledWith(
					1,
					new TypeError("Cannot read properties of undefined (reading 'forEach')"),
					'Error while returning ADF version of current draft document',
				);
				expect(sendErrorEventSpy).toHaveBeenNthCalledWith(
					2,
					new TypeError("Cannot read properties of undefined (reading 'forEach')"),
					'Error while returning ADF version of current draft document',
				);
				expect(sendErrorEventSpy).toHaveBeenNthCalledWith(
					3,
					new TypeError("Cannot read properties of undefined (reading 'forEach')"),
					'Error while returning ADF version of the final draft document',
				);
				expect(sendErrorEventSpy).toHaveBeenNthCalledWith(
					4,
					new TypeError("Cannot read properties of undefined (reading 'forEach')"),
					'Error while returning ADF version of the final draft document',
				);
			}
		});

		it('Can sync up: Should return if it can sync up', async () => {
			const mockedSteps = [new ReplaceStep(0, 0, Slice.empty)];
			jest

				.spyOn(getDocumentService(provider), 'getUnconfirmedSteps')
				.mockImplementationOnce(() => mockedSteps)
				.mockImplementationOnce(() => []);
			jest
				.spyOn(getDocumentService(provider), 'getUnconfirmedStepsOrigins')
				.mockImplementationOnce(() => [EditorState.create({ schema: defaultSchema }).tr])
				.mockImplementationOnce(() => undefined);
			provider.initialize(() => editorState);

			const finalAck = await provider.getFinalAcknowledgedState('publish');

			expect(sendActionEventSpy).toHaveBeenCalledTimes(3);
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(1, 'commitUnconfirmedSteps', 'SUCCESS', {
				numUnconfirmedSteps: 1,
				latency: undefined, // Performance API undefined when running jest tests
			});
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(2, 'getCurrentState', 'SUCCESS', {
				latency: undefined, // Performance API undefined when running jest tests
			});
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(3, 'publishPage', 'SUCCESS', {
				latency: undefined, // Performance API undefined when running jest tests
			});
			expect(finalAck).toEqual({
				stepVersion: 0,
				title: "What's in a good title?",
				content: {
					content: [
						{
							content: [
								{
									type: 'text',
									text: 'Hello, World!',
								},
								{
									type: 'text',
									text: '/',
									marks: [],
								},
							],
							type: 'paragraph',
						},
					],
					type: 'doc',
					version: 1,
				},
			});
		});

		it('Cannot sync up: Should call reconcile ', async () => {
			provider.initialize(() => ({
				...editorState,
				collab: {
					steps: [1],
					origins: [1],
				},
			}));

			getDocumentService(provider)['fetchReconcile'] = jest
				.fn<
					ReturnType<DocumentService['fetchReconcile']>,
					Parameters<DocumentService['fetchReconcile']>
				>()
				.mockImplementationOnce(async () => {
					return {
						document: JSON.stringify(editorState.doc),
						version: 2,
					};
				});
			await provider.getFinalAcknowledgedState('publish');
			expect(sendActionEventSpy).toHaveBeenCalledTimes(3);
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(1, 'commitUnconfirmedSteps', 'FAILURE', {
				numUnconfirmedSteps: 1,
				latency: undefined, // Performance API undefined when running jest tests
			});
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(2, 'getCurrentState', 'SUCCESS', {
				latency: undefined, // Performance API undefined when running jest tests
			});
			expect(sendActionEventSpy).toHaveBeenNthCalledWith(3, 'publishPage', 'SUCCESS', {
				latency: undefined, // Performance API undefined when running jest tests
			});
			expect(sendStepsFromCurrentStateSpy).toHaveBeenCalledTimes(ACK_MAX_TRY + 1);
		});

		it('Cannot sync up: Should call onSyncUpError if reconcile fails', async () => {
			const onSyncUpErrorMock = jest.fn();
			getDocumentService(provider)['fetchReconcile'] = jest
				.fn<
					ReturnType<DocumentService['fetchReconcile']>,
					Parameters<DocumentService['fetchReconcile']>
				>()
				.mockImplementationOnce(() => {
					throw new Error();
				});
			provider.setup({
				getState: () => ({
					...editorState,
					collab: {
						steps: [1],
						origins: [1],
					},
				}),
				onSyncUpError: onSyncUpErrorMock,
			});
			await expect(provider.getFinalAcknowledgedState('publish')).rejects.toThrow(); // Trigger error from function
			expect(onSyncUpErrorMock).toHaveBeenCalledTimes(1);
			expect(onSyncUpErrorMock).toHaveBeenCalledWith({
				clientId: 'some-random-prosemirror-client-Id',
				lengthOfUnconfirmedSteps: 1,
				maxRetries: 60,
				tries: 61,
				version: 0,
			});
		});

		it('getUnconfirmedSteps: Should return current unconfirmed steps', () => {
			provider.initialize(() => editorState);
			const documentServiceGetUnconfirmedStepsSpy = jest.spyOn(
				getDocumentService(provider),
				'getUnconfirmedSteps',
			);
			expect(provider.getUnconfirmedSteps()).toEqual([]);
			expect(documentServiceGetUnconfirmedStepsSpy).toHaveBeenCalledTimes(1);
		});

		it('getCurrentPmVersion: Should return current ProseMirror version', () => {
			provider.initialize(() => ({
				...editorState,
				collab: {
					steps: [],
					origins: [],
					version: 8,
				},
			}));
			const getCurrentPmVersionSpy = jest.spyOn(
				getDocumentService(provider),
				'getCurrentPmVersion',
			);
			expect(provider.getCurrentPmVersion()).toEqual(8);
			expect(getCurrentPmVersionSpy).toHaveBeenCalledTimes(1);
		});

		it('setMetadata: Should set and get latest metadata', () => {
			const setMetadataSpy = jest.spyOn(provider['metadataService'], 'setMetadata');
			const sampleMetadata = { title: 'hello', editorWidth: '300' };
			provider.setMetadata(sampleMetadata);
			expect(provider.getMetadata()).toEqual(sampleMetadata);
			expect(setMetadataSpy).toHaveBeenCalledWith(sampleMetadata);
		});

		it('getIsNamespaceLocked: Should get namespace lock status', () => {
			const getIsNamespaceLockedSpy = jest.spyOn(
				provider['namespaceService'],
				'getIsNamespaceLocked',
			);
			provider.getIsNamespaceLocked();
			expect(getIsNamespaceLockedSpy).toHaveBeenCalled();
		});

		it('getDocumentAri: Should return documentAri from config', () => {
			provider.initialize(() => editorState);
			expect(provider.getDocumentAri()).toEqual('ari:cloud:confluence:ABC:page/testpage');
		});

		it('onErrorHandled: Should handle and send error event', () => {
			const onErrorHandledSpy = jest.fn(provider['onErrorHandled']);
			provider['onErrorHandled'] = onErrorHandledSpy;
			provider['onErrorHandled']({
				message: 'Test error',
				data: {
					code: INTERNAL_ERROR_CODE.OUT_OF_SYNC_CLIENT_DATA_LOSS_EVENT,
					meta: {
						reason: 'fe-restore-fetch-generated-steps',
					},
				},
			});
			expect(onErrorHandledSpy).toHaveBeenCalledTimes(1);
			expect(sendErrorEventSpy).toHaveBeenCalledTimes(1);
		});
	});

	describe('View Permission Only', () => {
		it('Should block view only steps metadata', () => {
			const provider = createSocketIOCollabProvider({
				...testProviderConfig,
			});
			const setMetadataSpy = jest.spyOn(provider['metadataService'], 'setMetadata');
			const getIsNamespaceLockedSpy = jest.spyOn(
				provider['namespaceService'],
				'getIsNamespaceLocked',
			);
			provider.initialize(() => editorState);
			const permissionResponse: UserPermitType = {
				isPermittedToView: true,
				isPermittedToComment: true,
				isPermittedToEdit: false,
			};
			provider.on('permission', (permissions) => {
				expect(permissions).toStrictEqual({
					isPermittedToView: true,
					isPermittedToEdit: false,
					isPermittedToComment: true,
				});
			});
			channel.emit('permission', permissionResponse);
			provider.send(null, null, EditorState.create({ schema: defaultSchema }));
			provider.setMetadata({});
			provider.setTitle('title');
			expect(setMetadataSpy).toHaveBeenCalledTimes(0);
			expect(getIsNamespaceLockedSpy).toHaveBeenCalledTimes(0);
		});
	});

	describe('commitStepQueue', () => {
		it('Should not throw errors when attempting to commit steps', () => {
			const commitStepServiceMock = new CommitStepService(
				jest.fn().mockImplementation(() => {
					throw new Error('Test');
				}),
				new AnalyticsHelper(testProviderConfig.documentAri),
				jest.fn(),
				jest.fn(),
			);
			expect(() => {
				commitStepServiceMock.commitStepQueue({
					__livePage: false,
					clientId,
					collabMode: 'edit',
					hasRecovered: false,
					lockSteps: jest.fn(),
					onStepsAdded: jest.fn(),
					stepOrigins: [],
					steps: [],
					userId: 'test-user',
					version: 0,
				});
			}).not.toThrow();
		});
	});
});
