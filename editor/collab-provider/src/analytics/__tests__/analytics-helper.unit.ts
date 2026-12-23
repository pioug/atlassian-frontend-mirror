import type { AnalyticsWebClient } from '@atlaskit/analytics-listeners/types';
import { nextTick } from '@atlaskit/editor-test-helpers/next-tick';

import { CustomError } from '../../errors/custom-errors';
import type { InternalError } from '../../errors/internal-errors';
import { NCS_ERROR_CODE } from '../../errors/ncs-errors';
import { EVENT_ACTION, EVENT_STATUS } from '../../helpers/const';
import { name as packageName, version as packageVersion } from '../../version-wrapper';
import AnalyticsHelper from '../analytics-helper';

describe('Analytics helper function', () => {
	const fakeAnalyticsWebClient: AnalyticsWebClient = {
		sendOperationalEvent: jest.fn(),
		sendScreenEvent: jest.fn(),
		sendTrackEvent: jest.fn(),
		sendUIEvent: jest.fn(),
	};
	const originalRequestIdleCallback = (window as any).requestIdleCallback;
	const fakeDocumentAri =
		'ari:cloud:confluence:a436116f-02ce-4520-8fbb-7301462a1674:page/1731046230';
	let analyticsHelper: AnalyticsHelper;

	beforeAll(() => {
		(window as any).requestIdleCallback = undefined;
	});

	afterAll(() => {
		(window as any).requestIdleCallback = originalRequestIdleCallback;
	});

	beforeEach(() => {
		jest.spyOn(window, 'requestAnimationFrame').mockImplementationOnce((cb) => (cb as Function)());

		analyticsHelper = new AnalyticsHelper(fakeDocumentAri, 'live', fakeAnalyticsWebClient);
	});

	afterEach(jest.clearAllMocks);

	describe('channel admission analytics', () => {
		function sendAdmission(documentAri: string, client?: { product: string; host: string }) {
			const helper = new AnalyticsHelper(
				documentAri,
				client?.host,
				fakeAnalyticsWebClient,
				undefined,
				client?.product,
			);
			helper.sendActionEvent(EVENT_ACTION.CHANNEL_ADMISSION, EVENT_STATUS.SUCCESS, {
				milestone: 'admitted',
				mode: 'presence',
			});

			const sendEvent = jest.mocked(fakeAnalyticsWebClient.sendOperationalEvent);
			expect(sendEvent).toHaveBeenCalledTimes(1);
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			const { attributes } = sendEvent.mock.calls[0][0];
			expect(attributes).toMatchObject({ milestone: 'admitted', mode: 'presence' });
			expect(attributes).not.toHaveProperty('documentAri');
			return attributes;
		}

		it('uses derived attribution and omits a caller-supplied document ARI', () => {
			const helper = new AnalyticsHelper(
				fakeDocumentAri,
				'JSW',
				fakeAnalyticsWebClient,
				undefined,
				'embeddedConfluence',
			);
			const callerAttributes = {
				milestone: 'admitted',
				mode: 'presence',
				product: 'caller product',
				subProduct: 'caller host',
				resourceOwner: 'caller owner',
				resourceType: 'caller type',
				documentAri: 'ari:cloud:jira:site:issue/456',
			} as const;

			helper.sendActionEvent(
				EVENT_ACTION.CHANNEL_ADMISSION,
				EVENT_STATUS.SUCCESS,
				callerAttributes,
			);

			// @ts-expect-error TS2488: current noUncheckedIndexedAccess diagnostic.
			const [event] = jest.mocked(fakeAnalyticsWebClient.sendOperationalEvent).mock.calls[0];
			expect(event.attributes).toMatchObject({
				milestone: 'admitted',
				mode: 'presence',
				product: 'embeddedConfluence',
				subProduct: 'JSW',
				resourceOwner: 'confluence',
				resourceType: 'page',
			});
			expect(event.attributes).not.toHaveProperty('documentAri');
		});

		it.each([
			['editPagePreload', undefined, 'editPagePreload', 'editPagePreload', false],
			['editPagePreload', 'editPagePreload', 'editPagePreload', 'editPagePreload', true],
			['unrecognized', 'livePageNavigation', 'unknown', 'livePageNavigation', true],
		] as const)(
			'bounds caller %s and lookup %s for a missing edit admission',
			(creationCaller, lookupCaller, expectedCreator, expectedLookup, cacheHit) => {
				const diagnostics = {
					connectionAttempt: 'reconnect',
					requestedCallbackPresent: cacheHit,
					callbackSuppliedOnCacheHit: cacheHit,
				} as const;
				const snapshot = {
					...diagnostics,
					creationCaller: 'editPagePreload',
					lookupCaller,
					token: 'unexpected attribute',
				} as const;
				Object.assign(snapshot, { creationCaller });
				analyticsHelper.sendMissingProviderAdmission(snapshot);
				const { action, attributes } =
					jest.mocked(fakeAnalyticsWebClient.sendOperationalEvent).mock.lastCall?.[0] ?? {};
				expect(action).toBe('channelAdmission');
				expect(attributes).toMatchObject({
					...diagnostics,
					milestone: 'native_provider_missing',
					mode: 'edit',
					eventStatus: 'SUCCESS',
					creationCaller: expectedCreator,
					lookupCaller: expectedLookup,
					cacheHit,
					cachedCallbackPresent: false,
				});
				expect(attributes).not.toHaveProperty('documentAri');
				expect(attributes).not.toHaveProperty('token');
			},
		);

		it('reports an embedded Confluence page and its Jira host', () => {
			const attributes = sendAdmission('ari:cloud:confluence:site:page/123', {
				product: 'embeddedConfluence',
				host: 'JSW',
			});
			expect(attributes).toMatchObject({
				product: 'embeddedConfluence',
				subProduct: 'JSW',
				resourceOwner: 'confluence',
				resourceType: 'page',
			});
		});

		it('reports a native Jira issue', () => {
			const attributes = sendAdmission('ari:cloud:jira:site:issue/123', {
				product: 'jira',
				host: 'JSM',
			});
			expect(attributes).toMatchObject({
				product: 'jira',
				subProduct: 'JSM',
				resourceOwner: 'jira',
				resourceType: 'issue',
			});
		});

		it('identifies a canvas board even when client metadata is missing', () => {
			const attributes = sendAdmission('ari:cloud:canvas:site:board/123');
			expect(attributes).toMatchObject({
				product: 'unknown',
				subProduct: 'unknown',
				resourceOwner: 'canvas',
				resourceType: 'board',
			});
		});

		it('identifies a Confluence blog post even when the site ID is empty', () => {
			const attributes = sendAdmission('ari:cloud:confluence::blogpost/123', {
				product: 'confluence',
				host: 'live',
			});
			expect(attributes).toMatchObject({
				product: 'confluence',
				subProduct: 'live',
				resourceOwner: 'confluence',
				resourceType: 'blogpost',
			});
		});

		it('reports unknown for unrecognized client and resource values', () => {
			const attributes = sendAdmission('ari:cloud:private:site:custom/123', {
				product: 'custom product',
				host: 'custom host',
			});
			expect(attributes).toMatchObject({
				product: 'unknown',
				subProduct: 'unknown',
				resourceOwner: 'unknown',
				resourceType: 'unknown',
			});
		});

		it('reports unknown for a malformed document ARI without client metadata', () => {
			const attributes = sendAdmission('invalid document');
			expect(attributes).toMatchObject({
				product: 'unknown',
				subProduct: 'unknown',
				resourceOwner: 'unknown',
				resourceType: 'unknown',
			});
		});
	});

	it('should send an analytics event without attributes', () => {
		analyticsHelper.sendActionEvent(EVENT_ACTION.UPDATE_PARTICIPANTS, EVENT_STATUS.SUCCESS);

		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'updateParticipants',
			actionSubject: 'collab',
			attributes: {
				packageName,
				packageVersion,
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: fakeDocumentAri,
				subProduct: 'live',
				eventStatus: 'SUCCESS',
			},
			tags: ['editor'],
			source: 'unknown',
		});
	});

	it('should send an analytics event with optional attributes', () => {
		analyticsHelper.sendActionEvent(EVENT_ACTION.CONNECTION, EVENT_STATUS.SUCCESS, {
			meetsSLO: true,
			latency: 123.45,
			participants: 3,
			numUnconfirmedSteps: 6,
		});

		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'connection',
			actionSubject: 'collab',
			attributes: {
				packageName,
				packageVersion,
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: fakeDocumentAri,
				subProduct: 'live',
				eventStatus: 'SUCCESS',
				latency: 123.45,
				meetsSLO: true,
				participants: 3,
				numUnconfirmedSteps: 6,
			},
			tags: ['editor'],
			source: 'unknown',
		});
	});

	it('should send an analytics event with error information', () => {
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

		analyticsHelper.sendErrorEvent(stepRejectedError, 'Meaningful Context-Aware Error Message');

		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName,
				packageVersion,
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: fakeDocumentAri,
				subProduct: 'live',
				errorCode: 'HEAD_VERSION_UPDATE_FAILED',
				errorStatus: 409,
				errorMessage: 'Meaningful Context-Aware Error Message',
				originalErrorMessage: undefined,
			},
			nonPrivacySafeAttributes: {
				error: stepRejectedError,
			},
			tags: ['editor'],
			source: 'unknown',
		});
	});

	it('should send an analytics event with error additional event attributes if supported by the error event', () => {
		const customError = new CustomError('Hello world', undefined, {
			extraKey: 1,
		});

		analyticsHelper.sendErrorEvent(customError, 'Meaningful Context-Aware Error Message');

		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName,
				packageVersion,
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: fakeDocumentAri,
				subProduct: 'live',
				errorCode: undefined,
				// Errors with name 'Error' get removed, too vague to determine if UGC-free
				errorStack: undefined,
				errorName: 'Error',
				errorMessage: 'Meaningful Context-Aware Error Message',
				originalErrorMessage: undefined,
				extraKey: 1, // The extra key here <---------------------------------------
			},
			nonPrivacySafeAttributes: {
				error: customError,
			},
			tags: ['editor'],
			source: 'unknown',
		});
	});

	it('should send an analytics event with stack trace if UGC free', () => {
		const typeError = new TypeError('steps.map is not a function');

		analyticsHelper.sendErrorEvent(typeError, 'Meaningful Context-Aware Error Message');

		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName,
				packageVersion,
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: fakeDocumentAri,
				subProduct: 'live',
				errorCode: undefined,
				errorStack: expect.any(String),
				errorName: 'TypeError',
				errorMessage: 'Meaningful Context-Aware Error Message',
				originalErrorMessage: 'steps.map is not a function',
			},
			nonPrivacySafeAttributes: {
				error: typeError,
			},
			tags: ['editor'],
			source: 'unknown',
		});
	});

	it('should send an analytics event when analytics client is get through getAnalyticsClient promise', async () => {
		const fakeGetAnalyticsClient = Promise.resolve(fakeAnalyticsWebClient);

		analyticsHelper = new AnalyticsHelper(
			fakeDocumentAri,
			'live',
			undefined,
			fakeGetAnalyticsClient,
		);

		analyticsHelper.sendActionEvent(EVENT_ACTION.UPDATE_PARTICIPANTS, EVENT_STATUS.SUCCESS);

		await nextTick();

		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledWith({
			action: 'updateParticipants',
			actionSubject: 'collab',
			attributes: {
				packageName,
				packageVersion,
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: fakeDocumentAri,
				subProduct: 'live',
				eventStatus: 'SUCCESS',
			},
			tags: ['editor'],
			source: 'unknown',
		});
	});

	it('should send an analytics event with error information when analytics client is get through getAnalyticsClient promise', async () => {
		const fakeGetAnalyticsClient = Promise.resolve(fakeAnalyticsWebClient);

		analyticsHelper = new AnalyticsHelper(
			fakeDocumentAri,
			'live',
			undefined,
			fakeGetAnalyticsClient,
		);

		const stepRejectedError: InternalError = {
			data: {
				status: 409,
				code: NCS_ERROR_CODE.HEAD_VERSION_UPDATE_FAILED,
				meta: {
					currentVersion: 3,
					incomingVersion: 4,
				},
			},
			message: 'Version number does not match current head version.',
		};

		analyticsHelper.sendErrorEvent(stepRejectedError, 'Meaningful Context-Aware Error Message');

		await nextTick();

		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledTimes(1);
		expect(fakeAnalyticsWebClient.sendTrackEvent).toHaveBeenCalledWith({
			action: 'error',
			actionSubject: 'collab',
			attributes: {
				packageName,
				packageVersion,
				collabService: 'ncs',
				network: {
					status: 'ONLINE',
				},
				documentAri: fakeDocumentAri,
				subProduct: 'live',
				errorCode: 'HEAD_VERSION_UPDATE_FAILED',
				errorStatus: 409,
				errorMessage: 'Meaningful Context-Aware Error Message',
				originalErrorMessage: undefined,
			},
			nonPrivacySafeAttributes: {
				error: stepRejectedError,
			},
			tags: ['editor'],
			source: 'unknown',
		});
	});

	describe('when sendActionEvent is called', () => {
		let originalRequestIdleCallback: Function | undefined;
		beforeEach(() => {
			originalRequestIdleCallback = (window as any).requestIdleCallback;
			(window as any).requestIdleCallback = undefined;
		});

		afterEach(() => {
			(window.requestAnimationFrame as jest.Mock).mockRestore();
			(window as any).requestIdleCallback = originalRequestIdleCallback;
		});

		describe('and when requestIdleCallback is available', () => {
			let requestIdleCallbackMock: jest.Mock;
			beforeEach(() => {
				requestIdleCallbackMock = jest.fn();
				(window as any).requestIdleCallback = requestIdleCallbackMock;
			});

			it('should use this window function', () => {
				analyticsHelper.sendActionEvent(EVENT_ACTION.UPDATE_PARTICIPANTS, EVENT_STATUS.SUCCESS);

				expect(requestIdleCallbackMock).toHaveBeenCalled();
			});

			it('should fire the analytics events', () => {
				requestIdleCallbackMock.mockImplementation((cb) => (cb as Function)());

				analyticsHelper.sendActionEvent(EVENT_ACTION.UPDATE_PARTICIPANTS, EVENT_STATUS.SUCCESS);

				expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
			});
		});

		describe('and when requestIdleCallback is not available', () => {
			it('should use the requestAnimationFrame', () => {
				analyticsHelper.sendActionEvent(EVENT_ACTION.UPDATE_PARTICIPANTS, EVENT_STATUS.SUCCESS);
				expect(window.requestAnimationFrame).toHaveBeenCalled();
			});

			it('should fire the analytics events', () => {
				(window.requestAnimationFrame as jest.Mock).mockImplementation((cb) => (cb as Function)());
				analyticsHelper.sendActionEvent(EVENT_ACTION.UPDATE_PARTICIPANTS, EVENT_STATUS.SUCCESS);
				expect(fakeAnalyticsWebClient.sendOperationalEvent).toHaveBeenCalledTimes(1);
			});
		});
	});
});
