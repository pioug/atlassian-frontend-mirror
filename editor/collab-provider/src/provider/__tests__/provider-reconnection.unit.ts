import { replaceRaf } from 'raf-stub';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { StepJson } from '@atlaskit/editor-common/collab';
import { Node, Slice } from '@atlaskit/editor-prosemirror/model';
import { ReplaceStep } from '@atlaskit/editor-prosemirror/transform';
import { Step as ProseMirrorStep } from '@atlaskit/editor-prosemirror/transform-override';

import AnalyticsHelper from '../../analytics/analytics-helper';
import { Channel } from '../../channel';
import { catchupv2 } from '../../document/catchupv2';
import { DocumentService } from '../../document/document-service';
import * as getConflictChanges from '../../document/getConflictChanges';
import { CatchupEventReason } from '../../helpers/const';
import { createSocketIOCollabProvider } from '../../socket-io-provider';
import type { InitialDraft } from '../../types';
import { getMaxGapSince } from '../sleep-detector';

replaceRaf();

function advanceAnimationFrame(): void {
	const frame = requestAnimationFrame;
	if ('step' in frame && typeof frame.step === 'function') {
		frame.step();
		return;
	}
	throw new Error('Expected the requestAnimationFrame test stub');
}

function getDocumentService(
	provider: ReturnType<typeof createSocketIOCollabProvider>,
): DocumentService {
	const service = provider['documentService'];
	if (!(service instanceof DocumentService)) {
		throw new Error('Expected an editing provider with a document service');
	}
	return service;
}

jest.mock('lodash/throttle', () => jest.fn((fn) => fn));

jest.mock('../commit-step');

jest.mock('../sleep-detector', () => ({
	acquireSleepDetector: jest.fn(() => jest.fn()),
	getMaxGapSince: jest.fn(() => 0),
	onSuspension: jest.fn(() => jest.fn()),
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
				// eslint-disable-next-line no-invalid-this
				return this;
			}),
			connect: jest.fn(),
			broadcast: () => jest.fn(),
			fetchCatchupv2: () => jest.fn(),
			sendMetadata: () => jest.fn(),
			fetchReconcile: () => jest.fn(),
			disconnect: jest.fn(),
			getConnected: () => true,
		};
	}
	return {
		Channel,
	};
});

jest.mock('../../document/catchupv2', () => {
	return {
		catchupv2: jest.fn().mockImplementation(({ onCatchupComplete }) => {
			onCatchupComplete?.();
			return Promise.resolve();
		}),
	};
});

const testProviderConfig = {
	url: `http://provider-url:66661`,
	documentAri: 'ari:cloud:confluence:ABC:page/testpage',
};
const clientId = 'some-random-prosemirror-client-Id';

const makeRemoteSteps = (): StepJson[] =>
	[1, 2, 3].map((position) => ({
		stepType: 'replace',
		from: position,
		to: position,
		slice: { content: [], openStart: 0, openEnd: 0 },
		clientId: 'remote-client',
		userId: 'remote-user',
	}));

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

