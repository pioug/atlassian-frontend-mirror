import { bind } from 'bind-event-listener';
import type { Socket } from 'socket.io-client';

import { MAX_ROVO_RANGES } from '@atlaskit/editor-common/collab';
import type {
	Metadata,
	RemoteRovoProgress,
	RovoProgressMessage,
	UserPermitType,
} from '@atlaskit/editor-common/collab';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import type { UFOExperience } from '@atlaskit/ufo/experience';
import { utils } from '@atlaskit/util-service-support/constants';

import type AnalyticsHelper from './analytics/analytics-helper';
import { MEASURE_NAME, startMeasure, stopMeasure } from './analytics/performance';
import { createDocInitExp } from './analytics/ufo';
import Network from './connectivity/network';
import ReconnectHelper from './connectivity/reconnect-helper';
import { socketIOReasons } from './disconnected-reason-mapper';
import { Emitter } from './emitter';
import { NotConnectedError, NotInitializedError } from './errors/custom-errors';
import type {
	CatchUpFailedError,
	ConnectionError,
	DocumentNotFoundError,
	ReconnectionError,
	ReconnectionNetworkError,
	TokenPermissionError,
	TokenAcquisitionError,
	InternalError,
} from './errors/internal-errors';
import { INTERNAL_ERROR_CODE } from './errors/internal-errors';
import type { RateLimitError } from './errors/ncs-errors';
import { NCS_ERROR_CODE } from './errors/ncs-errors';
import { EVENT_ACTION, EVENT_STATUS } from './helpers/const';
import type { CatchupEventReason, MissingProviderAdmission } from './helpers/const';
import { createLogger, getProduct, getRestBaseUrl, getSubProduct } from './helpers/utils';
import type {
	Config,
	ChannelEvent,
	StepsPayload,
	InitAndAuthData,
	InitPayload,
	Catchupv2Response,
	PresencePayload,
	NamespaceStatus,
	AuthCallback,
	BroadcastIncomingPayload,
	ReconcileResponse,
	GenerateDiffStepsResponseBody,
} from './types';

const INITIAL_TOKEN_RETRY_DELAY_MS = 1000;
const MAX_TOKEN_RETRY_DELAY_MS = 30000;
const MAX_SERVER_DISCONNECT_RECONNECT_JITTER_MS = 2000;

const logger = createLogger('Channel', 'green');

const REQUEST_ID_PATTERN =
	/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

// Use the same allowlist in both directions. Never forward prompt, section, or selected text.
function isDisplayValue(value: unknown): value is string {
	return typeof value === 'string' && !!value.trim() && value.length <= 512;
}

function rovoProgressData(message: RovoProgressMessage): RovoProgressMessage | undefined {
	if (
		typeof message?.requestId !== 'string' ||
		!REQUEST_ID_PATTERN.test(message.requestId) ||
		!Number.isSafeInteger(message.version) ||
		message.version < 0 ||
		!Array.isArray(message.ranges) ||
		message.ranges.length > MAX_ROVO_RANGES
	) {
		return;
	}

	const ranges: RovoProgressMessage['ranges'] = [];
	let previousEnd = 0;
	for (const range of message.ranges) {
		if (
			!range ||
			!Number.isSafeInteger(range.from) ||
			!Number.isSafeInteger(range.to) ||
			range.from < previousEnd ||
			range.to < range.from
		) {
			return;
		}
		ranges.push({ from: range.from, to: range.to });
		previousEnd = range.to;
	}
	const target = { requestId: message.requestId, version: message.version, ranges };
	if (message.agent === undefined) return target;
	const identity = message.agent;
	if (!identity || !isDisplayValue(identity.agentId) || !isDisplayValue(identity.agentName)) return;
	const { agentId, agentName, agentNamedId, agentIdentityAccountId } = identity;
	if (
		(agentNamedId !== undefined && !isDisplayValue(agentNamedId)) ||
		(agentIdentityAccountId !== undefined && !isDisplayValue(agentIdentityAccountId))
	)
		return;
	return {
		...target,
		agent: {
			agentId,
			agentName,
			...(agentNamedId && { agentNamedId }),
			...(agentIdentityAccountId && { agentIdentityAccountId }),
		},
	};
}

/**
 * NCS stamps each broadcast with the session ID of the socket that sent it. A payload may only
 * name that session, or an AI provider session that the sender derives from it
 * (`<providerId>::<sessionId>`), so one participant cannot speak for another session.
 */
