import { isAtlassianHostname } from './isAtlassianHostname';

/**
 * Whether an origin, such as `MessageEvent.origin` or an entry of `location.ancestorOrigins`,
 * belongs to an Atlassian product.
 *
 * @description True only for an HTTPS origin whose host is an Atlassian host or a subdomain of
 * one. Pass an origin exactly as the browser serialises it (scheme, host and any non-default port,
 * such as `https://home.atlassian.com`): a URL with a path, query, fragment, credentials or
 * trailing slash is false, so read `new URL(value).origin` first when starting from a URL.
 * Anything that does not parse as a URL, including the opaque origin `null`, is false.
 * `localhost` and sites on a customer's own domain are false: callers that accept those decide so
 * themselves. Staging and development hosts count as Atlassian hosts in every environment, so this
 * answers "is this an Atlassian-operated host", not "is this a production host".
 */
export function isAtlassianOrigin(origin: string | null | undefined): boolean {
	if (!origin) {
		return false;
	}

	let url: URL;
	try {
		url = new URL(origin);
	} catch {
		return false;
	}

	return url.origin === origin && url.protocol === 'https:' && isAtlassianHostname(url.hostname);
}