describe('reconnection analytics', () => {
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

	it('Should not reconnecting analytics after being disconnected for less than 3s', async () => {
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

		jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 2 * 1000); // Time travel 2s to the past
		channel.emit('disconnect', {
			reason: 'Testing - Faking that we got disconnected 2s ago',
		});

		channel.emit('connected', {
			sid: 'pweq3Q7NOPY4y88QAGyr',
			initialized: true,
		});

		advanceAnimationFrame();
		expect(catchupv2).not.toHaveBeenCalledWith(CatchupEventReason.RECONNECTED);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(0);
		provider.destroy();
	});

	it('Should trigger reconnecting analytics after being disconnected for more than 3s', async () => {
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

		jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 3 * 1000); // Time travel 3s to the past
		channel.emit('disconnect', {
			reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
		});

		channel.emit('connected', {
			sid: 'pweq3Q7NOPY4y88QAGyr',
			initialized: true,
		});

		advanceAnimationFrame();
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'providerReconnection',
			actionSubject: 'collab',
			attributes: {
				collabService: 'ncs',
				disconnectionPeriodSeconds: 3,
				remoteStepsLength: 0,
				unconfirmedStepsLength: undefined,
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				eventStatus: 'INFO',
				network: {
					status: 'ONLINE',
				},
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				subProduct: undefined,
			},
			source: 'unknown',
			tags: ['editor'],
		});
		provider.destroy();
	});

	it('Should trigger reconnecting analytics after being disconnected for more than 5s', async () => {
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

		jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 5.1 * 1000); // Time travel 5s to the past
		channel.emit('disconnect', {
			reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
		});

		channel.emit('connected', {
			sid: 'pweq3Q7NOPY4y88QAGyr',
			initialized: true,
		});

		advanceAnimationFrame();
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'providerReconnection',
			actionSubject: 'collab',
			attributes: {
				collabService: 'ncs',
				disconnectionPeriodSeconds: 5,
				remoteStepsLength: 0,
				unconfirmedStepsLength: undefined,
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				eventStatus: 'INFO',
				network: {
					status: 'ONLINE',
				},
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				subProduct: undefined,
			},
			source: 'unknown',
			tags: ['editor'],
		});
		provider.destroy();
	});

	it('Should trigger reconnecting analytics with unconfirmed steps after being disconnected', async () => {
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

		const mockedSteps = [new ReplaceStep(1, 1, Slice.empty), new ReplaceStep(2, 2, Slice.empty)];
		jest

			.spyOn(getDocumentService(provider), 'getUnconfirmedSteps')
			.mockImplementationOnce(() => mockedSteps);

		jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 3 * 1000); // Time travel 3s to the past
		channel.emit('disconnect', {
			reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
		});

		channel.emit('connected', {
			sid: 'pweq3Q7NOPY4y88QAGyr',
			initialized: true,
		});

		advanceAnimationFrame();
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'providerReconnection',
			actionSubject: 'collab',
			attributes: {
				collabService: 'ncs',
				disconnectionPeriodSeconds: 3,
				remoteStepsLength: 0,
				unconfirmedStepsLength: 2,
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				eventStatus: 'INFO',
				network: {
					status: 'ONLINE',
				},
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				subProduct: undefined,
			},
			source: 'unknown',
			tags: ['editor'],
		});
		provider.destroy();
	});

	it('Should trigger reconnecting analytics with remote steps after being disconnected', async () => {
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

		jest.mocked(catchupv2).mockImplementation(async ({ onCatchupComplete }) => {
			onCatchupComplete?.(makeRemoteSteps());
			return false;
		});
		provider.initialize(() => editorState);

		jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 3 * 1000); // Time travel 3s to the past
		channel.emit('disconnect', {
			reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
		});

		channel.emit('connected', {
			sid: 'pweq3Q7NOPY4y88QAGyr',
			initialized: true,
		});

		advanceAnimationFrame();
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'providerReconnection',
			actionSubject: 'collab',
			attributes: {
				collabService: 'ncs',
				disconnectionPeriodSeconds: 3,
				remoteStepsLength: 3,
				unconfirmedStepsLength: undefined,
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				eventStatus: 'INFO',
				network: {
					status: 'ONLINE',
				},
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				subProduct: undefined,
			},
			source: 'unknown',
			tags: ['editor'],
		});
		provider.destroy();
	});

	it('Should trigger reconnecting analytics when a suspension is detected and the disconnect looks brief', async () => {
		// Reset catchupv2 mock to return empty steps for this test
		jest.mocked(catchupv2).mockImplementation(async ({ onCatchupComplete }) => {
			onCatchupComplete?.([]);
			return false;
		});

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
		jest.mocked(getMaxGapSince).mockReturnValue(600 * 1000);

		jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 2 * 1000);
		channel.emit('disconnect', {
			reason: 'Testing - Faking that we got disconnected 2s ago',
		});

		channel.emit('connected', {
			sid: 'pweq3Q7NOPY4y88QAGyr',
			initialized: true,
		});

		advanceAnimationFrame();
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'providerReconnection',
			actionSubject: 'collab',
			attributes: {
				collabService: 'ncs',
				disconnectionPeriodSeconds: 600,
				remoteStepsLength: 0,
				unconfirmedStepsLength: undefined,
				documentAri: 'ari:cloud:confluence:ABC:page/testpage',
				eventStatus: 'INFO',
				network: {
					status: 'ONLINE',
				},
				packageName: '@product/platform',
				packageVersion: '0.0.0',
				subProduct: undefined,
			},
			source: 'unknown',
			tags: ['editor'],
		});
		provider.destroy();
	});

	describe('offline editing', () => {
		const editorState: any = {
			config: {
				pluginsByKey: {
					collab$: {
						spec: {
							config: {
								clientID: clientId,
							},
						},
					},
				},
			},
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
			collab$: {
				unconfirmed: [{ step: { type: 'fakeStep' } }],
				spec: {
					config: {
						clientID: clientId,
					},
				},
			},
			collab: {
				steps: [{ type: 'fakeStep' }],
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

		it('should notify editor of potential conflict after being disconnected', () => {
			const fakeAnalyticsWebClient = {
				sendOperationalEvent: jest.fn(),
				sendScreenEvent: jest.fn(),
				sendTrackEvent: jest.fn(),
				sendUIEvent: jest.fn(),
			};
			const remoteSteps = makeRemoteSteps();

			jest.spyOn(getConflictChanges, 'getConflictChanges').mockImplementation(() => ({
				inserted: [{ from: 1, to: 2, local: Slice.empty, remote: Slice.empty }],
				deleted: [],
			}));

			jest
				.spyOn(ProseMirrorStep, 'fromJSON')
				.mockImplementation(() => new ReplaceStep(1, 1, Slice.empty));
			const provider = createSocketIOCollabProvider({
				...testProviderConfig,
				analyticsClient: fakeAnalyticsWebClient,
			});

			const documentService = getDocumentService(provider);
			const emitterCallback = jest.fn(documentService['providerEmitCallback']);
			documentService['providerEmitCallback'] = emitterCallback;
			jest.mocked(catchupv2).mockImplementation(async ({ onCatchupComplete }) => {
				onCatchupComplete?.(remoteSteps);
				return false;
			});
			provider.initialize(() => editorState);

			jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 3 * 1000); // Time travel 3s to the past
			channel.emit('disconnect', {
				reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
			});

			channel.emit('connected', {
				sid: 'pweq3Q7NOPY4y88QAGyr',
				initialized: true,
			});

			advanceAnimationFrame();

			expect(emitterCallback).toHaveBeenCalledWith('data:conflict', {
				offlineDoc: expect.any(Object),
				inserted: expect.any(Array),
				deleted: expect.any(Array),
			});

			provider.destroy();
		});

		it('should not notify after being disconnected if there are no remote steps', () => {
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

			const documentService = getDocumentService(provider);
			const emitterCallback = jest.fn(documentService['providerEmitCallback']);
			documentService['providerEmitCallback'] = emitterCallback;
			jest.mocked(catchupv2).mockImplementation(async ({ onCatchupComplete }) => {
				onCatchupComplete?.([]);
				return false;
			});
			provider.initialize(() => editorState);

			jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 3 * 1000); // Time travel 3s to the past
			channel.emit('disconnect', {
				reason: 'Testing - Faking that we got disconnected 3s ago, HAHAHA, take that code',
			});

			channel.emit('connected', {
				sid: 'pweq3Q7NOPY4y88QAGyr',
				initialized: true,
			});

			advanceAnimationFrame();

			expect(emitterCallback).not.toHaveBeenCalledWith('data:conflict', {
				offlineDoc: expect.any(Object),
			});

			provider.destroy();
			emitterCallback.mockClear();
		});
	});

	it('Should not trigger catchup on initial connection regardless of relevance', async () => {
		const provider = createSocketIOCollabProvider(testProviderConfig);

		const analyticsHelper = new AnalyticsHelper(testProviderConfig.documentAri);

		const emitterCallback = jest.fn();

		const throttledCatchupv2Spy = jest.fn();

		await provider.setup({
			getState: () => editorState,
		});

		provider.initialize(() => editorState);

		provider.on('connected', emitterCallback);

		provider['channel'] = channel;
		provider['analyticsHelper'] = analyticsHelper;
		jest
			.spyOn(getDocumentService(provider), 'throttledCatchupv2')
			.mockImplementation(throttledCatchupv2Spy);

		const initialDraft: InitialDraft = {
			document: { type: 'doc', version: 1, content: [] },
			version: 1,
			metadata: { relevance: 'STALE', title: 'Test' },
		};

		provider['initialDraft'] = initialDraft;

		channel.emit('connected', {
			sid: 'test-sid',
			initialized: true,
		});

		expect(throttledCatchupv2Spy).not.toHaveBeenCalled();

		provider.destroy();
		emitterCallback.mockClear();
	});
});
