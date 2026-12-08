import type { SmartLinkResponse } from '@atlaskit/linking-types/smart-link';

const ASSETS_RESOURCE_TYPES: ReadonlyArray<string> = ['objectType', 'schema'];

type AssetsDisplayName = {
	displayName: string;
	name?: string;
};

export const extractSmartLinkAssetsDisplayName = (
	response?: SmartLinkResponse,
): AssetsDisplayName | undefined => {
	const resourceType = response?.meta?.resourceType;
	if (typeof resourceType !== 'string' || !ASSETS_RESOURCE_TYPES.includes(resourceType)) {
		return undefined;
	}

	const data = response?.data as { 'atlassian:displayName'?: unknown; name?: unknown } | undefined;
	const displayName = data?.['atlassian:displayName'];
	if (typeof displayName !== 'string' || !displayName) {
		return undefined;
	}

	return {
		displayName,
		name: typeof data?.name === 'string' ? data.name : undefined,
	};
};
