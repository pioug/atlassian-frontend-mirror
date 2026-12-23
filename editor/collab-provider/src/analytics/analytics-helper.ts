import type { GasPurePayload } from '@atlaskit/analytics-gas-types';
import type { AnalyticsWebClient } from '@atlaskit/analytics-listeners/types';
import type { ProviderError } from '@atlaskit/editor-common/collab';

import { network } from '../connectivity/singleton';
import { CustomError } from '../errors/custom-errors';
import type {
	ActionAnalyticsEvent,
	AnalyticsEvent,
	ErrorAnalyticsEvent,
	MissingProviderAdmission,
} from '../helpers/const';
import { EVENT_ACTION, EVENT_STATUS } from '../helpers/const';
import { nativeProviderCallers } from '../types';
import type { NativeProviderCaller } from '../types';
import { name as packageName, version as packageVersion } from '../version-wrapper';

const EVENT_SUBJECT = 'collab';
const admissionResourcePattern = /^ari:cloud:([^:/]+):[^:/]*:([^:/]+)\/.+/u;

const admissionProducts = new Set([
	'confluence',
	'embeddedConfluence',
	'jira',
	'canvas',
	'whiteboards',
]);
const admissionSubProducts = new Set(['jira', 'JSW', 'JSM', 'JWM', 'JPD', 'live']);
const admissionResourceOwners = new Set(['confluence', 'jira', 'canvas']);
const admissionResourceTypes = new Set([
	'page',
	'blogpost',
	'issue',
	'board',
	'whiteboard',
	'project',
]);

function boundedCaller(caller: NativeProviderCaller): NativeProviderCaller {
	return nativeProviderCallers.includes(caller) ? caller : 'unknown';
}

function admissionAttributes(documentAri: string, product?: string, subProduct?: string) {
	const [, owner, resource] = admissionResourcePattern.exec(documentAri) ?? [];
	return {
		product: product && admissionProducts.has(product) ? product : 'unknown',
		subProduct: subProduct && admissionSubProducts.has(subProduct) ? subProduct : 'unknown',
		resourceOwner: owner && admissionResourceOwners.has(owner) ? owner : 'unknown',
		resourceType: resource && admissionResourceTypes.has(resource) ? resource : 'unknown',
	};
}

const loggableErrorName = [
	'RangeError',
	'TypeError',
	'TransformError',
	'NodeNestingTransformError',
];

enum COLLAB_SERVICE {
	NCS = 'ncs',
	SYNCHRONY = 'synchrony',
}

const triggerAnalyticsEvent = (
	analyticsEvent: AnalyticsEvent,
	analyticsClient: AnalyticsWebClient | undefined,
) => {
	if (!analyticsClient) {
		return;
	}

	const payload: GasPurePayload = {
		actionSubject: EVENT_SUBJECT,
		attributes: {
			packageName,
			packageVersion,
			collabService: COLLAB_SERVICE.NCS,
			network: {
				status: network.getStatus(),
			},
			...analyticsEvent.attributes,
		},
		tags: ['editor'],
		action: analyticsEvent.eventAction,
		source: 'unknown', // Adds zero analytics value, but event validation throws an error if you don't add it :-(
	};

	if (analyticsEvent.eventAction === EVENT_ACTION.ERROR) {
		payload.nonPrivacySafeAttributes = analyticsEvent.nonPrivacySafeAttributes;
		try {
			const requestIdleCallbackFunction = window.requestIdleCallback;
			const runItLater =
				typeof requestIdleCallbackFunction === 'function'
					? requestIdleCallbackFunction
					: window.requestAnimationFrame;
			runItLater(() => {
				analyticsClient.sendTrackEvent(payload);
			});
		} catch (error) {
			// silently fail for now https://product-fabric.atlassian.net/browse/ESS-3112
		}
	} else {
		// Let the browser figure out
		// when it should send those events
		try {
			const requestIdleCallbackFunction = window.requestIdleCallback;
			const runItLater =
				typeof requestIdleCallbackFunction === 'function'
					? requestIdleCallbackFunction
					: window.requestAnimationFrame;
			runItLater(() => {
				analyticsClient.sendOperationalEvent(payload);
			});
		} catch (error) {
			// silently fail for now https://product-fabric.atlassian.net/browse/ESS-3112
		}
	}
};

export default class AnalyticsHelper {
	analyticsClient: AnalyticsWebClient | undefined;
	getAnalyticsClient: Promise<AnalyticsWebClient> | undefined;
	documentAri: string;
	subProduct: string | undefined;