const getSenderSessionId = <T extends string | undefined>(
	envelopeSessionId: T,
	payloadSessionId: unknown,
): T | string => {
	if (typeof payloadSessionId !== 'string') {
		return envelopeSessionId;
	}
	if (!envelopeSessionId || payloadSessionId.endsWith(`::${envelopeSessionId}`)) {
		return payloadSessionId;
	}
	return envelopeSessionId;
};

export class Channel extends Emitter<ChannelEvent> {
	private readonly RATE_LIMIT_TYPE_NONE = 0;
	private readonly RATE_LIMIT_TYPE_SOFT = 1;
	private readonly RATE_LIMIT_TYPE_HARD = 2;

	private connected: boolean = false;
	private readonly measureAdmissions = isExperimentEnabled(
		'platform_editor_collab_socket_admission_metadata',
	);
	private previouslyConnected = false;
	private reportedChannelAdmission = false;
	private reportedTokenlessAdmission = false;
	private readonly config: Config;
	private socket: Socket | null = null;
	private reconnectHelper?: ReconnectHelper | null = null;
	private initialized: boolean = false;
	private readonly analyticsHelper?: AnalyticsHelper;
	private initExperience?: UFOExperience;
	private token?: string;
	private tokenAuthGeneration = 0;
	private tokenRetryTimer?: ReturnType<typeof setTimeout>;
	private tokenRetryDelayMs = INITIAL_TOKEN_RETRY_DELAY_MS;
	private network: Network | null = null;
	private disconnectTimer?: ReturnType<typeof setTimeout>;
	private serverDisconnectReconnectTimer?: ReturnType<typeof setTimeout>;

	private readonly rateLimitWindowDurationMs: number = 60000;
	private rateLimitWindowStartMs: number = 0;
	private stepCounter: number = 0;
	private stepSizeCounter: number = 0;
	private maxStepSize: number = 0;

	constructor(config: Config, analyticsHelper: AnalyticsHelper) {
		super();
		this.config = config;
		this.analyticsHelper = analyticsHelper;
		this.initExperience = createDocInitExp(this.analyticsHelper);
	}

	// read-only getters used for tests
	getInitialized = (): boolean => this.initialized;
	getConnected = (): boolean => this.connected;
	getSocket: () => Socket | null = () => this.socket;
	getToken = (): string | undefined => this.token;

	// Used to retrieve the x-token for API requests
	getChannelToken = async (): Promise<string | undefined> => {
		if (this.token) {
			return this.token;
		}
		if (!this.config.permissionTokenRefresh) {
			return undefined;
		}
		const token = (await this.config.permissionTokenRefresh()) ?? undefined;
		return token;
	};

