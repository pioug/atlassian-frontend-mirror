/**
 * THIS FILE WAS CREATED VIA CODEGEN DO NOT MODIFY {@see http://go/af-codegen}
 *
 * Generates Typescript types for analytics events from analytics.spec.yaml
 *
 * @codegen <<SignedSource::c64352804e2dc1a0b65a6765b7979b51>>
 * @codegenCommand afm workspace @atlassian/analytics-tooling analytics:codegen link-analytics
 */
import type { AnalyticsEventAttributes, EventKey } from './analytics.types';

type OptionalIfUndefined<T> = undefined extends T ? [param?: T] : [param: T];

export type EventPayloadAttributes<K extends EventKey> = OptionalIfUndefined<
	AnalyticsEventAttributes[K]
>;

type EventTypes = 'ui' | 'track' | 'operational' | 'screen';

type ScreenEventPayload<K extends EventKey> = {
	action: 'viewed';
	attributes?: AnalyticsEventAttributes[K];
	eventType: 'screen';
	name: string;
};

type EventPayload<K extends EventKey> = {
	action: string;
	actionSubject: string;
	actionSubjectId?: string;
	attributes?: AnalyticsEventAttributes[K];
	eventType: Omit<EventTypes, 'screen'>;
};

const createEventPayload = <K extends EventKey>(
	eventKey: K,
	...[attributes]: EventPayloadAttributes<K>
): ScreenEventPayload<K> | EventPayload<K> => {
	const [eventType, actionSubject, action, actionSubjectId] = eventKey.split('.');
	if (eventType === 'screen') {
		return {
			eventType,
			// @ts-expect-error - TS2322 - This helper accepts optional event fields before building the analytics payload.
			name: actionSubject,
			action: 'viewed',
			attributes: attributes,
		};
	}
	return {
		// @ts-expect-error - TS2322 - This helper accepts optional event fields before building the analytics payload.
		eventType,
		// @ts-expect-error - TS2322 - This helper accepts optional event fields before building the analytics payload.
		actionSubject,
		// @ts-expect-error - TS2322 - This helper accepts optional event fields before building the analytics payload.
		action,
		actionSubjectId,
		attributes: attributes,
	};
};

export default createEventPayload;
