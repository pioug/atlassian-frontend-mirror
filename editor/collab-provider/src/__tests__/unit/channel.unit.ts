import '../jest_mocks/socket.io-client.mock';

jest.mock('@atlaskit/util-service-support/constants', () => ({
	...jest.requireActual('@atlaskit/util-service-support/constants'),
	utils: {
		requestService: jest.fn(),
	},
}));

import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';

import type { AnalyticsWebClient } from '@atlaskit/analytics-listeners/types';
import type { Metadata, CollabSendableSelection, StepJson } from '@atlaskit/editor-common/collab';
import { utils } from '@atlaskit/util-service-support/constants';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import AnalyticsHelper from '../../analytics/analytics-helper';
import * as Performance from '../../analytics/performance';
import { Channel } from '../../channel';
import Network from '../../connectivity/network';
import { NotConnectedError, NotInitializedError } from '../../errors/custom-errors';
import { getProduct, getSubProduct } from '../../helpers/utils';
import { createSocketIOSocket } from '../../socket-io-provider';
import type {
	ChannelEvent,
	Config,
	InitPayload,
	PresencePayload,
	StepsPayload,
	ProductInformation,
	NamespaceStatus,
	NativeProviderDiagnostics,
	InitAndAuthData,
	AuthCallback,
} from '../../types';

function getSocket(channel: Channel): NonNullable<ReturnType<Channel['getSocket']>> {
	const socket = channel.getSocket();
	if (!socket) {
		throw new Error('Expected the channel to have a socket');
	}
	return socket;
}

function getSocketEvent(channel: Channel, name: string): unknown {
	const socket = getSocket(channel);
	if ('events' in socket && socket.events instanceof Map) {
		return socket.events.get(name);
	}
	throw new Error('Expected the socket mock to expose its event handlers');
}

function getAuthCallback(
	socket: ReturnType<Channel['getSocket']>,
): jest.Mock<void, [InitAndAuthData]> {
	if (socket && '_authCb' in socket && jest.isMockFunction(socket._authCb)) {
		return socket._authCb;
	}
	throw new Error('Expected the socket mock to expose its auth callback');
}

const expectValidChannel = (channel: Channel): void => {
	expect(channel).toBeDefined();
	expect(channel.getSocket()).toBe(null);
	channel.connect();
	expect(channel.getSocket()).toBeDefined();
	const eventHandler = getSocketEvent(channel, 'connect');
	expect(eventHandler).toBeDefined();
};

const allExpectedEventNames: string[] = [
	'connect',
	'data',
	'steps:added',
	'recovery:required',
	'participant:telepointer',
	'presence:joined',
	'participant:left',
	'participant:updated',
	'metadata:changed',
	'disconnect',
	'error',
	'status',
];

const fakeAnalyticsWebClient: AnalyticsWebClient = {
	sendOperationalEvent: jest.fn(),
	sendScreenEvent: jest.fn(),
	sendTrackEvent: jest.fn(),
	sendUIEvent: jest.fn(),
};

const fakeDocumentAri = 'ari:cloud:confluence:a436116f-02ce-4520-8fbb-7301462a1674:page/1731046230';
const testChannelConfig: Config = {
	url: 'https://localhost/ccollab',
	documentAri: fakeDocumentAri,
	createSocket: createSocketIOSocket,
	analyticsClient: fakeAnalyticsWebClient,
	path: '/ncs/cloud-id/activ-id/confluence',
};
const testPresenceChannelConfig: Config = {
	...testChannelConfig,
	isPresenceOnly: true,
};

const GET_CHANNEL_ASSERTION_COUNT = 4;
const getChannel = (config: Config = testChannelConfig): Channel => {
	const analyticsHelper = new AnalyticsHelper(
		config.documentAri,
		config.productInfo?.subProduct,
		config.analyticsClient,
	);
	const channel = new Channel(config, analyticsHelper);
	expectValidChannel(channel);
	return channel;
};

function nextChannelEvent<K extends keyof ChannelEvent>(
	channel: Channel,
	event: K,
): Promise<ChannelEvent[K]> {
	return new Promise((resolve) => {
		const listener = (payload: ChannelEvent[K]) => {
			channel.off(event, listener);
			resolve(payload);
		};
		channel.on(event, listener);
	});
}

const getExpectValidEventHandler =
	(channel: Channel) =>
	(expectedEventName: string): void => {
		const eventHandler = getSocketEvent(channel, expectedEventName);

		// Try/catch here to print the expectedEventName with reason in
		// the error, otherwise when tests fail, it is hard to know why
		try {
			expect(eventHandler).toBeDefined();
			expect(eventHandler).toBeInstanceOf(Function);
		} catch (err) {
			throw new Error(`${expectedEventName} is not a valid EventHandler: ${err}`);
		}
	};