	/**
	 * Connect to collab service using websockets
	 */
	connect(shouldInitialize: boolean = false): void {
		startMeasure(MEASURE_NAME.SOCKET_CONNECT, this.analyticsHelper);
		// If provider already has access to the initial draft, explicitly set channel as initialized
		// to bypass BE doc retrieval
		if (shouldInitialize) {
			this.initialized = true;
		}
		if (!this.initialized) {
			startMeasure(MEASURE_NAME.DOCUMENT_INIT, this.analyticsHelper);
			this.initExperience?.start();
		}
		const { documentAri, url, path, createSocket, permissionTokenRefresh } = this.config;

		let auth: AuthCallback;
		if (permissionTokenRefresh || this.config.requirePermissionToken) {
			auth = async (cb: (data: InitAndAuthData) => void) => {
				const generation = this.config.requirePermissionToken ? this.cancelTokenAuth() : undefined;
				// Rebuild authData to ensure values are current
				const authData: InitAndAuthData = {
					// The initialized status. If false, BE will send document, otherwise not.
					initialized: this.initialized,
					// ESS-1009 Allow to opt-in into 404 response
					need404: this.config.need404,
				};
				try {
					const token = await permissionTokenRefresh?.();
					if (generation !== undefined && generation !== this.tokenAuthGeneration) return;
					if (this.config.requirePermissionToken && !token?.trim()) {
						this.reportTokenAcquisitionError(
							permissionTokenRefresh ? 'emptyToken' : 'missingCallback',
						);
						return;
					}
					authData.token = token || undefined;
					cb(authData);
				} catch (error) {
					if (this.config.requirePermissionToken) {
						if (generation !== this.tokenAuthGeneration) return;
						if ((error as TokenPermissionError | null)?.data?.meta?.reason !== 'RESOURCE_DELETED') {
							this.reportTokenAcquisitionError('refreshFailed');
							return;
						}
					}
					// Pass the error back to the consumers so they can deal with exceptional cases themselves (eg. no permissions because the page was deleted)
					const authenticationError: TokenPermissionError = {
						message: 'Insufficient editing permissions',
						data: {
							status: 403,
							code: INTERNAL_ERROR_CODE.TOKEN_PERMISSION_ERROR,
							meta: {
								originalError: error,
								reason: (error as TokenPermissionError | null)?.data?.meta?.reason, // Should always be 'RESOURCE_DELETED' Temporary, until Confluence Cloud removes their hack
								// https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/browse/next/packages/native-collab/src/fetchCollabPermissionToken.ts#37
							},
						},
					};
					this.emit('error', authenticationError);
				}
			};
		} else {
			// Ignored via go/ees005
			// eslint-disable-next-line require-await
			auth = async (cb: (data: InitAndAuthData) => void) => {
				// Rebuild authData to ensure values are current
				const authData: InitAndAuthData = {
					// The initialized status. If false, BE will send document, otherwise not.
					initialized: this.initialized,
					// ESS-1009 Allow to opt-in into 404 response
					need404: this.config.need404,
				};
				cb(authData);
			};
		}

		// A cache lookup can occur between sending auth and receiving its admission receipt.
		let missingProviderAdmission: MissingProviderAdmission | undefined;
		const socketAuth: AuthCallback = this.measureAdmissions
			? (callback) =>
					auth((data) => {
						data.connectionAttempt = this.previouslyConnected ? 'reconnect' : 'first';
						if (!data.token) {
							data.tokenOutcome = permissionTokenRefresh ? 'token_empty' : 'provider_missing';
						}
						if (data.tokenOutcome === 'provider_missing' && this.config.nativeProviderDiagnostics) {
							missingProviderAdmission = {
								...this.config.nativeProviderDiagnostics,
								connectionAttempt: data.connectionAttempt,
							};
						}
						callback(data);
					})
			: auth;

		this.socket = createSocket(
			`${url}/session/${documentAri}`,
			socketAuth,
			this.config.productInfo,
			this.config.isPresenceOnly,
			this.analyticsHelper,
			path,
			documentAri,
		);

		// Due to https://github.com/socketio/socket.io-client/issues/1473,
		// reconnect no longer fired on the socket.
		// We should use `connect` for better cross platform compatibility(Mobile/Web).
		this.socket.on('connect', this.onConnect);
		if (this.measureAdmissions) {
			this.socket.on('admission:token', (receipt) => {
				if (this.onMeasuredAdmission(receipt, missingProviderAdmission)) {
					missingProviderAdmission = undefined;
				}
			});
		}
		this.socket.on('data', this.onReceiveData);
		this.socket.on('permission', (permit: UserPermitType) => {
			this.emit('permission', permit);
		});
		this.socket.on('steps:added', (data: StepsPayload) => {
			this.emit('steps:added', data);
		});
		this.socket.on(
			'editor:celebration',
			(packet?: { data?: { effect?: unknown; sessionId?: string }; sessionId?: string }) => {
				// NCS stamps the envelope with the socket that delivered the packet. A packet
				// buffered across a reconnect belongs to the old sender session.
				const effect = packet?.data?.effect;
				if (
					packet?.sessionId &&
					packet.data?.sessionId === packet.sessionId &&
					effect === 'holiday-car'
				) {
					this.emit('editor:celebration', { effect });
				}
			},
		);
		if (fg('platform_editor_agent_telepointer_sync')) {
			this.socket.on(
				'editor:rovo-progress',
				(packet?: { data?: RemoteRovoProgress; sessionId?: string }) => {
					const sessionId = packet?.sessionId;
					// NCS stamps the envelope. Ignore self-echoes and packets from a previous connection.
					if (
						!this.socket?.connected ||
						typeof sessionId !== 'string' ||
						!sessionId ||
						sessionId === this.socket.id ||
						packet?.data?.sessionId !== sessionId
					) {
						return;
					}
					const message = rovoProgressData(packet.data);
					if (message) {
						this.emit('editor:rovo-progress', { ...message, sessionId });
					}
				},
			);
		}
		this.socket.on('recovery:required', (data: ChannelEvent['recovery:required']) => {
			this.emit('recovery:required', data);
		});
		this.socket.on(
			'participant:telepointer',
			({ sessionId, timestamp, data }: BroadcastIncomingPayload) => {
				// data is TelepointerPayload without timestamp
				if (!fg('collab_security_hardening')) {
					this.emit('participant:telepointer', { timestamp, ...data });
					return;
				}
				this.emit('participant:telepointer', {
					...data,
					sessionId: getSenderSessionId(sessionId, data?.sessionId),
					timestamp,
				});
			},
		);
		this.socket.on('presence:joined', (data: PresencePayload) => {
			this.emit('presence:joined', data);
		});
		this.socket.on('presence', (data: PresencePayload) => {
			this.emit('presence', data);
		});
		this.socket.on('participant:left', (data: PresencePayload) => {
			this.emit('participant:left', data);
		});
		this.socket.on(
			'participant:updated',
			({
				sessionId,
				timestamp,
				data,
				clientId,
			}: PresencePayload & { data: { userId: string } }) => {
				if (!fg('collab_security_hardening')) {
					this.emit('participant:updated', { sessionId, timestamp, clientId, ...data });
					return;
				}
				// NCS does not stamp clientId, so the payload value still takes precedence.
				this.emit('participant:updated', {
					clientId,
					...data,
					sessionId: getSenderSessionId(sessionId, data?.sessionId),
					timestamp,
				});
			},
		);
		this.socket.on('metadata:changed', (payload: Metadata) => {
			this.emit('metadata:changed', payload);
		});

		// ESS-2916 namespace status event - lock/unlock
		this.socket.on('status', (data: NamespaceStatus) => {
			this.emit('status', data);
		});
		// Ignored via go/ees005
		// eslint-disable-next-line require-await
		this.socket.on('disconnect', async (reason: string) => {
			this.cancelTokenAuth();
			this.connected = false;
			logger(`disconnect reason: ${reason}`);
			this.emit('disconnect', { reason });
			if (reason === socketIOReasons.IO_SERVER_DISCONNECT && this.socket) {
				// The disconnection was initiated by the server, we need to reconnect manually.
				if (fg('collab_security_hardening')) {
					// Spread the reconnects, so a server that drops every client is not hit by all of them at once.
					const socket = this.socket;
					this.clearServerDisconnectReconnect();
					this.serverDisconnectReconnectTimer = setTimeout(
						() => {
							this.serverDisconnectReconnectTimer = undefined;
							if (this.socket === socket) {
								this.reconnectAfterServerDisconnect(socket);
							}
						},
						Math.floor(Math.random() * MAX_SERVER_DISCONNECT_RECONNECT_JITTER_MS),
					);
				} else {
					this.reconnectAfterServerDisconnect(this.socket);
				}
			}
		});

		// Socket error, including errors from `packetMiddleware`, `controllers` and `onconnect` and more. Parameter is a plain JSON object.
		this.socket.on('error', (socketError: InternalError) => {
			this.emit('error', socketError);
		});

		// `connect_error`'s parameter type is `Error`.
		// Ensure the error emit to the provider has the same structure, so we can handle them unified.
		this.socket.on('connect_error', this.onConnectError);
		this.socket.on('permission:invalidateToken', this.handlePermissionInvalidateToken);
		this.socket.onAnyOutgoing((_, ...args) => this.onAnyOutgoingHandler(Date.now(), args));

		// To trigger reconnection when browser comes back online
		if (!this.network) {
			this.network = new Network({
				onlineCallback: this.onOnlineHandler,
			});
		}

		// Helper class to track reconnection issues, to emit an error if too many failed reconnection attempts happen
		this.reconnectHelper = new ReconnectHelper();
		// Fired upon a reconnection attempt error (from Socket.IO Manager)
		this.socket.io.on('reconnect_error', this.onReconnectError);

		// Automatic disconnect on tab background with delay, to keep presence UX accurate
		// and reduce wasted connections. Reconnects upon tab becoming active again
		this.addVisiblityListener();
	}

	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	onAnyOutgoingHandler(currentTimeMs: number, args: any[]): void {
		const rateLimitType = this.config.rateLimitType || this.RATE_LIMIT_TYPE_NONE;
		if (rateLimitType === this.RATE_LIMIT_TYPE_NONE) {
			return;
		}

		const stepLimit = this.config.rateLimitStepCount || 0;
		const stepSizeLimit = this.config.rateLimitTotalStepSize || 0;
		const maxStepSizeLimit = this.config.rateLimitMaxStepSize || 0;

		for (const arg of args) {
			if (arg.type === 'steps:commit') {
				if (currentTimeMs - this.rateLimitWindowStartMs > this.rateLimitWindowDurationMs) {
					// Start a new window
					this.rateLimitWindowStartMs = currentTimeMs;
					this.stepCounter = 0;
					this.stepSizeCounter = 0;
					this.maxStepSize = 0;
				}

				this.stepCounter += arg.steps.length;
				for (const step of arg.steps) {
					const stepSize = JSON.stringify(step).length;
					this.stepSizeCounter += stepSize;
					if (stepSize > this.maxStepSize) {
						this.maxStepSize = stepSize;
					}
				}

				if (this.isLimitExceeded(stepLimit, stepSizeLimit, maxStepSizeLimit)) {
					const rateLimitError: RateLimitError = {
						message: 'Rate limited',
						data: {
							code: NCS_ERROR_CODE.RATE_LIMIT_ERROR,
							status: 500,
							meta: {
								rateLimitType,
								maxStepSize: this.maxStepSize,
								stepSizeCounter: this.stepSizeCounter,
								stepCounter: this.stepCounter,
							},
						},
					};

					if (rateLimitType === this.RATE_LIMIT_TYPE_HARD) {
						this.emit('error', rateLimitError);
						throw new Error();
					} else if (rateLimitType === this.RATE_LIMIT_TYPE_SOFT) {
						this.analyticsHelper?.sendErrorEvent(rateLimitError, 'Rate limited');
					}
				}
			}
		}
	}

