import { ATLASSIAN_HOSTS } from './atlassianHosts';
import { isAtlassianHostname } from './isAtlassianHostname';
import { isAtlassianOrigin } from './isAtlassianOrigin';

describe('isAtlassianHostname', () => {
	it.each(ATLASSIAN_HOSTS)('accepts %s and its subdomains', (host) => {
		expect(isAtlassianHostname(host)).toBe(true);
		expect(isAtlassianHostname(`tenant.${host}`)).toBe(true);
		expect(isAtlassianHostname(`evil${host}`)).toBe(false);
	});

	it.each([
		'atlassian.com',
		'home.atlassian.com',
		'hello.atlassian.net',
		'tenant.jira.com',
		'tenant.jira-dev.com',
		'tenant.jira.atlassian.cloud',
		'api.atl-paas.net',
		'bitbucket.org',
		'trello.com',
		'trellis.coffee',
		'tenant.atlassian-us-gov-mod.net',
		'home.stg.atlassian-us-gov-mod.com',
		'tenant.atlassian-us-gov.net',
		'mirage.atlassian-isolated.net',
		'HOME.Atlassian.COM',
	])('accepts %s', (hostname) => {
		expect(isAtlassianHostname(hostname)).toBe(true);
	});

	it.each([
		'atlassian.com.evil.example',
		'evilatlassian.com',
		'atlassian.com.evil.example.com',
		'wiki.acme.example',
		'localhost',
		'com',
		'',
		'evil.example/x.atlassian.com',
		'evil.example?.atlassian.com',
		'evil.example#.atlassian.com',
		'user@home.atlassian.com',
		'home.atlassian.com:443',
		'home.atlassian.com.',
		' home.atlassian.com',
	])('rejects %s', (hostname) => {
		expect(isAtlassianHostname(hostname)).toBe(false);
	});

	it.each([null, undefined])('rejects %s', (hostname) => {
		expect(isAtlassianHostname(hostname)).toBe(false);
	});
});

describe('isAtlassianOrigin', () => {
	it.each([
		'https://home.atlassian.com',
		'https://hello.atlassian.net',
		'https://bitbucket.org',
		'https://tenant.atlassian-us-gov-mod.net',
		'https://mirage.atlassian-isolated.net',
		'https://home.atlassian.com:8443',
	])('accepts %s', (origin) => {
		expect(isAtlassianOrigin(origin)).toBe(true);
	});

	it.each([
		['an Atlassian host over HTTP', 'http://home.atlassian.com'],
		['a look-alike suffix', 'https://home.atlassian.com.evil.example.com'],
		['a look-alike prefix', 'https://evilatlassian.com'],
		['an Atlassian host in the userinfo', 'https://home.atlassian.com@evil.example.com'],
		["a customer's own domain", 'https://wiki.acme.example'],
		['a browser extension', 'chrome-extension://abcdefghijklmnop'],
		['localhost', 'http://localhost:3000'],
		['the opaque origin', 'null'],
		['a bare hostname', 'home.atlassian.com'],
		['a URL with a path', 'https://home.atlassian.com/docs'],
		['a URL with a trailing slash', 'https://home.atlassian.com/'],
		['a URL with a query', 'https://home.atlassian.com?next=1'],
		['a URL with a fragment', 'https://home.atlassian.com#top'],
		['an origin with the default port spelled out', 'https://home.atlassian.com:443'],
		['an origin that is not lower case', 'https://Home.Atlassian.com'],
		['credentials on an Atlassian host', 'https://user@home.atlassian.com'],
		['leading whitespace', ' https://home.atlassian.com'],
		['a trailing newline', 'https://home.atlassian.com\n'],
		['a removed FedRAMP staging host', 'https://tenant.atlassian-stg-fedm.net'],
		['another removed FedRAMP staging host', 'https://team.atlassian-fex.com'],
		['a removed Isolated Cloud staging host', 'https://site.oasis-stg.com'],
		['an empty string', ''],
	])('rejects %s', (_case, origin) => {
		expect(isAtlassianOrigin(origin)).toBe(false);
	});

	it.each([null, undefined])('rejects %s', (origin) => {
		expect(isAtlassianOrigin(origin)).toBe(false);
	});
});