	constructor(
		documentAri: string,
		subProduct?: string,
		analyticsClient?: AnalyticsWebClient,
		getAnalyticsClient?: Promise<AnalyticsWebClient>,
		private readonly product?: string,
	) {
		this.documentAri = documentAri;
		this.subProduct = subProduct;
		this.analyticsClient = analyticsClient;
		this.getAnalyticsClient = getAnalyticsClient;
	}

	sendErrorEvent(error: unknown, errorMessage: string): void {
		let errorExtraAttributes = {};
		if (error instanceof CustomError) {
			errorExtraAttributes = error.getExtraErrorEventAttributes() || {};
		}
		const errorAnalyticsEvent: ErrorAnalyticsEvent = {
			eventAction: EVENT_ACTION.ERROR,
			attributes: {
				documentAri: this.documentAri,
				subProduct: this.subProduct,
				errorMessage,
				errorName: error instanceof Error ? error.name : undefined,
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				errorCode: (error as any).data?.code ?? undefined,
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				errorStatus: (error as any).data?.status ?? undefined,
				errorStack:
					error instanceof Error && loggableErrorName.includes(error.name)
						? error.stack
						: undefined,
				originalErrorMessage: this.getUGCFreeErrorMessage(error),
				...errorExtraAttributes,
			},
			nonPrivacySafeAttributes: {
				error,
			},
		};
		this.sendEvent(errorAnalyticsEvent);
	}

	sendProviderErrorEvent(error: ProviderError): void {
		const errorAnalyticsEvent: ErrorAnalyticsEvent = {
			eventAction: EVENT_ACTION.ERROR,
			attributes: {
				documentAri: this.documentAri,
				subProduct: this.subProduct,
				errorMessage: 'Error emitted',
				originalErrorMessage: error.message,
				errorCode: error.code,
				mappedError: error,
			},
		};
		this.sendEvent(errorAnalyticsEvent);
	}

	sendMissingProviderAdmission(snapshot: MissingProviderAdmission): void {
		this.sendEvent({
			eventAction: EVENT_ACTION.CHANNEL_ADMISSION,
			attributes: {
				...admissionAttributes(this.documentAri, this.product, this.subProduct),
				eventStatus: EVENT_STATUS.SUCCESS,
				milestone: 'native_provider_missing',
				mode: 'edit',
				connectionAttempt: snapshot.connectionAttempt,
				creationCaller: boundedCaller(snapshot.creationCaller),
				lookupCaller: boundedCaller(snapshot.lookupCaller ?? snapshot.creationCaller),
				cacheHit: snapshot.lookupCaller !== undefined,
				requestedCallbackPresent: snapshot.requestedCallbackPresent === true,
				cachedCallbackPresent: false,
				callbackSuppliedOnCacheHit: snapshot.callbackSuppliedOnCacheHit === true,
			},
		});
	}

	sendActionEvent(
		action: ActionAnalyticsEvent['eventAction'],
		status: EVENT_STATUS,
		attributes?: Omit<
			ActionAnalyticsEvent['attributes'],
			'documentAri' | 'subProduct' | 'eventStatus'
		>, // This breaks discriminated unions, because there is no obvious field to discriminate against any more
	): void {
		const analyticsEvent = {
			eventAction: action,
			attributes: {
				documentAri: this.documentAri,
				subProduct: this.subProduct,
				...attributes,
				eventStatus: status,
			},
		} as ActionAnalyticsEvent;
		if (analyticsEvent.eventAction === EVENT_ACTION.CHANNEL_ADMISSION) {
			const { milestone, mode, eventStatus } = analyticsEvent.attributes;
			analyticsEvent.attributes = {
				milestone,
				mode,
				eventStatus,
				...admissionAttributes(this.documentAri, this.product, this.subProduct),
			};
		}
		this.sendEvent(analyticsEvent);
	}

	private async sendEvent(event: AnalyticsEvent) {
		if (this.getAnalyticsClient && !this.analyticsClient) {
			try {
				this.analyticsClient = await this.getAnalyticsClient;
			} catch (error) {
				// fail silently
			}
		}
		triggerAnalyticsEvent(event, this.analyticsClient);
	}

	private getUGCFreeErrorMessage(error: unknown): string | undefined {
		if (error instanceof Error && loggableErrorName.includes(error.name)) {
			return error.message;
		} else {
			return undefined;
		}
	}
}