	private async commonHeaders() {
		return {
			...(this.config.permissionTokenRefresh
				? {
						'x-token': await this.getChannelToken(),
					}
				: {}),
			'x-product': getProduct(this.config.productInfo),
			'x-subproduct': getSubProduct(this.config.productInfo),
		};
	}

	private isLimitExceeded(stepLimit: number, stepSizeLimit: number, maxStepSizeLimit: number) {
		return (
			(stepLimit > 0 && this.stepCounter > stepLimit) ||
			(stepSizeLimit > 0 && this.stepSizeCounter > stepSizeLimit) ||
			(maxStepSizeLimit > 0 && this.maxStepSize > maxStepSizeLimit)
		);
	}

	private handlePermissionInvalidateToken = (data: { reason: string }) => {
		logger('Received permission invalidate event ', data);
		this.analyticsHelper?.sendActionEvent(EVENT_ACTION.INVALIDATE_TOKEN, EVENT_STATUS.SUCCESS, {
			reason: data.reason,
			// Potentially incorrect when value of token changes between connecting and connect.
			// See: https://bitbucket.org/atlassian/%7Bc8e2f021-38d2-46d0-9b7a-b3f7b428f724%7D/pull-requests/29905#comment-375308874
			usedCachedToken: !!this.token,
		});
	};