describe('Channel unit tests', () => {
	beforeEach(() => {
		testChannelConfig.analyticsClient = {
			sendOperationalEvent: jest.fn(),
			sendScreenEvent: jest.fn(),
			sendTrackEvent: jest.fn(),
			sendUIEvent: jest.fn(),
		};
	});

	afterEach(jest.clearAllMocks);

	describe('socket admission metadata', () => {
		const experiment = 'platform_editor_collab_socket_admission_metadata';
		const creation: NativeProviderDiagnostics = {
			creationCaller: 'editPagePreload',
			requestedCallbackPresent: false,
			callbackSuppliedOnCacheHit: false,
		};

		it('captures the latest cache lookup at each handshake', () => {
			mockExpEnabled(experiment);
			const send = jest.spyOn(AnalyticsHelper.prototype, 'sendMissingProviderAdmission');
			const diagnostics = { ...creation };
			const socket = getChannel({
				...testChannelConfig,
				nativeProviderDiagnostics: diagnostics,
			}).getSocket()!;
			const reuse: NativeProviderDiagnostics = {
				...creation,
				lookupCaller: 'fullPageEditor',
				requestedCallbackPresent: true,
				callbackSuppliedOnCacheHit: true,
			};
			Object.assign(diagnostics, reuse);
			const receipt = { token: 'missing', mode: 'edit' };
			socket.emit('admission:token', { token: 'missing', mode: 'unrecognized' });
			socket.emit('admission:token', receipt);
			socket.emit('connect');
			socket.connect();
			socket.emit('admission:token', receipt);
			socket.emit('admission:token', receipt);

			expect(send.mock.calls).toEqual([
				[{ ...creation, connectionAttempt: 'first' }],
				[{ ...reuse, connectionAttempt: 'reconnect' }],
			]);
			expect(getAuthCallback(socket).mock.lastCall?.[0]).not.toHaveProperty('creationCaller');
		});

		it.each([
			[undefined, 'provider_missing', 'missing', 'presence'],
			[undefined, 'provider_missing', 'present', 'edit'],
			[jest.fn().mockResolvedValue(''), 'token_empty', 'missing', 'edit'],
			[jest.fn().mockResolvedValue('token'), undefined, 'present', 'edit'],
		] as const)(
			'annotates each handshake and excludes receipts outside the missing-callback edit cohort',
			async (permissionTokenRefresh, outcome, token, mode) => {
				mockExpEnabled(experiment);
				const send = jest.spyOn(AnalyticsHelper.prototype, 'sendMissingProviderAdmission');
				const channel = getChannel({
					...testChannelConfig,
					permissionTokenRefresh,
					nativeProviderDiagnostics: creation,
				});
				const socket = channel.getSocket()!;
				const callback = getAuthCallback(socket);
				await Promise.resolve();
				expect(callback.mock.lastCall?.[0].connectionAttempt).toBe('first');
				expect(callback.mock.lastCall?.[0].tokenOutcome).toBe(outcome);
				socket.emit('admission:token', { token, mode });
				expect(send).not.toHaveBeenCalled();
				socket.emit('connect');
				socket.connect();
				await Promise.resolve();
				expect(callback.mock.lastCall?.[0].connectionAttempt).toBe('reconnect');
			},
		);

		it('reports each channel milestone once across reconnects', () => {
			mockExpEnabled(experiment);
			const send = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');
			const socket = getChannel().getSocket()!;
			for (const token of ['present', 'missing', 'missing']) {
				socket.emit('admission:token', { token, mode: 'presence' });
			}
			expect(send.mock.calls.filter(([action]) => String(action) === 'channelAdmission')).toEqual([
				['channelAdmission', 'SUCCESS', { milestone: 'admitted', mode: 'presence' }],
				['channelAdmission', 'SUCCESS', { milestone: 'first_tokenless', mode: 'presence' }],
			]);
		});

		it('ignores unrecognized receipts without consuming a channel milestone', () => {
			mockExpEnabled(experiment);
			const send = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');
			const socket = getChannel().getSocket()!;
			socket.emit('admission:token', null);
			socket.emit('admission:token', { token: 'missing', mode: 'unexpected' });
			expect(send.mock.calls.filter(([action]) => String(action) === 'channelAdmission')).toEqual(
				[],
			);
		});

		it('omits telemetry for the control group', () => {
			mockExpDisabled(experiment);
			const channel = getChannel({ ...testChannelConfig, nativeProviderDiagnostics: creation });
			expect(getAuthCallback(channel.getSocket()).mock.lastCall?.[0]).toEqual({
				initialized: false,
				need404: undefined,
			});
			expect(getSocketEvent(channel, 'admission:token')).toBeUndefined();
		});
	});

	it('headers helper function should return common headers', async () => {
		const channel = getChannel({
			...testChannelConfig,
			productInfo: {
				product: 'Quirk',
				subProduct: 'All for one',
			},
		});

		const headers = await channel['commonHeaders']();

		expect(headers).toEqual({
			'x-product': 'Quirk',
			'x-subproduct': 'All for one',
		});
	});

	it('commonHeaders return x-token if premissionRefreshToken is provided', async () => {
		const channel = getChannel({
			...testChannelConfig,
			permissionTokenRefresh: jest.fn().mockResolvedValue('token'),
		});

		const headers = await channel['commonHeaders']();

		expect(headers).toEqual({
			'x-token': 'token',
			'x-product': 'unknown',
			'x-subproduct': 'unknown',
		});
	});

	it('should register eventHandlers as expected', () => {
		const channel = getChannel();
		const expectValidEventHandler = getExpectValidEventHandler(channel);

		allExpectedEventNames.forEach(expectValidEventHandler);
	});

	it('should return analytics upon successful initial document load', async () => {
		expect.assertions(2 + GET_CHANNEL_ASSERTION_COUNT);
		const channel = getChannel();

		const sendActionEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');

		const initialized = nextChannelEvent(channel, 'init');

		channel.getSocket()!.emit('data', {
			type: 'initial',
			doc: 'ari:cloud:confluence:a436116f-02ce-4520-8fbb-7301462a1674:page/1731046230',
			version: 1234567,
			userId: '123',
			requiredPageRecovery: true,
			metadata: {
				title: 'a-title',
			},
		} satisfies InitPayload & { requiredPageRecovery?: boolean; type: 'initial' });
		await initialized;
		expect(sendActionEventSpy).toHaveBeenCalledTimes(1);
		expect(sendActionEventSpy).toHaveBeenCalledWith('documentInit', 'SUCCESS', {
			hasTitle: true,
			latency: undefined,
			resetReason: undefined,
		});
	});

	it('should create connected channel as expected', async () => {
		const channel = getChannel();

		const connected = nextChannelEvent(channel, 'connected');

		expect(channel.getConnected()).toBe(false);
		channel.getSocket()!.emit('connect');

		expect(await connected).toEqual({
			sid: channel.getSocket()!.id,
			initialized: false,
		});
		expect(channel.getConnected()).toBe(true);
	});

	describe('connect event after disconnect', () => {
		const gate = 'collab_provider_channel_on_connect_null_socket_fix';

		it('ignores a connect event that arrives after disconnect when the gate is on', () => {
			passGate(gate);
			const channel = getChannel();
			const socket = channel.getSocket()!;
			channel.disconnect();
			const onConnected = jest.fn();
			channel.on('connected', onConnected);

			expect(() => socket.emit('connect')).not.toThrow();
			expect(onConnected).not.toHaveBeenCalled();
			expect(channel.getConnected()).toBe(false);
		});

		// The gate is evaluated last, so it is not read while a socket exists.
		it('still connects a new socket after disconnect and reconnect', () => {
			const channel = getChannel();
			channel.disconnect();
			channel.connect();
			const onConnected = jest.fn();
			channel.on('connected', onConnected);

			channel.getSocket()!.emit('connect');

			expect(onConnected).toHaveBeenCalledWith({
				sid: channel.getSocket()!.id,
				initialized: false,
			});
			expect(channel.getConnected()).toBe(true);
			channel.disconnect();
		});

		it('keeps throwing on a connect event after disconnect when the gate is off', () => {
			failGate(gate);
			const channel = getChannel();
			const socket = channel.getSocket()!;
			channel.disconnect();
			const onConnected = jest.fn();
			channel.on('connected', onConnected);

			expect(() => socket.emit('connect')).toThrow("Cannot read properties of null (reading 'id')");
			expect(onConnected).not.toHaveBeenCalled();
		});
	});

	describe('data event after disconnect', () => {
		const gate = 'collab_provider_channel_on_connect_null_socket_fix';
		const initialData = {
			type: 'initial',
			doc: { type: 'doc', content: [] },
			version: 1,
			userId: 'user-id',
			metadata: {},
		};

		it('ignores a data event that arrives after disconnect when the gate is on', () => {
			passGate(gate);
			const channel = getChannel();
			const socket = channel.getSocket()!;
			channel.disconnect();
			const onInit = jest.fn();
			channel.on('init', onInit);

			expect(() => socket.emit('data', initialData)).not.toThrow();
			expect(onInit).not.toHaveBeenCalled();
			expect(channel.getInitialized()).toBe(false);
		});

		it('keeps throwing on a data event after disconnect when the gate is off', () => {
			failGate(gate);
			const channel = getChannel();
			const socket = channel.getSocket()!;
			channel.disconnect();

			expect(() => socket.emit('data', initialData)).toThrow(
				"Cannot read properties of null (reading 'id')",
			);
			expect(channel.getInitialized()).toBe(false);
		});
	});

	it('should create connected channel with "need404" flag', async () => {
		let authData: any;

		// Overriding createSocket to properly spy on auth callback's callback
		const customCreateSocket = (
			url: string,
			auth?: AuthCallback | InitAndAuthData,
			productInfo?: ProductInformation,
		): Socket => {
			authData = auth;
			const { pathname } = new URL(url);
			return io(url, {
				withCredentials: true,
				transports: ['polling', 'websocket'],
				path: `/${pathname.split('/')[1]}/socket.io`,
				auth,
				extraHeaders: {
					'x-product': getProduct(productInfo),
					'x-subproduct': getSubProduct(productInfo),
				},
			});
		};

		const channel = getChannel({
			...testChannelConfig,
			need404: true,
			createSocket: customCreateSocket,
		});

		const connected = nextChannelEvent(channel, 'connected');

		expect(channel.getConnected()).toBe(false);
		channel.getSocket()!.emit('connect');

		expect(await connected).toEqual({
			sid: channel.getSocket()!.id,
			initialized: false,
		});
		expect(channel.getConnected()).toBe(true);
		expect(authData).toEqual(expect.any(Function));
	});

	it('should connect and initialize channel when initialized flag is passed', async () => {
		let authData: any;
		// Overriding createSocket to properly spy on auth callback's callback
		const customCreateSocket = (
			url: string,
			auth?: AuthCallback | InitAndAuthData,
			productInfo?: ProductInformation,
		): Socket => {
			authData = auth;
			const { pathname } = new URL(url);
			return io(url, {
				withCredentials: true,
				transports: ['polling', 'websocket'],
				path: `/${pathname.split('/')[1]}/socket.io`,
				auth,
				extraHeaders: {
					'x-product': getProduct(productInfo),
					'x-subproduct': getSubProduct(productInfo),
				},
			});
		};
		const channel = getChannel({
			...testChannelConfig,
			need404: true,
			createSocket: customCreateSocket,
		});
		const connected = nextChannelEvent(channel, 'connected');

		channel.connect(true);
		channel.getSocket()!.emit('connect');

		expect(await connected).toEqual({
			sid: channel.getSocket()!.id,
			initialized: true,
		});
		expect(channel.getConnected()).toBe(true);
		expect(authData).toEqual(expect.any(Function));
	});

	it('should handle connect_error when no data in error', () => {
		// There is 7 assertions in the test, plus GET_CHANNEL_ASSERTION_COUNT from `getChannel` calling `expectValidChannel`
		expect.assertions(7 + GET_CHANNEL_ASSERTION_COUNT);
		const measureStopSpy = jest
			.spyOn(Performance, 'stopMeasure')
			.mockImplementation(() => ({ duration: 69, startTime: 420 }));
		const sendActionEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendActionEvent');
		const sendErrorEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendErrorEvent');

		const error: Error = { name: 'kerfuffle', message: 'oh gosh oh bother' };

		const channel = getChannel({
			...testChannelConfig,
			permissionTokenRefresh: jest.fn().mockResolvedValue('token'),
		});
		channel.on('error', (data: any) => {
			expect(data).toEqual({
				message: error.message,
				data: {
					code: 'CONNECTION_ERROR',
				},
			});
		});

		channel['onConnectError'](error);

		expect(measureStopSpy).toHaveBeenCalledTimes(1);
		expect(measureStopSpy).toHaveBeenCalledWith('socketConnect', expect.any(AnalyticsHelper));
		expect(sendActionEventSpy).toHaveBeenCalledTimes(1);
		expect(sendActionEventSpy).toHaveBeenCalledWith('connection', 'FAILURE', {
			latency: 69,
			usedCachedToken: false,
		});
		expect(sendErrorEventSpy).toHaveBeenCalledTimes(1);
		expect(sendErrorEventSpy).toHaveBeenCalledWith(error, 'Error while establishing connection');
	});

	it('should connect and disconnect', async () => {
		expect.assertions(5 + GET_CHANNEL_ASSERTION_COUNT);

		const channel = getChannel();
		const connected = nextChannelEvent(channel, 'connected');
		expect(channel.getConnected()).toBe(false);
		channel.getSocket()!.emit('connect');

		expect(await connected).toEqual({
			sid: channel.getSocket()!.id,
			initialized: expect.any(Boolean),
		});
		expect(channel.getConnected()).toBe(true);

		const disconnected = nextChannelEvent(channel, 'disconnect');
		channel.getSocket()!.emit('disconnect', 'transport error');

		expect(await disconnected).toEqual({ reason: 'transport error' });
		expect(channel.getConnected()).toBe(false);
	});

	it('should emit an error if we catch an error during reconnecting', async () => {
		expect.assertions(3 + GET_CHANNEL_ASSERTION_COUNT);
		const channel = getChannel();
		const sendErrorEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendErrorEvent');
		const connectError = new Error(
			'Have you ever been so far as decided to use even want more like',
		);

		// Now make reconnects fail, only once, so we don't mess up the global socket IO mock
		channel.getSocket()!.connect = jest.fn().mockImplementationOnce(() => {
			throw new Error('Have you ever been so far as decided to use even want more like');
		});

		const reportedError = nextChannelEvent(channel, 'error');

		channel.getSocket()!.emit('disconnect', 'io server disconnect');

		expect(await reportedError).toEqual({
			data: {
				code: 'RECONNECTION_ERROR',
				status: 500,
			},
			message: 'Caught error during reconnection',
		});
		expect(sendErrorEventSpy).toHaveBeenCalledTimes(1);
		expect(sendErrorEventSpy).toHaveBeenCalledWith(
			connectError,
			'Error while reconnecting the channel',
		);
	});

	describe('reconnect after io server disconnect', () => {
		const gate = 'collab_security_hardening';

		const withJitter = (test: (channel: Channel, connect: jest.Mock) => void) => {
			jest.useFakeTimers();
			const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
			const channel = getChannel();
			const connect = jest.fn();
			channel.getSocket()!.connect = connect;
			try {
				test(channel, connect);
			} finally {
				channel.disconnect();
				randomSpy.mockRestore();
				jest.useRealTimers();
			}
		};

		it('waits for a random jitter of up to 2 seconds before it reconnects when the gate is on', () => {
			passGate(gate);
			withJitter((channel, connect) => {
				channel.getSocket()!.emit('disconnect', 'io server disconnect');

				jest.advanceTimersByTime(999);
				expect(connect).not.toHaveBeenCalled();

				jest.advanceTimersByTime(1);
				expect(connect).toHaveBeenCalledTimes(1);
			});
		});

		it('does not reconnect when the channel disconnects during the jitter', () => {
			passGate(gate);
			withJitter((channel, connect) => {
				channel.getSocket()!.emit('disconnect', 'io server disconnect');
				channel.disconnect();

				jest.advanceTimersByTime(2000);
				expect(connect).not.toHaveBeenCalled();
			});
		});

		it('does not reconnect when a hidden tab closes the connection during the jitter', () => {
			passGate(gate);
			const hidden = jest.spyOn(Document.prototype, 'hidden', 'get').mockReturnValue(true);
			try {
				withJitter((channel, connect) => {
					channel.getSocket()!.emit('disconnect', 'io server disconnect');
					channel.autoDisconnect(undefined, 0);

					jest.advanceTimersByTime(2000);
					expect(connect).not.toHaveBeenCalled();
				});
			} finally {
				hidden.mockRestore();
			}
		});

		it('does not reconnect when the server rejects the connection during the jitter', () => {
			passGate(gate);
			withJitter((channel, connect) => {
				channel.on('error', jest.fn());
				channel.getSocket()!.emit('disconnect', 'io server disconnect');
				channel
					.getSocket()!
					.emit('connect_error', Object.assign(new Error('forbidden'), { data: { status: 403 } }));

				jest.advanceTimersByTime(2000);
				expect(connect).not.toHaveBeenCalled();
			});
		});

		it('reconnects once when the server disconnects again during the jitter', () => {
			passGate(gate);
			withJitter((channel, connect) => {
				channel.getSocket()!.emit('disconnect', 'io server disconnect');
				jest.advanceTimersByTime(500);
				channel.getSocket()!.emit('disconnect', 'io server disconnect');

				jest.advanceTimersByTime(999);
				expect(connect).not.toHaveBeenCalled();

				jest.advanceTimersByTime(1);
				expect(connect).toHaveBeenCalledTimes(1);
			});
		});

		it('emits a reconnection error after the jitter when the reconnect throws', () => {
			passGate(gate);
			withJitter((channel, connect) => {
				connect.mockImplementationOnce(() => {
					throw new Error('reconnect failed');
				});
				const onError = jest.fn();
				channel.on('error', onError);
				channel.getSocket()!.emit('disconnect', 'io server disconnect');

				jest.advanceTimersByTime(1000);
				expect(onError).toHaveBeenCalledWith({
					message: 'Caught error during reconnection',
					data: { status: 500, code: 'RECONNECTION_ERROR' },
				});
			});
		});

		it('reconnects at once when the gate is off', () => {
			failGate(gate);
			withJitter((channel, connect) => {
				channel.getSocket()!.emit('disconnect', 'io server disconnect');

				expect(connect).toHaveBeenCalledTimes(1);
			});
		});
	});

	it('should handle receiving initial data', async () => {
		const channel = getChannel();

		const initialized = nextChannelEvent(channel, 'init');

		expect(channel.getInitialized()).toBe(false);
		channel.getSocket()!.emit('data', {
			type: 'initial',
			doc: '',
			version: 1234567,
			userId: '123',
			metadata: {
				title: 'a-title',
			},
		} satisfies InitPayload & { requiredPageRecovery?: boolean; type: 'initial' });

		expect(await initialized).toEqual({
			doc: expect.stringMatching(/.*/u),
			version: expect.any(Number),
			userId: '123',
			metadata: {
				title: 'a-title',
			},
		});
		expect(channel.getInitialized()).toBe(true);
	});

	it('forwards recovery requests from NCS', () => {
		const channel = getChannel();
		const onRecoveryRequired = jest.fn();
		const onStepsAdded = jest.fn();
		channel.on('recovery:required', onRecoveryRequired);
		channel.on('steps:added', onStepsAdded);

		const payload = { reason: 'steps_migration' };
		channel.getSocket()!.emit('recovery:required', payload);

		expect(onRecoveryRequired).toHaveBeenCalledTimes(1);
		expect(onRecoveryRequired).toHaveBeenCalledWith(payload);
		expect(onStepsAdded).not.toHaveBeenCalled();
	});

	it('should handle receiving steps:added from server', async () => {
		const channel = getChannel();

		const stepsAdded = nextChannelEvent(channel, 'steps:added');

		channel.getSocket()!.emit('steps:added', {
			version: 121423674845,
			steps: [],
		} satisfies StepsPayload);

		expect(await stepsAdded).toEqual({
			steps: expect.any(Array),
			version: expect.any(Number),
		});
	});

	it('should keep the invocationId of every step when receiving steps:added from server', () => {
		const channel = getChannel();
		const buildStep = (invocationId?: string): StepJson => ({
			stepType: 'replace',
			clientId: 'client-1',
			userId: 'ari:cloud:identity::user/123',
			from: 7,
			to: 7,
			slice: { content: [], openStart: 0, openEnd: 0 },
			...(invocationId === undefined ? {} : { invocationId }),
		});

		// One batch may carry several invocations alongside steps that have no invocationId.
		const steps = [
			buildStep('01K3M8R7Y9X2Q4W6E8T0V1N3P5'),
			buildStep('01K3M8R7Y9X2Q4W6E8T0V1N3P5'),
			buildStep('01K3M8R7Y9X2Q4W6E8T0V1N3P6'),
			buildStep(),
		];

		// Collect rather than assert inside the handler: a later test dispatching a window `online`
		// event reconnects this channel, and the socket mock replays its own steps:added payload on
		// connect, so an asserting handler would fire again inside an unrelated test.
		const received: StepsPayload[] = [];
		channel.on('steps:added', (data: StepsPayload) => {
			received.push(data);
		});
		channel.getSocket()!.emit('steps:added', { version: 42, steps } satisfies StepsPayload);
		channel.disconnect();

		expect(received).toHaveLength(1);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(received[0].steps.map((step) => step.invocationId)).toEqual([
			'01K3M8R7Y9X2Q4W6E8T0V1N3P5',
			'01K3M8R7Y9X2Q4W6E8T0V1N3P5',
			'01K3M8R7Y9X2Q4W6E8T0V1N3P6',
			undefined,
		]);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(received[0].steps).toEqual(steps);
	});

	it('should handle receiving participant:telepointer from server', async () => {
		failGate('collab_security_hardening');
		const channel = getChannel();

		const telepointer = nextChannelEvent(channel, 'participant:telepointer');

		channel.getSocket()!.emit('participant:telepointer', {
			sessionId: 'abc',
			userId: 'cbfb',
			clientId: 'fbfbfb',
			timestamp: 456734573473564,
			data: {
				type: 'textSelection',
				anchor: 3,
				head: 3,
			},
		} satisfies PresencePayload);

		expect(await telepointer).toEqual({
			type: 'textSelection',
			anchor: 3,
			head: 3,
			timestamp: 456734573473564,
		} satisfies CollabSendableSelection & { timestamp: number });
	});

	it('should add the NCS envelope session to a telepointer when collab_security_hardening is on', async () => {
		passGate('collab_security_hardening');
		const channel = getChannel();

		const telepointer = nextChannelEvent(channel, 'participant:telepointer');

		channel.getSocket()!.emit('participant:telepointer', {
			sessionId: 'abc',
			userId: 'cbfb',
			clientId: 'fbfbfb',
			timestamp: 456734573473564,
			data: {
				type: 'textSelection',
				anchor: 3,
				head: 3,
			},
		} satisfies PresencePayload);

		expect(await telepointer).toEqual({
			type: 'textSelection',
			anchor: 3,
			head: 3,
			sessionId: 'abc',
			timestamp: 456734573473564,
		} satisfies CollabSendableSelection & { sessionId: string; timestamp: number });
	});

	it('should keep the NCS envelope session and timestamp when a telepointer payload names another session', async () => {
		passGate('collab_security_hardening');
		const channel = getChannel();

		const telepointer = nextChannelEvent(channel, 'participant:telepointer');

		channel.getSocket()!.emit('participant:telepointer', {
			sessionId: 'sender-session',
			timestamp: 456734573473564,
			data: {
				sessionId: 'victim-session',
				timestamp: 1,
				clientId: 'fbfbfb',
				userId: 'cbfb',
				selection: { type: 'textSelection', anchor: 3, head: 3 },
			},
		});

		expect(await telepointer).toEqual({
			sessionId: 'sender-session',
			timestamp: 456734573473564,
			clientId: 'fbfbfb',
			userId: 'cbfb',
			selection: { type: 'textSelection', anchor: 3, head: 3 },
		});
	});

	describe('should emit errors to the provider', () => {
		describe('step rejection', () => {
			it('when a more recent change was already stored when the step arrived at NCS', async () => {
				const channel = getChannel();

				const reportedError = nextChannelEvent(channel, 'error');

				channel.getSocket()?.emit('error', {
					code: 'HEAD_VERSION_UPDATE_FAILED',
					meta: 'The version number does not match the current head version.',
					message: 'Version number does not match current head version.',
				});

				expect(await reportedError).toEqual({
					code: 'HEAD_VERSION_UPDATE_FAILED',
					meta: 'The version number does not match the current head version.',
					message: 'Version number does not match current head version.',
				});
			});

			it('when a conflict happened when storing a step in the store', async () => {
				const channel = getChannel();

				const reportedError = nextChannelEvent(channel, 'error');

				channel.getSocket()?.emit('error', {
					code: 'VERSION_NUMBER_ALREADY_EXISTS',
					meta: 'Incoming version number already exists. Therefore, new Prosmirror steps will be rejected.',
					message: 'Version already exists',
				});

				expect(await reportedError).toEqual({
					code: 'VERSION_NUMBER_ALREADY_EXISTS',
					meta: 'Incoming version number already exists. Therefore, new Prosmirror steps will be rejected.',
					message: 'Version already exists',
				});
			});
		});
	});

	it('should handle receiving presence:joined from server', async () => {
		const channel = getChannel();

		const joined = nextChannelEvent(channel, 'presence:joined');

		// Socket IO connects automatically but the mock doesn't

		getSocket(channel).connect();

		expect(await joined).toEqual({
			sessionId: 'NX5-eFC6rmgE7Y3PAH1D',
			timestamp: 1680759407925,
		} satisfies Pick<PresencePayload, 'sessionId' | 'timestamp'>);
	});

	it('should handle receiving participant:left from server', async () => {
		const channel = getChannel();

		const left = nextChannelEvent(channel, 'participant:left');

		channel.getSocket()!.emit('participant:left', {
			sessionId: 'abc',
			userId: 'cbfb',
			clientId: 'fbfbfb',
			timestamp: 234562345623653,
		} satisfies PresencePayload);

		expect(await left).toEqual({
			sessionId: 'abc',
			userId: 'cbfb',
			clientId: 'fbfbfb',
			timestamp: 234562345623653,
		} satisfies PresencePayload);
	});

	it('should handle receiving participant:updated from server', async () => {
		const channel = getChannel();

		const updated = nextChannelEvent(channel, 'participant:updated');

		// Socket IO connects automatically but the mock doesn't

		getSocket(channel).connect();

		expect(await updated).toEqual({
			clientId: 3274991230,
			sessionId: 'NX5-eFC6rmgE7Y3PAH1D',
			timestamp: 1680759407071,
			userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
			permit: {
				isPermittedToEdit: true,
				isPermittedToView: true,
				isPermittedToComment: true,
			},
		});
	});

	it('should let a participant:updated payload set the session when collab_security_hardening is off', async () => {
		failGate('collab_security_hardening');
		const channel = getChannel();

		const updated = nextChannelEvent(channel, 'participant:updated');

		channel.getSocket()!.emit('participant:updated', {
			sessionId: 'sender-session',
			timestamp: 1680759407071,
			data: {
				sessionId: 'victim-session',
				timestamp: 1,
				clientId: 3274991230,
				userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
			},
		});

		expect(await updated).toEqual({
			sessionId: 'victim-session',
			timestamp: 1,
			clientId: 3274991230,
			userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
		});
	});

	it('should handle a participant:updated packet without data when collab_security_hardening is on', async () => {
		passGate('collab_security_hardening');
		const channel = getChannel();

		const updated = nextChannelEvent(channel, 'participant:updated');

		channel.getSocket()!.emit('participant:updated', {
			sessionId: 'sender-session',
			timestamp: 1680759407071,
			clientId: 3274991230,
		});

		expect(await updated).toEqual({
			sessionId: 'sender-session',
			timestamp: 1680759407071,
			clientId: 3274991230,
		});
	});

	it('should keep the NCS envelope session and timestamp when a participant:updated payload names another session', async () => {
		passGate('collab_security_hardening');
		const channel = getChannel();

		const updated = nextChannelEvent(channel, 'participant:updated');

		channel.getSocket()!.emit('participant:updated', {
			sessionId: 'sender-session',
			timestamp: 1680759407071,
			data: {
				sessionId: 'victim-session',
				timestamp: 1,
				clientId: 3274991230,
				userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
			},
		});

		expect(await updated).toEqual({
			sessionId: 'sender-session',
			timestamp: 1680759407071,
			clientId: 3274991230,
			userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
		});
	});

	it('should keep an AI provider session that the sender derives from its own session', async () => {
		passGate('collab_security_hardening');
		const channel = getChannel();

		const updated = nextChannelEvent(channel, 'participant:updated');

		channel.getSocket()!.emit('participant:updated', {
			sessionId: 'sender-session',
			timestamp: 1680759407071,
			data: {
				sessionId: 'agent:rovo::sender-session',
				clientId: 'agent:rovo::3274991230',
				userId: 'agent:rovo',
			},
		});

		expect(await updated).toEqual({
			sessionId: 'agent:rovo::sender-session',
			timestamp: 1680759407071,
			clientId: 'agent:rovo::3274991230',
			userId: 'agent:rovo',
		});
	});

	it('should handle receiving metadata:changed from server', async () => {
		const channel = getChannel();

		const metadataChanged = nextChannelEvent(channel, 'metadata:changed');

		channel.getSocket()!.emit('metadata:changed', { title: 'a new title', editorWidth: 'abc' });

		expect(await metadataChanged).toEqual({ title: 'a new title', editorWidth: 'abc' });
	});

	it('should handle receiving width:changed from server', async () => {
		const channel = getChannel();

		const metadataChanged = nextChannelEvent(channel, 'metadata:changed');

		channel.getSocket()!.emit('metadata:changed', {
			editorWidth: 'My tremendous page width!',
		} satisfies Metadata);

		expect(await metadataChanged).toEqual({
			editorWidth: 'My tremendous page width!',
		} satisfies Metadata);
	});

	it('should handle receiving restore event from server', async () => {
		const channel = getChannel();
		channel['initialized'] = true;
		const mockRestoreData = {
			doc: {
				content: [
					{
						content: [
							{
								text: 'lol',
								type: 'text',
							},
						],
						type: 'paragraph',
					},
				],
				type: 'doc',
			},
			version: 3,
			userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
			metadata: { expire: 1680844522, title: 'Notes' },
		};

		const restored = nextChannelEvent(channel, 'restore');

		channel.getSocket()!.emit('data', {
			type: 'initial',
			...mockRestoreData,
		} satisfies InitPayload & { type: 'initial' });

		expect(await restored).toEqual(mockRestoreData);
	});

	it('should send x-token when making catchupv2 call if tokenRefresh exist', async () => {
		const permissionTokenRefresh = jest.fn().mockResolvedValue(Promise.resolve('new-token'));
		const configuration = {
			...testChannelConfig,
			permissionTokenRefresh,
		};
		const spy = jest.spyOn(utils, 'requestService').mockResolvedValue({
			steps: 'steps',
			metadata: 'meta',
		});

		const channel = getChannel(configuration);
		await channel.fetchCatchupv2(1, 'some-random-prosemirror-client-Id', undefined);

		expect(permissionTokenRefresh).toHaveBeenCalledTimes(2);
		expect(spy).toHaveBeenCalledTimes(1);
		expect(spy).toHaveBeenCalledWith(expect.anything(), {
			path: 'document/ari%3Acloud%3Aconfluence%3Aa436116f-02ce-4520-8fbb-7301462a1674%3Apage%2F1731046230/catchupv2',
			queryParams: {
				version: 1,
				clientId: 'some-random-prosemirror-client-Id',
			},
			requestInit: {
				headers: {
					'x-token': 'new-token',
					'x-product': 'unknown',
					'x-subproduct': 'unknown',
				},
			},
		});
	});

	describe('required socket permission tokens', () => {
		it.each([false, true])(
			'retries token acquisition on an open Socket.IO transport until success or teardown (teardown=%s)',
			async (teardown) => {
				jest.useFakeTimers();
				const { Manager } =
					jest.requireActual<typeof import('socket.io-client')>('socket.io-client');
				const manager = new Manager({ autoConnect: false });
				// Exercise the real namespace handshake, with only the underlying transport stubbed.
				jest.spyOn(manager, 'open').mockReturnValue(manager);
				manager._readyState = 'open';
				const packet = jest.spyOn(manager, '_packet').mockImplementation(() => {});
				const refresh = jest
					.fn()
					.mockResolvedValueOnce(null)
					.mockRejectedValueOnce(new Error('unavailable'))
					.mockResolvedValueOnce('valid-token');
				const channel = new Channel(
					{
						...testChannelConfig,
						requirePermissionToken: true,
						permissionTokenRefresh: refresh,
						createSocket: (_url, auth) => manager.socket('/session', { auth }).connect(),
					},
					new AnalyticsHelper(fakeDocumentAri),
				);
				const report = jest.fn();
				channel.on('error', report);
				try {
					channel.connect();
					await Promise.resolve();
					expect(refresh).toHaveBeenCalledTimes(1);
					expect(packet).not.toHaveBeenCalled();
					jest.advanceTimersByTime(1000);
					await Promise.resolve();
					expect(refresh).toHaveBeenCalledTimes(2);
					expect(report).toHaveBeenCalledTimes(2);
					expect(packet).not.toHaveBeenCalled();
					if (teardown) channel.disconnect();
					jest.advanceTimersByTime(2000);
					await Promise.resolve();
					if (teardown) {
						expect(refresh).toHaveBeenCalledTimes(2);
						expect(packet).not.toHaveBeenCalled();
					} else {
						expect(packet).toHaveBeenCalledTimes(1);
						expect(packet).toHaveBeenCalledWith(
							expect.objectContaining({
								nsp: '/session',
								data: expect.objectContaining({ token: 'valid-token' }),
							}),
						);
					}
				} finally {
					channel.disconnect();
					jest.useRealTimers();
				}
			},
		);

		function connectWithRefresh(
			permissionTokenRefresh: Config['permissionTokenRefresh'],
			requirePermissionToken = true,
		) {
			let authenticate: AuthCallback;
			const channel = getChannel({
				...testChannelConfig,
				permissionTokenRefresh,
				requirePermissionToken,
				createSocket: (url, auth) => {
					if (typeof auth !== 'function') throw new Error('Expected socket auth callback');
					authenticate = auth;
					return createSocketIOSocket(url);
				},
			});
			const submit = jest.fn();
			const report = jest.fn();
			channel.on('error', report);
			return { authenticate: () => authenticate(submit), submit, report };
		}

		it.each([
			['missing', undefined],
			['null', jest.fn().mockResolvedValue(null)],
			['undefined', jest.fn().mockResolvedValue(undefined)],
			['empty', jest.fn().mockResolvedValue('')],
			['blank', jest.fn().mockResolvedValue('  ')],
			['rejected', jest.fn().mockRejectedValue(new Error('query failed'))],
		] as const)(
			'reports %s refresh on first connection and reconnect',
			async (_reason, refresh) => {
				const { authenticate, submit, report } = connectWithRefresh(refresh);
				await authenticate();
				await authenticate();
				expect(report).toHaveBeenCalledTimes(2);
				expect(report).toHaveBeenCalledWith(
					expect.objectContaining({
						data: expect.objectContaining({ code: 'TOKEN_ACQUISITION_ERROR' }),
					}),
				);
				expect(submit).not.toHaveBeenCalled();
			},
		);

		it('obtains a fresh token for each required handshake', async () => {
			const refresh = jest.fn().mockResolvedValueOnce('first').mockResolvedValueOnce('second');
			const { authenticate, submit } = connectWithRefresh(refresh);
			await authenticate();
			await authenticate();
			expect(submit).toHaveBeenNthCalledWith(1, expect.objectContaining({ token: 'first' }));
			expect(submit).toHaveBeenNthCalledWith(2, expect.objectContaining({ token: 'second' }));
		});

		it('keeps the optional callback behavior when enforcement is off', async () => {
			const { authenticate, submit } = connectWithRefresh(undefined, false);
			await authenticate();
			expect(submit).toHaveBeenCalledWith({ initialized: false, need404: undefined });
		});
	});

	describe('Token validity handling', () => {
		let permissionTokenRefresh: jest.Mock;
		let configuration: Config;
		let channel: Channel;

		beforeEach(async () => {
			permissionTokenRefresh = jest.fn().mockResolvedValue('token');
			configuration = {
				...testChannelConfig,
				permissionTokenRefresh,
			};
			channel = getChannel(configuration);
			// Before connected
			expect(permissionTokenRefresh).toHaveBeenCalledTimes(1);
			// wait for permissionTokenRefresh promise to resolve to set the token in channel
			await new Promise(process.nextTick);
			expect(getAuthCallback(channel.getSocket())).toHaveBeenCalledWith({
				initialized: false,
				need404: undefined,
				token: 'token',
			});
		});

		it('Handles errors thrown from permissionTokenRefresh', async () => {
			const reportedError = nextChannelEvent(channel, 'error');
			try {
				// Ensure no token is  cached
				channel.getSocket()!.emit('permission:invalidateToken', { reason: 'test' });
				expect(channel.getToken()).toBeUndefined();
				permissionTokenRefresh.mockClear();
				permissionTokenRefresh.mockRejectedValue({
					data: { meta: { reason: 'test' } },
				});

				// Force a reconnect
				channel.getSocket()?.close();
				channel.getSocket()?.connect();

				expect(await reportedError).toEqual({
					data: {
						code: 'TOKEN_PERMISSION_ERROR',
						meta: {
							originalError: {
								data: {
									meta: {
										reason: 'test',
									},
								},
							},
							reason: 'test',
						},
						status: 403,
					},
					message: 'Insufficient editing permissions',
				});
			} finally {
				channel.disconnect();
			}
		}, 2000);

		it('Gets new token on fetchCatchupv2 and passes it as x-token header if token not cached', async () => {
			const spy = jest.spyOn(utils, 'requestService').mockResolvedValue({
				steps: 'steps',
				metadata: 'meta',
			});

			//force token to be unset
			channel.getSocket()!.emit('permission:invalidateToken', { reason: 'test' });
			expect(channel.getToken()).toBeUndefined();

			//using differet return to identify new token
			permissionTokenRefresh.mockResolvedValue('brand-new-token');

			await channel.fetchCatchupv2(1, 'some-random-prosemirror-client-Id', undefined);
			//making sure permissionTokenRefresh is called a second time in fetchCatchup
			expect(permissionTokenRefresh).toHaveBeenCalledTimes(2);
			expect(spy).toHaveBeenCalledWith(
				expect.anything(),
				expect.objectContaining({
					requestInit: {
						headers: {
							'x-token': 'brand-new-token',
							'x-product': 'unknown',
							'x-subproduct': 'unknown',
						},
					},
				}),
			);
		});

		it('Should update initialized field when tokens are used on reconnect', async () => {
			// Setup channel with cacheToken disabled, the channel in the before each has cacheToken enabled.
			const permissionTokenRefresh = jest.fn().mockResolvedValue('token');
			configuration = {
				...testChannelConfig,
				permissionTokenRefresh,
				need404: true,
			};
			channel = getChannel(configuration);

			// wait for permissionTokenRefresh promise to resolve to set the token in channel
			await new Promise(process.nextTick);

			// verify authCb is initially called with false and clear mocks.
			expect(getAuthCallback(channel.getSocket())).toHaveBeenCalledTimes(1);
			expect(getAuthCallback(channel.getSocket())).toHaveBeenCalledWith({
				initialized: false, // Not initialized in the beginning
				need404: true,
				token: 'token',
			});
			getAuthCallback(channel.getSocket()).mockClear();

			// send initial data, should set channel['initialized'] to true
			channel.getSocket()!.emit('data', {
				type: 'initial',
				doc: '',
				version: 1234567,
				userId: '123',
				metadata: {
					title: 'a-title',
				},
			} satisfies InitPayload & { requiredPageRecovery?: boolean; type: 'initial' });

			expect(channel.getInitialized()).toEqual(true);

			// Force a reconnect
			channel.getSocket()?.close();
			channel.getSocket()?.connect();
			// wait for permissionTokenRefresh promise to resolve to set the token in channel
			await new Promise(process.nextTick);
			expect(getAuthCallback(channel.getSocket())).toHaveBeenCalledTimes(1);
			expect(getAuthCallback(channel.getSocket())).toHaveBeenCalledWith({
				initialized: true, // This variable is now true after initial doc is sent.
				need404: true,
				token: 'token',
			});

			// When re-connecting, the token is cleared
			expect(channel.getToken()).toBeUndefined();
		});
	});

	it('should handle receiving namespace lock status event from server', async () => {
		const channel = getChannel();

		const namespaceStatus = nextChannelEvent(channel, 'status');

		channel.getSocket()!.emit('status', {
			isLocked: true,
			waitTimeInMs: 10000,
			documentAri: 'mocked-documentARI',
			timestamp: 234562345623653,
		} satisfies NamespaceStatus & { documentAri: string });

		expect(await namespaceStatus).toEqual({
			isLocked: true,
			waitTimeInMs: 10000,
			documentAri: 'mocked-documentARI',
			timestamp: 234562345623653,
		} satisfies NamespaceStatus & { documentAri: string });
	});

	it('should handle receiving namespace unlock status event from server', async () => {
		const channel = getChannel();

		const namespaceStatus = nextChannelEvent(channel, 'status');

		channel.getSocket()!.emit('status', {
			isLocked: false,
			documentAri: 'mocked-documentARI',
			timestamp: 234562345623653,
		} satisfies NamespaceStatus & { documentAri: string });

		expect(await namespaceStatus).toEqual({
			isLocked: false,
			documentAri: 'mocked-documentARI',
			timestamp: 234562345623653,
		} satisfies NamespaceStatus & { documentAri: string });
	});

	describe('Product information headers', () => {
		it('should pass the product information to the socket.io client', () => {
			const events = new Map<string, (...args: any) => {}>();
			const createSocketMock = jest.fn().mockImplementation(() => ({
				connect: jest.fn(),
				close: jest.fn(),
				events,
				on: jest.fn().mockImplementation((eventName, callback) => events.set(eventName, callback)),
				onAnyOutgoing: jest.fn().mockImplementation(() => null),
				io: { on: jest.fn() },
			}));
			getChannel({
				...testChannelConfig,
				createSocket: createSocketMock,
				productInfo: {
					product: 'confluence',
				},
				isPresenceOnly: false,
			});

			expect(createSocketMock).toHaveBeenCalledTimes(1);
			expect(createSocketMock).toHaveBeenCalledWith(
				'https://localhost/ccollab/session/ari:cloud:confluence:a436116f-02ce-4520-8fbb-7301462a1674:page/1731046230',
				expect.any(Function),
				{ product: 'confluence' },
				false,
				expect.any(Object),
				'/ncs/cloud-id/activ-id/confluence',
				'ari:cloud:confluence:a436116f-02ce-4520-8fbb-7301462a1674:page/1731046230',
			);
		});

		it('should send the product headers along with the catchupv2 request', async () => {
			const spy = jest.spyOn(utils, 'requestService').mockResolvedValue({});
			const configuration = {
				...testChannelConfig,
				productInfo: {
					product: 'embeddedConfluence',
					subProduct: 'JSM',
				},
			};
			const channel = getChannel(configuration);
			await channel.fetchCatchupv2(1, 'some-random-prosemirror-client-Id', undefined);

			expect(spy).toHaveBeenCalledTimes(1);
			expect(spy).toHaveBeenCalledWith(expect.any(Object), {
				path: 'document/ari%3Acloud%3Aconfluence%3Aa436116f-02ce-4520-8fbb-7301462a1674%3Apage%2F1731046230/catchupv2',
				queryParams: {
					version: 1,
					clientId: 'some-random-prosemirror-client-Id',
				},
				requestInit: {
					headers: {
						'x-product': 'embeddedConfluence',
						'x-subproduct': 'JSM',
					},
				},
			});
		});
	});

	describe('REST base URL', () => {
		const calls: [string, (channel: Channel) => Promise<unknown>][] = [
			['catchupv2', (channel) => channel.fetchCatchupv2(1, 'client-id', undefined)],
			['reconcile', (channel) => channel.fetchReconcile('{}', 'reason')],
			['generate-diff-steps', (channel) => channel.fetchGeneratedDiffSteps('{}', 'reason')],
		];

		describe.each(calls)('%s', (_name, call) => {
			it('should use the PMR path when the gate is on and path is set', async () => {
				passGate('platform_editor_collab_rest_via_pmr');
				const spy = jest.spyOn(utils, 'requestService').mockResolvedValue({});
				await call(getChannel());
				expect(spy).toHaveBeenCalledWith(
					expect.objectContaining({
						url: 'https://localhost/ncs/cloud-id/activ-id/confluence/ccollab',
					}),
					expect.any(Object),
				);
			});

			it('should use the original url when the gate is off', async () => {
				failGate('platform_editor_collab_rest_via_pmr');
				const spy = jest.spyOn(utils, 'requestService').mockResolvedValue({});
				await call(getChannel());
				expect(spy).toHaveBeenCalledWith(
					expect.objectContaining({ url: 'https://localhost/ccollab' }),
					expect.any(Object),
				);
			});

			it('should use the original url when the gate is on and path is not set', async () => {
				passGate('platform_editor_collab_rest_via_pmr');
				const spy = jest.spyOn(utils, 'requestService').mockResolvedValue({});
				await call(getChannel({ ...testChannelConfig, path: undefined }));
				expect(spy).toHaveBeenCalledWith(
					expect.objectContaining({ url: 'https://localhost/ccollab' }),
					expect.any(Object),
				);
			});
		});
	});

	it('should emit documentNotFound error when the catch-up request returns 404', async () => {
		jest.spyOn(utils, 'requestService').mockRejectedValue({
			code: 404,
			reason: 'Page has been deleted for recovery',
		});
		const channel = getChannel();
		const reportedError = nextChannelEvent(channel, 'error');

		const data = await channel.fetchCatchupv2(1, 'some-random-prosemirror-client-Id', undefined);
		expect(data).toEqual({});

		expect(await reportedError).toEqual({
			data: { status: 404, code: 'DOCUMENT_NOT_FOUND' },
			message: 'The requested document is not found',
		});
	});

	it('Should emit metadata events', () => {
		const channel = getChannel();

		const emitSpy = (getSocket(channel).emit = jest.fn());
		channel.sendMetadata({ test: 'test' });
		expect(emitSpy).toHaveBeenCalledWith('metadata', { test: 'test' });
	});

	it('Should throw an error when trying to emit metadata without having the channel.socket initialised', () => {
		const analyticsHelper = new AnalyticsHelper(
			testChannelConfig.documentAri,
			testChannelConfig.productInfo?.subProduct,
			testChannelConfig.analyticsClient,
		);
		// getChannel() calls channel.connect(), which initialises channel.socket, therefore creating Channel directly.
		const channel = new Channel(testChannelConfig, analyticsHelper);
		expect(() => channel.sendMetadata({ test: 'test' })).toThrow(expect.any(NotInitializedError));
	});

	it('Should emit broadcast events', () => {
		expect.assertions(1 + GET_CHANNEL_ASSERTION_COUNT);
		const channel = getChannel();

		const emitSpy = jest.spyOn(getSocket(channel), 'emit');
		channel.on('connected', () => {
			channel.broadcast('participant:left', {
				sessionId: 'sessionId',
				clientId: 'clientId',
				userId: 'userId',
			});
			// Just check the last emit
			expect(emitSpy).toHaveBeenNthCalledWith(
				emitSpy.mock.calls.length,
				'broadcast',
				{
					clientId: 'clientId',
					sessionId: 'sessionId',
					type: 'participant:left',
					userId: 'userId',
				},
				undefined,
			);
		});
		channel.getSocket()!.emit('connect');
	});

	it('Should throw an error when trying to broadcast events without having the channel.socket initialised', () => {
		const analyticsHelper = new AnalyticsHelper(
			testChannelConfig.documentAri,
			testChannelConfig.productInfo?.subProduct,
			testChannelConfig.analyticsClient,
		);
		// getChannel() calls channel.connect(), which initialises channel.socket, therefore creating Channel directly.
		const channel = new Channel(testChannelConfig, analyticsHelper);
		expect(() =>
			channel.broadcast('participant:left', {
				sessionId: 'sessionId',
				clientId: 'clientId',
				userId: 'userId',
			}),
		).toThrow(expect.any(NotInitializedError));
	});

	describe('Network', () => {
		it('Should throw an error when not connected only if throwOnNotConnected is set for sendMetadata', () => {
			const channel = getChannel({
				...testChannelConfig,
				throwOnNotConnected: true,
			});

			channel['connected'] = false;
			expect(() => channel.sendMetadata({ test: 'test' })).toThrow(expect.any(NotConnectedError));
		});

		it('Should throw an error when not connected only if throwOnNotConnected is set for broadcast', () => {
			const channel = getChannel({
				...testChannelConfig,
				throwOnNotConnected: true,
			});

			channel['connected'] = false;
			expect(() => channel.broadcast('status', { waitTimeInMs: 2, isLocked: true })).toThrow(
				expect.any(NotConnectedError),
			);
		});

		it('should emit an error if reconnection issues are detected due to network issues', async () => {
			const sendErrorEventSpy = jest.spyOn(AnalyticsHelper.prototype, 'sendErrorEvent');
			const reconnectError = new Error('xhr poll error');
			const channel = getChannel();
			const reportedError = nextChannelEvent(channel, 'error');

			// Go offline
			window.dispatchEvent(new Event('offline'));
			try {
				// Ignored via go/ees005
				// eslint-disable-next-line no-var
				for (var i = 0; i < 8; i++) {
					const manager = getSocket(channel).io;
					if (!manager || !('emit' in manager) || typeof manager.emit !== 'function') {
						throw new Error('Expected the socket mock to expose its manager emitter');
					}
					// The test transport emits received events directly on its manager mock.
					Reflect.apply(manager.emit, manager, ['reconnect_error', reconnectError]);
				}
			} finally {
				window.dispatchEvent(new Event('online'));
			}

			expect(await reportedError).toEqual({
				data: {
					code: 'RECONNECTION_NETWORK_ISSUE',
				},
				message:
					'Reconnection failed 8 times when browser was offline, likely there was a network issue',
			});
			expect(sendErrorEventSpy).toHaveBeenCalledTimes(1);
			expect(sendErrorEventSpy).toHaveBeenCalledWith(
				reconnectError,
				'Likely network issue while reconnecting the channel',
			);
		});

		describe('Reconnection logic', () => {
			it('Should initialize the network helper on connect', () => {
				const analyticsHelper = new AnalyticsHelper(
					fakeDocumentAri,
					'live',
					fakeAnalyticsWebClient,
				);
				const channel = new Channel(testChannelConfig, analyticsHelper);

				expect(channel['network']).toBeNull();
				channel.connect();

				expect(channel['network']).toBeInstanceOf(Network);

				expect(channel['network']?.onlineCallback).toEqual(channel['onOnlineHandler']);
			});

			it('Should attempt to immediately reconnect when the browser online event is triggered', () => {
				const channel = getChannel();
				window.dispatchEvent(new Event('online'));
				expect(channel.getSocket()?.close).toHaveBeenCalled();
				expect(channel.getSocket()?.connect).toHaveBeenCalled();
			});

			it('Should destroy the network utility when the channel disconnects', () => {
				const channel = getChannel();

				const network = channel['network'];
				if (!network) {
					throw new Error('Expected the channel to have a network helper');
				}
				const destroyMock = jest.spyOn(network, 'destroy');
				window.dispatchEvent(new Event('online'));
				expect(channel.getSocket()?.close).toHaveBeenCalled();
				expect(channel.getSocket()?.connect).toHaveBeenCalled();
				channel.disconnect();
				expect(destroyMock).toHaveBeenCalled();

				expect(channel['network']).toBeNull();
			});
		});
	});

	describe('Auto-disconnect on visibilitychange for Presence', () => {
		let hidden: jest.SpiedGetter<boolean>;

		beforeEach(() => {
			jest.useFakeTimers();
			hidden = jest.spyOn(Document.prototype, 'hidden', 'get').mockReturnValue(true);
		});

		afterEach(() => {
			hidden.mockRestore();
			jest.clearAllTimers();
			jest.useRealTimers();
		});

		it('Should close websocket connection after 60 second delay when tab backgrounded', async () => {
			const channel = getChannel(testPresenceChannelConfig);
			jest.spyOn(channel, 'autoDisconnect');

			channel.getSocket()!.emit('connect');
			expect(channel.getConnected()).toBe(true);

			window.document.dispatchEvent(new Event('visibilitychange'));

			expect(channel.autoDisconnect).toHaveBeenCalled();
			await jest.advanceTimersByTimeAsync(60 * 1000);

			expect(channel.getSocket()?.connect).toHaveBeenCalledTimes(0);
			expect(channel.getSocket()?.close).toHaveBeenCalledTimes(1);
		});

		it('Should reconnect after visibilitychange', async () => {
			const channel = getChannel(testPresenceChannelConfig);
			jest.spyOn(channel, 'autoDisconnect');

			channel.getSocket()!.emit('connect');
			window.document.dispatchEvent(new Event('visibilitychange'));

			await jest.advanceTimersByTimeAsync(60 * 1000);
			expect(channel.getSocket()?.close).toHaveBeenCalledTimes(1);

			hidden.mockReturnValue(false);
			window.document.dispatchEvent(new Event('visibilitychange'));

			expect(channel.getSocket()?.connect).toHaveBeenCalledTimes(1);
		});
	});
});
