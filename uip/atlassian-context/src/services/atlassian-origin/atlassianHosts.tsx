/**
 * Hosts that Atlassian serves its own products from, across perimeters. A hostname is Atlassian's
 * when it equals one of these or is a subdomain of one.
 *
 * Sites on a customer's own domain are not Atlassian hosts and must not be added here.
 */
export const ATLASSIAN_HOSTS: readonly string[] = [
	// Commercial
	'atlassian.com',
	'atlassian.net',
	'jira.com',
	'jira-dev.com',
	'jira.atlassian.cloud',
	'atl-paas.net',
	'bitbucket.org',
	'trello.com',
	'trellis.coffee',
	// FedRAMP
	'atlassian-us-gov-mod.com',
	'atlassian-us-gov-mod.net',
	'atlassian-us-gov.com',
	'atlassian-us-gov.net',
	// Isolated Cloud
	'atlassian-isolated.net',
];