	private onConnectError = (error: unknown) => {
		const measure = stopMeasure(MEASURE_NAME.SOCKET_CONNECT, this.analyticsHelper);

		this.analyticsHelper?.sendActionEvent(EVENT_ACTION.CONNECTION, EVENT_STATUS.FAILURE, {
			latency: measure?.duration,
			// Potentially incorrect when value of token changes between connecting and connect.
			// See: https://bitbucket.org/atlassian/%7Bc8e2f021-38d2-46d0-9b7a-b3f7b428f724%7D/pull-requests/29905#comment-375308874
			usedCachedToken: !!this.token,
		});
		this.analyticsHelper?.sendErrorEvent(error, 'Error while establishing connection');
		// If error received with `data`, it means the connection is rejected
		// by the server on purpose for example no permission, so no need to
		// keep the underneath connection, need to close. But some error like
		// `xhr polling error` needs to retry.
		const errorData = (error as InternalError).data;
		if (errorData) {
			// A pending jittered reconnect must not reopen a connection the server rejected.
			this.clearServerDisconnectReconnect();
			this.socket?.close();
		}
		const connectionError: ConnectionError = {
			message: (error as Error).message ?? 'Connection error without message',
			data: {
				// @ts-expect-error I bet we'll see some connection errors, for the Socket IO errors
				code: errorData?.code ?? INTERNAL_ERROR_CODE.CONNECTION_ERROR,
				...errorData,
			},
		};
		this.emit('error', connectionError);
	};

	private onReconnectError = (error: Error) => {
		this.reconnectHelper?.countReconnectError();
		if (this.reconnectHelper?.isLikelyNetworkIssue()) {
			this.analyticsHelper?.sendErrorEvent(
				error,
				'Likely network issue while reconnecting the channel',
			);
			const reconnectionError: ReconnectionNetworkError = {
				message:
					'Reconnection failed 8 times when browser was offline, likely there was a network issue',
				data: {
					code: INTERNAL_ERROR_CODE.RECONNECTION_NETWORK_ISSUE,
				},
			};
			this.emit('error', reconnectionError);
		}
	};

