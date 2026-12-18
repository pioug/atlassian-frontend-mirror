import { getTenantCloudProvider } from './getTenantCloudProvider';

/**
 * Reads the renderer's GCP flag when an SSR context object is present and the Edge cookie otherwise.
 * Returns false when the selected signal is unavailable. Never throws.
 */
export function isGcpForRouting(): boolean {
	try {
		// An element with id="ssrContext" can appear on the browser's prototype chain.
		if (Object.prototype.hasOwnProperty.call(globalThis, 'ssrContext')) {
			const { ssrContext } = globalThis as { ssrContext?: { isInGCP?: unknown } | null };
			if (typeof ssrContext === 'object' && ssrContext !== null) {
				return ssrContext.isInGCP === true;
			}
		}
		return getTenantCloudProvider() === 'gcp';
	} catch {
		return false;
	}
}
