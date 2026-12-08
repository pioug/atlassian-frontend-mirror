import type { SmartLinkResponse } from '@atlaskit/linking-types/smart-link';

import { extractSmartLinkAssetsDisplayName } from '../extract-smart-link-assets-display-name';

const createResponse = (
	resourceType: string | undefined,
	data: Record<string, unknown>,
): SmartLinkResponse =>
	({
		meta: { access: 'granted', resourceType, visibility: 'restricted' },
		data: { '@type': ['Object', 'atlassian:Type'], ...data },
	}) as unknown as SmartLinkResponse;

describe('extractSmartLinkAssetsDisplayName', () => {
	it.each(['objectType', 'schema'])(
		'returns the display name and name for an Assets %s link',
		(resourceType) => {
			const response = createResponse(resourceType, {
				'atlassian:displayName': 'Hardware',
				name: 'a_hardware',
			});

			expect(extractSmartLinkAssetsDisplayName(response)).toEqual({
				displayName: 'Hardware',
				name: 'a_hardware',
			});
		},
	);

	it.each([
		['another resource type', 'issue'],
		['no resource type', undefined],
	])('returns undefined for links with %s', (_, resourceType) => {
		const response = createResponse(resourceType, {
			'atlassian:displayName': 'Hardware',
			name: 'a_hardware',
		});

		expect(extractSmartLinkAssetsDisplayName(response)).toBeUndefined();
	});

	it.each([
		['missing', undefined],
		['empty', ''],
		['not a string', 42],
	])('returns undefined when the display name is %s', (_, displayName) => {
		const response = createResponse('objectType', {
			'atlassian:displayName': displayName,
			name: 'a_hardware',
		});

		expect(extractSmartLinkAssetsDisplayName(response)).toBeUndefined();
	});

	it('returns undefined when there is no response', () => {
		expect(extractSmartLinkAssetsDisplayName(undefined)).toBeUndefined();
	});
});