	private onMeasuredAdmission = (
		receipt?: { token?: unknown; mode?: unknown } | null,
		missingProviderAdmission?: MissingProviderAdmission,
	): boolean => {
		const { token, mode } = receipt ?? {};
		if ((token !== 'present' && token !== 'missing') || (mode !== 'edit' && mode !== 'presence')) {
			return false;
		}
		if (missingProviderAdmission && token === 'missing' && mode === 'edit') {
			this.analyticsHelper?.sendMissingProviderAdmission(missingProviderAdmission);
		}
		if (!this.reportedChannelAdmission) {
			this.reportedChannelAdmission = true;
			this.analyticsHelper?.sendActionEvent(EVENT_ACTION.CHANNEL_ADMISSION, EVENT_STATUS.SUCCESS, {
				milestone: 'admitted',
				mode,
			});
		}
		if (token === 'missing' && !this.reportedTokenlessAdmission) {
			this.reportedTokenlessAdmission = true;
			this.analyticsHelper?.sendActionEvent(EVENT_ACTION.CHANNEL_ADMISSION, EVENT_STATUS.SUCCESS, {
				milestone: 'first_tokenless',
				mode,
			});
		}
		return true;
	};

	private cancelTokenAuth() {
		clearTimeout(this.tokenRetryTimer);
		return ++this.tokenAuthGeneration;
	}

	private reconnectAfterServerDisconnect(socket: Socket) {
		try {
			socket.connect();
		} catch (error) {
			this.analyticsHelper?.sendErrorEvent(error, 'Error while reconnecting the channel');
			const reconnectionError: ReconnectionError = {
				message: 'Caught error during reconnection',
				data: {
					status: 500,
					code: INTERNAL_ERROR_CODE.RECONNECTION_ERROR,
				},
			};
			this.emit('error', reconnectionError);
		}
	}

	private clearServerDisconnectReconnect() {
		clearTimeout(this.serverDisconnectReconnectTimer);
		this.serverDisconnectReconnectTimer = undefined;
	}

	private reportTokenAcquisitionError(reason: TokenAcquisitionError['data']['meta']['reason']) {
		const socket = this.socket;
		// Socket.IO waits for the auth callback indefinitely. Reopening the namespace
		// on its active transport requests fresh auth without sending a tokenless CONNECT.
		if (socket?.active && reason !== 'missingCallback') {
			this.tokenRetryTimer = setTimeout(() => {
				if (socket.active && !socket.connected) {
					socket.connect();
				}
			}, this.tokenRetryDelayMs);
			this.tokenRetryDelayMs = Math.min(2 * this.tokenRetryDelayMs, MAX_TOKEN_RETRY_DELAY_MS);
		}
		this.emit('error', {
			message: 'Could not obtain a collaboration permission token',
			data: { code: INTERNAL_ERROR_CODE.TOKEN_ACQUISITION_ERROR, meta: { reason } },
		});
	}

	private onConnect = () => {
		// A CONNECT packet can still arrive after `disconnect()` has closed the socket
		// and set it to null (e.g. the user leaves the editor while connecting).
		// `connect()` always creates a new socket, so a reconnect still passes this check.
		if (!this.socket && fg('collab_provider_channel_on_connect_null_socket_fix')) {
			logger('Ignoring connect event, socket has been disconnected.');
			return;
		}
		if (this.measureAdmissions) {
			this.previouslyConnected = true;
		}
		this.connected = true;
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		logger('Connected.', this.socket!.id);
		const measure = stopMeasure(MEASURE_NAME.SOCKET_CONNECT, this.analyticsHelper);

		this.analyticsHelper?.sendActionEvent(EVENT_ACTION.CONNECTION, EVENT_STATUS.SUCCESS, {
			latency: measure?.duration,
			// Potentially incorrect when value of token changes between connecting and connect.
			// See: https://bitbucket.org/atlassian/%7Bc8e2f021-38d2-46d0-9b7a-b3f7b428f724%7D/pull-requests/29905#comment-375308874
			usedCachedToken: !!this.token,
		});
		if (this.config.requirePermissionToken) {
			this.tokenRetryDelayMs = INITIAL_TOKEN_RETRY_DELAY_MS;
		}
		this.emit('connected', {
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			sid: this.socket!.id!,
			initialized: this.initialized,
		});
	};

	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	private onReceiveData = (data: any) => {
		logger('Received data', data);

		// Same teardown race as `onConnect`: a queued 'data' packet can arrive after
		// `disconnect()` has set the socket to null. Drop it rather than crash.
		if (!this.socket && fg('collab_provider_channel_on_connect_null_socket_fix')) {
			logger('Ignoring data event, socket has been disconnected.');
			return;
		}

		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		logger('Session ID is', this.socket!.id);

		if (data.type === 'initial') {
			if (!this.initialized) {
				const { doc, version, userId, metadata }: InitPayload = data;

				const measure = stopMeasure(MEASURE_NAME.DOCUMENT_INIT, this.analyticsHelper);
				this.initExperience?.success();
				this.analyticsHelper?.sendActionEvent(
					EVENT_ACTION.DOCUMENT_INIT, // TODO: ED-26957 - detect when document init fails and fire corresponding event for it
					EVENT_STATUS.SUCCESS,
					{
						latency: measure?.duration,
						resetReason: data.resetReason,
						hasTitle: !!data.metadata?.title,
					},
				);

				this.initialized = true;
				this.emit('init', {
					doc,
					version,
					userId,
					metadata,
				});
			} else {
				// Page has just been restored, need to fix all the participants as well.
				const { doc, version, userId, metadata, targetClientId }: InitPayload = data;
				this.emit('restore', {
					doc,
					version,
					userId,
					metadata,
					targetClientId,
				});
			}
		} else {
			this.emit('steps:added', data);
		}
	};

