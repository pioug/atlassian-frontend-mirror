import { CLOUD_SERVICE_PROVIDER_AWS, CLOUD_SERVICE_PROVIDER_GCP } from '../../common/constants';

const TENANT_CLOUD_PROVIDER_COOKIE_PREFIX = 'Atl-Ctx-Cloud-Service-Provider=';

export type TenantCloudProvider = 'gcp' | 'aws' | 'unknown';

/**
 * Reads the Edge-owned tenant cloud-provider cookie on each call.
 * Returns `unknown` when the cookie is unavailable, ambiguous, or unsupported.
 */
export function getTenantCloudProvider(): TenantCloudProvider {
	let cookies: string;
	try {
		cookies = typeof document === 'undefined' ? '' : document.cookie;
	} catch {
		return 'unknown';
	}

	if (!cookies) {
		return 'unknown';
	}

	const matches = cookies
		.split(';')
		.map((cookie) => cookie.trim())
		.filter((cookie) => cookie.startsWith(TENANT_CLOUD_PROVIDER_COOKIE_PREFIX));
	const [match] = matches;
	if (match === undefined || matches.length !== 1) {
		return 'unknown';
	}

	switch (match.slice(TENANT_CLOUD_PROVIDER_COOKIE_PREFIX.length)) {
		case CLOUD_SERVICE_PROVIDER_GCP:
			return 'gcp';
		case CLOUD_SERVICE_PROVIDER_AWS:
			return 'aws';
		default:
			return 'unknown';
	}
}
