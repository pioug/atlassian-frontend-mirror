/**
 * THIS FILE WAS CREATED VIA CODEGEN DO NOT MODIFY {@see http://go/af-codegen}
 * @codegen <<SignedSource::643182ad961a0dc5ec9ae764de476b53>>
 * @codegenCommand yarn workspace @atlaskit/logo generate:components
 */
import type React from 'react';

import type { LogoProps } from '../types';

export type LogoImporter = () => Promise<React.ComponentType<LogoProps>>;

export const iconNames = [
	'admin',
	'align',
	'analytics',
	'assets',
	'bamboo',
	'bitbucket',
	'bitbucket-data-center',
	'chat',
	'company-hub',
	'compass',
	'confluence',
	'confluence-data-center',
	'crowd',
	'customer-service-management',
	'dx',
	'feedback',
	'focus',
	'goals',
	'guard',
	'guard-detect',
	'home',
	'hub',
	'jira',
	'jira-data-center',
	'jira-product-discovery',
	'jira-service-management',
	'jira-service-management-data-center',
	'loom',
	'opsgenie',
	'projects',
	'rovo',
	'rovo-dev',
	'search',
	'statuspage',
	'studio',
	'talent',
	'teams',
	'trello',
] as const;

export type AtlassianAppIconName = (typeof iconNames)[number];

const appIconLoaders: Readonly<Record<string, LogoImporter>> = {
	admin: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--admin-icon" */ '../artifacts/logo-components/admin/icon'
		).then((module) => module.AdminIcon),
	align: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--align-icon" */ '../artifacts/logo-components/align/icon'
		).then((module) => module.AlignIcon),
	analytics: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--analytics-icon" */ '../artifacts/logo-components/analytics/icon'
		).then((module) => module.AnalyticsIcon),
	assets: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--assets-icon" */ '../artifacts/logo-components/assets/icon'
		).then((module) => module.AssetsIcon),
	bamboo: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--bamboo-icon" */ '../artifacts/logo-components/bamboo/icon'
		).then((module) => module.BambooIcon),
	bitbucket: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--bitbucket-icon" */ '../artifacts/logo-components/bitbucket/icon'
		).then((module) => module.BitbucketIcon),
	'bitbucket-data-center': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--bitbucket-data-center-icon" */ '../artifacts/logo-components/bitbucket-data-center/icon'
		).then((module) => module.BitbucketDataCenterIcon),
	chat: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--chat-icon" */ '../artifacts/logo-components/chat/icon'
		).then((module) => module.ChatIcon),
	'company-hub': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--company-hub-icon" */ '../artifacts/logo-components/company-hub/icon'
		).then((module) => module.CompanyHubIcon),
	compass: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--compass-icon" */ '../artifacts/logo-components/compass/icon'
		).then((module) => module.CompassIcon),
	confluence: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--confluence-icon" */ '../artifacts/logo-components/confluence/icon'
		).then((module) => module.ConfluenceIcon),
	'confluence-data-center': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--confluence-data-center-icon" */ '../artifacts/logo-components/confluence-data-center/icon'
		).then((module) => module.ConfluenceDataCenterIcon),
	crowd: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--crowd-icon" */ '../artifacts/logo-components/crowd/icon'
		).then((module) => module.CrowdIcon),
	'customer-service-management': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--customer-service-management-icon" */ '../artifacts/logo-components/customer-service-management/icon'
		).then((module) => module.CustomerServiceManagementIcon),
	dx: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--dx-icon" */ '../artifacts/logo-components/dx/icon'
		).then((module) => module.DxIcon),
	feedback: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--feedback-icon" */ '../artifacts/logo-components/feedback/icon'
		).then((module) => module.FeedbackIcon),
	focus: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--focus-icon" */ '../artifacts/logo-components/focus/icon'
		).then((module) => module.FocusIcon),
	goals: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--goals-icon" */ '../artifacts/logo-components/goals/icon'
		).then((module) => module.GoalsIcon),
	guard: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--guard-icon" */ '../artifacts/logo-components/guard/icon'
		).then((module) => module.GuardIcon),
	'guard-detect': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--guard-detect-icon" */ '../artifacts/logo-components/guard-detect/icon'
		).then((module) => module.GuardDetectIcon),
	home: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--home-icon" */ '../artifacts/logo-components/home/icon'
		).then((module) => module.HomeIcon),
	hub: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--hub-icon" */ '../artifacts/logo-components/hub/icon'
		).then((module) => module.HubIcon),
	jira: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--jira-icon" */ '../artifacts/logo-components/jira/icon'
		).then((module) => module.JiraIcon),
	'jira-data-center': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--jira-data-center-icon" */ '../artifacts/logo-components/jira-data-center/icon'
		).then((module) => module.JiraDataCenterIcon),
	'jira-product-discovery': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--jira-product-discovery-icon" */ '../artifacts/logo-components/jira-product-discovery/icon'
		).then((module) => module.JiraProductDiscoveryIcon),
	'jira-service-management': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--jira-service-management-icon" */ '../artifacts/logo-components/jira-service-management/icon'
		).then((module) => module.JiraServiceManagementIcon),
	'jira-service-management-data-center': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--jira-service-management-data-center-icon" */ '../artifacts/logo-components/jira-service-management-data-center/icon'
		).then((module) => module.JiraServiceManagementDataCenterIcon),
	loom: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--loom-icon" */ '../artifacts/logo-components/loom/icon'
		).then((module) => module.LoomIcon),
	opsgenie: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--opsgenie-icon" */ '../artifacts/logo-components/opsgenie/icon'
		).then((module) => module.OpsgenieIcon),
	projects: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--projects-icon" */ '../artifacts/logo-components/projects/icon'
		).then((module) => module.ProjectsIcon),
	rovo: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--rovo-icon" */ '../artifacts/logo-components/rovo/icon'
		).then((module) => module.RovoIcon),
	'rovo-dev': () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--rovo-dev-icon" */ '../artifacts/logo-components/rovo-dev/icon'
		).then((module) => module.RovoDevIcon),
	search: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--search-icon" */ '../artifacts/logo-components/search/icon'
		).then((module) => module.SearchIcon),
	statuspage: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--statuspage-icon" */ '../artifacts/logo-components/statuspage/icon'
		).then((module) => module.StatuspageIcon),
	studio: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--studio-icon" */ '../artifacts/logo-components/studio/icon'
		).then((module) => module.StudioIcon),
	talent: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--talent-icon" */ '../artifacts/logo-components/talent/icon'
		).then((module) => module.TalentIcon),
	teams: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--teams-icon" */ '../artifacts/logo-components/teams/icon'
		).then((module) => module.TeamsIcon),
	trello: () =>
		import(
			/* webpackChunkName: "@atlassian/atlaskit-logo--trello-icon" */ '../artifacts/logo-components/trello/icon'
		).then((module) => module.TrelloIcon),
};

export function getIconLoader(name: string): LogoImporter | null {
	// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
	return Object.prototype.hasOwnProperty.call(appIconLoaders, name) ? appIconLoaders[name] : null;
}