	private getRestConfig = (): Config => ({
		...this.config,
		url: getRestBaseUrl(this.config),
	});

	fetchCatchupv2 = async (
		fromVersion: number,
		clientId: number | string | undefined,
		catchUpOutofSync: boolean | undefined,
		reason?: CatchupEventReason,
		sessionId?: string,
	): Promise<Catchupv2Response> => {
		try {
			const { steps, metadata } = await utils.requestService<Catchupv2Response>(
				this.getRestConfig(),
				{
					path: `document/${encodeURIComponent(this.config.documentAri)}/catchupv2`,
					queryParams: {
						version: fromVersion,
						clientId: clientId,
						catchUpOutofSync,
						reason,
						sessionId,
					},
					requestInit: {
						headers: await this.commonHeaders(),
					},
				},
			);
			return {
				steps,
				metadata,
			};
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} catch (error: any) {
			if (error.code === 404) {
				const errorNotFound: DocumentNotFoundError = {
					message: 'The requested document is not found',
					data: {
						status: error.code,
						code: INTERNAL_ERROR_CODE.DOCUMENT_NOT_FOUND,
					},
				};
				this.emit('error', errorNotFound);
				return {};
			}

			logger("Can't fetch the catchupv2", error.message);
			const errorCatchupv2: CatchUpFailedError = {
				message: 'Cannot fetch catchupv2 from collab service',
				data: {
					status: error.status,
					code: INTERNAL_ERROR_CODE.CATCHUP_FAILED,
				},
			};
			this.emit('error', errorCatchupv2);
			throw error;
		}
	};

	fetchReconcile = async (currentStateDoc: string, reason: string): Promise<ReconcileResponse> => {
		try {
			const reqBody = JSON.stringify({
				doc: currentStateDoc,
				productId: 'ccollab',
				reason,
			});
			const reconcileResponse = await utils.requestService<ReconcileResponse>(
				this.getRestConfig(),
				{
					path: `document/${encodeURIComponent(this.config.documentAri)}/reconcile`,
					requestInit: {
						headers: {
							...(await this.commonHeaders()),
							'Content-Type': 'application/json',
						},
						method: 'POST',
						body: reqBody,
					},
				},
			);
			return reconcileResponse;
		} catch (error) {
			this.analyticsHelper?.sendErrorEvent(error, 'Error while fetching reconciled document');
			throw error;
		}
	};

	/**
	 * Fetch generated diff steps from the back-end service
	 * @param currentStateDoc - The current state document
	 * @param reason - The reason for generating diff steps
	 * @returns {Promise<GenerateDiffStepsResponseBody>} - The generated diff steps response body
	 */
	fetchGeneratedDiffSteps = async (
		currentStateDoc: string,
		reason: string,
	): Promise<GenerateDiffStepsResponseBody> => {
		try {
			const reqBody = JSON.stringify({
				doc: currentStateDoc,
				productId: 'ccollab',
				reason,
			});
			const reconcileResponse = await utils.requestService<GenerateDiffStepsResponseBody>(
				this.getRestConfig(),
				{
					path: `document/${encodeURIComponent(this.config.documentAri)}/generate-diff-steps`,
					requestInit: {
						headers: {
							...(await this.commonHeaders()),
							'Content-Type': 'application/json',
						},
						method: 'POST',
						body: reqBody,
					},
				},
			);
			return reconcileResponse;
		} catch (error) {
			this.analyticsHelper?.sendErrorEvent(
				error,
				'Error while fetching generated steps from the BE server',
			);
			throw error;
		}
	};

	sendEditorCelebration(effect: ChannelEvent['editor:celebration']['effect']): void {
		this.sendEditorSignal({ type: 'editor:celebration', effect });
	}

