import { extractSmartLinkAssetsDisplayName } from '@atlaskit/link-extractors/extract-smart-link-assets-display-name';
import type { SmartLinkResponse } from '@atlaskit/linking-types/smart-link';

/**
 * Returns the `name` of an Assets link whose title is its display name, or `undefined`
 * when the link has no display name or the display name matches the name.
 */
export const getAssetsName = (response?: SmartLinkResponse): string | undefined => {
	const assets = extractSmartLinkAssetsDisplayName(response);
	return assets?.name && assets.name !== assets.displayName ? assets.name : undefined;
};
