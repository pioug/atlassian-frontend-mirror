import { ATLASSIAN_HOSTS } from './atlassianHosts';

const HOSTNAME_PATTERN = /^[a-z0-9-]+(\.[a-z0-9-]+)*$/;

/**
 * Whether a hostname is one Atlassian serves its own products from.
 *
 * @description Compares whole host labels, so `atlassian.com.evil.example` and `evilatlassian.com`
 * do not match. Sites on a customer's own domain do not match. Pass a bare hostname, such as
 * `URL.hostname` or `location.hostname`: anything with a port, path, query or other URL part is
 * false. Staging and development hosts count as Atlassian hosts in every environment. This checks
 * the hostname only, not the scheme: to also require HTTPS, use `isAtlassianOrigin`.
 */
export function isAtlassianHostname(hostname: string | null | undefined): boolean {
	if (!hostname) {
		return false;
	}

	const normalised = hostname.toLowerCase();
	if (!HOSTNAME_PATTERN.test(normalised)) {
		return false;
	}

	return ATLASSIAN_HOSTS.some((host) => normalised === host || normalised.endsWith(`.${host}`));
}