	sendRovoProgress(message: RovoProgressMessage): void {
		if (!fg('platform_editor_agent_telepointer_sync')) return;
		const data = rovoProgressData(message);
		if (data) {
			this.sendEditorSignal({ type: 'editor:rovo-progress', ...data });
		}
	}

	private sendEditorSignal(
		event:
			| ({ type: 'editor:celebration' } & ChannelEvent['editor:celebration'])
			| ({ type: 'editor:rovo-progress' } & RovoProgressMessage),
	): void {
		if (!this.socket?.connected || !this.socket.id) {
			return;
		}
		// NCS broadcasts to peers only when an acknowledgement is requested.
		this.socket
			.timeout(2500)
			.emit('broadcast', { ...event, sessionId: this.socket.id }, () => undefined);
	}

	/**
	 * Send message to the back-end service over the channel. Timestamp will be added server side.
	 * @throws {NotInitializedError} Channel not initialized
	 * @throws {NotConnectedError} Channel not connected
	 */
	broadcast = <K extends keyof ChannelEvent>(
		type: K,
		data: Omit<ChannelEvent[K], 'timestamp'>,
		callback?: Function,
	): void => {
		if (!this.socket) {
			throw new NotInitializedError('Cannot broadcast, not initialized yet');
		}
		if (!this.connected) {
			if (this.config.throwOnNotConnected) {
				throw new NotConnectedError('Cannot broadcast, currently offline.');
			}
			return;
		}

		this.socket.emit('broadcast', { type, ...data }, callback);
	};

	/**
	 * Send metadata to the back-end service over the channel
	 * @throws {NotInitializedError} Channel not initialized
	 * @throws {NotConnectedError} Channel not connected
	 */
	sendMetadata = (metadata: Metadata): void => {
		if (!this.socket) {
			throw new NotInitializedError('Cannot send metadata, not initialized yet');
		}
		if (!this.connected) {
			if (this.config.throwOnNotConnected) {
				throw new NotConnectedError('Cannot send metadata, currently offline.');
			}
		}
		this.socket.emit('metadata', metadata);
	};

	sendPresenceJoined = (): void => {
		if (!this.connected || !this.socket) {
			return;
		}
		this.socket.emit('presence:joined');
	};

	onOnlineHandler = (): void => {
		// Force an immediate reconnect, the socket must first be closed to reset reconnection delay logic
		if (!this.connected) {
			this.socket?.close();
			this.socket?.connect();
		}
	};

	/**
	 * Unbinds event listeners and timers used when handling connection auto-close when tab is hidden
	 */
	private cleanupAutoDisconnect = () => {
		this.unbindVisibilityListener();
		if (this.disconnectTimer) {
			clearTimeout(this.disconnectTimer);
			this.disconnectTimer = undefined;
		}
	};

	/**
	 * Cleanup the visiblitychange listener upon Collab Provider destroy
	 * Value set when the listener is binded in addVisiblityListener
	 */
	private unbindVisibilityListener = () => {};

	/**
	 * Adds an event listener for visibilitychange events to automatically close the socket
	 * connection  if tab is in background for longer than disconnectDelay
	 */
	private addVisiblityListener() {
		const disconnectDelay: number = 60;

		if (this.config.isPresenceOnly) {
			this.unbindVisibilityListener = bind(document, {
				type: 'visibilitychange',
				listener: () => {
					this.disconnectTimer = this.autoDisconnect(this.disconnectTimer, disconnectDelay);
				},
			});
		}
	}

	autoDisconnect = (
		disconnectTimer: ReturnType<typeof setTimeout> | undefined,
		disconnectDelay: number,
	): NodeJS.Timeout | undefined => {
		if (document.hidden) {
			logger('visibilitychange: hidden');
			return setTimeout(
				() => {
					logger('visibilitychange: closing connection');
					this.cancelTokenAuth();
					// A pending jittered reconnect must not reopen the connection of a hidden tab.
					this.clearServerDisconnectReconnect();
					this.socket?.close();
				},
				disconnectDelay || disconnectDelay === 0 ? disconnectDelay * 1000 : 60 * 1000,
			);
		} else {
			logger('visibilitychange: visible');
			if (disconnectTimer) {
				clearTimeout(disconnectTimer);
			}
			logger('visibilitychange: re-connecting');
			this.socket?.connect();
			return;
		}
	};

	disconnect(): void {
		this.cancelTokenAuth();
		this.clearServerDisconnectReconnect();
		this.unsubscribeAll();
		this.cleanupAutoDisconnect();
		this.network?.destroy();
		this.network = null;

		if (this.socket) {
			this.socket.close();
			this.socket = null;
			this.reconnectHelper?.destroy();
		}
	}
}
