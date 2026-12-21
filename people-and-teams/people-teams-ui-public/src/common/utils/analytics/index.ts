/* eslint-disable @repo/internal/deprecations/deprecation-ticket-required -- VOLTC-139 tracks removal of these deprecated re-export shims. */
/**
 * @deprecated Use `import { PeopleTeamsAnalyticsProvider } from '@atlaskit/people-teams-ui-public/analytics/hooks'` instead.
 */

export { PeopleTeamsAnalyticsProvider } from './hooks';

/**
 * @deprecated Use `import { useInjectedEventAttribute, usePeopleTeamsAnalyticsSubcontext } from '@atlaskit/people-teams-ui-public/analytics-subcontext/store'` instead.
 */
export {
	useInjectedEventAttribute,
	usePeopleTeamsAnalyticsSubcontext,
} from './analytics-subcontext/store';
