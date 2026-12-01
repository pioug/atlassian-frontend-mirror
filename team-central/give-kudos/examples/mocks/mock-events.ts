import { type FlagEvent, FlagEventType } from '../../src/types';

export const MOCK_CLOUD_ID = 'mock-cloud-id';
export const MOCK_KUDOS_UUID = 'mock-kudos-uuid-0001';

/**
 * Workbench viewer deep link to the `GiveKudosFormStub` export in `../give-kudos.wb.ap.tsx`.
 * The mock-events example points the launcher's iframe here so it loads from the same origin.
 */
export const FORM_STUB_VIEWER_PATH =
	'/_ap/workbench-viewer/@atlaskit/give-kudos/examples/give-kudos.wb.ap/GiveKudosFormStub';

export type MockEventId =
	| 'kudos-created'
	| 'kudos-failed'
	| 'jira-kudos-created'
	| 'jira-kudos-failed'
	| 'jira-kudos-created-http'
	| 'dirty'
	| 'close';

export type MockEvent = {
	id: MockEventId;
	/** What the stub form's button says. */
	label: string;
	payload: FlagEvent;
};

/**
 * The messages Team Central's give-kudos form posts to the launcher, plus one the launcher must
 * ignore (a Jira gift link that isn't https). The real form sends JSON strings like these.
 */
export const mockEvents: ReadonlyArray<MockEvent> = [
	{
		id: 'kudos-created',
		label: 'Send kudos',
		payload: { eventType: FlagEventType.KUDOS_CREATED, kudosUuid: MOCK_KUDOS_UUID },
	},
	{
		id: 'kudos-failed',
		label: 'Fail to send kudos',
		payload: { eventType: FlagEventType.KUDOS_FAILED, kudosUuid: MOCK_KUDOS_UUID },
	},
	{
		id: 'jira-kudos-created',
		label: 'Send with a gift request',
		payload: {
			eventType: FlagEventType.JIRA_KUDOS_CREATED,
			kudosUuid: MOCK_KUDOS_UUID,
			jiraKudosUrl: 'https://example.atlassian.net/browse/GIFT-1',
		},
	},
	{
		id: 'jira-kudos-failed',
		label: 'Fail the gift request',
		payload: {
			eventType: FlagEventType.JIRA_KUDOS_FAILED,
			kudosUuid: MOCK_KUDOS_UUID,
			jiraKudosFormUrl: 'https://example.atlassian.net/servicedesk/customer/portal/1',
		},
	},
	{
		id: 'jira-kudos-created-http',
		label: 'Send a gift request with an http:// link (ignored)',
		payload: {
			eventType: FlagEventType.JIRA_KUDOS_CREATED,
			kudosUuid: MOCK_KUDOS_UUID,
			jiraKudosUrl: 'http://example.atlassian.net/browse/GIFT-1',
		},
	},
	{
		id: 'dirty',
		label: 'Make the form dirty',
		payload: { eventType: FlagEventType.DIRTY },
	},
	{
		id: 'close',
		label: 'Close from the form',
		payload: { eventType: FlagEventType.CLOSE },
	},
];

export const serialiseMockEvent = (event: MockEvent): string => JSON.stringify(event.payload);
