import { snapshot } from '@af/visual-regression';

import HoverCardConfluence from '../../../examples/vr-hover-card-standalone/vr-hover-card-confluence.vr.ap';
import HoverCardForSlackMessage from '../../../examples/vr-hover-card-standalone/vr-hover-card-for-slack-message.vr.ap';
import HoverCardForbiddenJira from '../../../examples/vr-hover-card-standalone/vr-hover-card-forbidden-jira.vr.ap';
import HoverCardAssignedJiraIssue from '../../../examples/vr-hover-card-standalone/vr-hover-card-jira-assigned-issue.vr.ap';
import HoverCardJiraProject from '../../../examples/vr-hover-card-standalone/vr-hover-card-jira-project.vr.ap';
import HoverCardUnassignedJiraIssue from '../../../examples/vr-hover-card-standalone/vr-hover-card-jira-unassigned-issue.vr.ap';
import HoverCard from '../../../examples/vr-hover-card-standalone/vr-hover-card-layout.vr.ap';
import HoverCardWithPreview from '../../../examples/vr-hover-card-standalone/vr-hover-card-with-image-preview.vr.ap';

snapshot(HoverCard, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card default',
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'Hover over me!', exact: true } },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardWithPreview, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card with image Preview',
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'Hover over me!', exact: true } },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardForSlackMessage, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card for Slack message',
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'Hover over me!', exact: true } },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardConfluence, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card for Confluence',
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'Hover over me!', exact: true } },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardAssignedJiraIssue, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card for Assigned Jira Issue',
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'Hover over me!', exact: true } },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardUnassignedJiraIssue, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card for Unassigned Jira Issue',
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'Hover over me!', exact: true } },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardJiraProject, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card for Jira Project',
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'Hover over me!', exact: true } },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardForbiddenJira, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card forbidden view with direct_access context for Jira',
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'DIRECT_ACCESS' },
		},
	],
	drawsOutsideBounds: true,
});

snapshot(HoverCardForbiddenJira, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card forbidden view with request_access context for Jira',
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'REQUEST_ACCESS' },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardForbiddenJira, {
	resetMouseBeforeMount: true,
	description: 'standalone hover card forbidden view with pending_request_exists context for Jira',
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'PENDING_REQUEST_EXISTS' },
		},
	],
	drawsOutsideBounds: true,
	featureFlags: {},
	waitForReactLazy: true,
});

// Will be re-enabled as part of UTEST-2316.
snapshot.skip(HoverCardForbiddenJira, {
	description: 'standalone hover card forbidden view with denied_request_exists context for Jira',
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'DENIED_REQUEST_EXISTS' },
		},
	],
	drawsOutsideBounds: true,
	featureFlags: {},
	waitForReactLazy: true,
});

snapshot(HoverCardForbiddenJira, {
	description:
		'standalone hover card forbidden view with access_exists context and visibility not_found for Jira',
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'ACCESS_EXISTS-not_found' },
		},
	],
	drawsOutsideBounds: true,
	featureFlags: {},
	waitForReactLazy: true,
});

snapshot(HoverCardForbiddenJira, {
	description:
		'standalone hover card forbidden view with access_exists context and visibility restricted for Jira',
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'ACCESS_EXISTS-restricted' },
		},
	],
	drawsOutsideBounds: true,
	waitForReactLazy: true,
});

snapshot(HoverCardForbiddenJira, {
	description: 'standalone hover card forbidden view with forbidden context for Jira',
	states: [{ state: 'hovered', selector: { byTestId: 'FORBIDDEN' } }],
	drawsOutsideBounds: true,
	featureFlags: {},
	waitForReactLazy: true,
});
