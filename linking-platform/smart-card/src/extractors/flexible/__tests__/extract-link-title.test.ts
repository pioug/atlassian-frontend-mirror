import type { SmartLinkResponse } from '@atlaskit/linking-types/smart-link';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { SmartLinkStatus } from '../../../constants';
import { mocks } from '../../../utils/mocks';
import {
	TEST_DOCUMENT,
	TEST_NAME,
	TEST_RESOLVED_META_DATA,
	TEST_RESPONSE,
	TEST_URL,
} from '../../common/__mocks__/jsonld';
import extractLinkTitle from '../extract-link-title';

describe('extractLinkTitle', () => {
	const propUrl = 'https://props-url';
	const onClick = jest.fn();

	it('should return link title data', () => {
		const data = extractLinkTitle(SmartLinkStatus.Resolved, propUrl, TEST_RESPONSE, onClick);
		expect(data).toEqual({ onClick, text: TEST_NAME, url: TEST_URL });
	});

	it('should return url as text if name is not available', () => {
		const data = extractLinkTitle(
			SmartLinkStatus.Resolved,
			propUrl,
			{ data: { ...TEST_DOCUMENT, name: undefined }, meta: TEST_RESOLVED_META_DATA },
			onClick,
		);
		expect(data?.text).toEqual(TEST_DOCUMENT.url);
	});

	it('should return prop url if response url is not available', () => {
		const data = extractLinkTitle(
			SmartLinkStatus.Resolved,
			propUrl,
			{ data: { ...TEST_DOCUMENT, url: undefined }, meta: TEST_RESOLVED_META_DATA },
			onClick,
		);
		expect(data?.url).toEqual(propUrl);
	});

	it('should return prop url for both text and url if response name and url is not available', () => {
		const data = extractLinkTitle(
			SmartLinkStatus.Resolved,
			propUrl,
			{
				data: { ...TEST_DOCUMENT, name: undefined, url: undefined },
				meta: TEST_RESOLVED_META_DATA,
			},
			onClick,
		);
		expect(data?.text).toEqual(propUrl);
		expect(data?.url).toEqual(propUrl);
	});

	it('should return prop url for both text and url if data is not available', () => {
		// @ts-ignore For testing purpose
		const data = extractLinkTitle(SmartLinkStatus.Resolved, propUrl, {}, onClick);
		expect(data).toEqual({ onClick, text: propUrl, url: propUrl });
	});

	it('should return prop url for both text and url if response is not defined', () => {
		const data = extractLinkTitle(SmartLinkStatus.Resolved, propUrl, undefined, onClick);
		expect(data).toEqual({ onClick, text: propUrl, url: propUrl });
	});

	it.each([
		SmartLinkStatus.Errored,
		SmartLinkStatus.Fallback,
		SmartLinkStatus.Forbidden,
		SmartLinkStatus.NotFound,
		SmartLinkStatus.Resolving,
		SmartLinkStatus.Unauthorized,
	])('should return prop url if status is not resolved', (status) => {
		const data = extractLinkTitle(status, propUrl, TEST_RESPONSE, onClick);
		expect(data?.url).toEqual(propUrl);
	});

	describe('with entity', () => {
		const entityText = 'I love cheese'; // mocks.entityDataSuccess.entityData?.displayName
		const entityUrl = 'https://some.url'; // mocks.entityDataSuccess.entityData?.url

		it('should return link title data', () => {
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				mocks.entityDataSuccess,
				onClick,
			);
			expect(data).toEqual({ onClick, text: entityText, url: entityUrl });
		});

		it('should return url as text if name is not available', () => {
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				{
					...mocks.entityDataSuccess,
					entityData: { ...mocks.entityDataSuccess.entityData, displayName: undefined },
				} as unknown as SmartLinkResponse,
				onClick,
			);
			expect(data?.text).toEqual(entityUrl);
		});

		it('should return prop url if response url is not available', () => {
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				{
					...mocks.entityDataSuccess,
					entityData: { ...mocks.entityDataSuccess.entityData, url: undefined },
				} as unknown as SmartLinkResponse,
				onClick,
			);
			expect(data?.url).toEqual(propUrl);
		});

		it('should return prop url for both text and url if response name and url is not available', () => {
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				{
					...mocks.entityDataSuccess,
					entityData: {
						...mocks.entityDataSuccess.entityData,
						displayName: undefined,
						url: undefined,
					},
				} as unknown as SmartLinkResponse,
				onClick,
			);
			expect(data).toEqual({ onClick, text: propUrl, url: propUrl });
		});

		it('should return prop url for both text and url if response is not defined', () => {
			const data = extractLinkTitle(SmartLinkStatus.Resolved, propUrl, undefined, onClick);
			expect(data).toEqual({ onClick, text: propUrl, url: propUrl });
		});

		it.each([
			SmartLinkStatus.Errored,
			SmartLinkStatus.Fallback,
			SmartLinkStatus.Forbidden,
			SmartLinkStatus.NotFound,
			SmartLinkStatus.Resolving,
			SmartLinkStatus.Unauthorized,
		])('should return prop url if status is not resolved', (status) => {
			const data = extractLinkTitle(status, propUrl, mocks.entityDataSuccess, onClick);
			expect(data?.url).toEqual(propUrl);
		});
	});

	describe('Assets name', () => {
		const assetsUrl = 'https://example.atlassian.net/jira/assets/object-schema/1?typeId=9';
		const createAssetsResponse = ({
			displayName = 'Hardware',
			resourceType = 'objectType',
		}: { displayName?: string; resourceType?: string } = {}) =>
			({
				meta: { access: 'granted', resourceType, visibility: 'restricted' },
				data: {
					'@context': {
						'@vocab': 'https://www.w3.org/ns/activitystreams#',
						atlassian: 'https://schema.atlassian.com/ns/vocabulary#',
						schema: 'http://schema.org/',
					},
					'@type': ['Object', 'atlassian:Type'],
					'atlassian:displayName': displayName,
					name: 'a_hardware',
					url: assetsUrl,
				},
			}) as unknown as SmartLinkResponse;

		it('should return the original name with the display name as text when the gate is on', () => {
			passGate('assets_smart_link_fe_display_name');
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				createAssetsResponse(),
				onClick,
			);
			expect(data).toEqual({ assetsName: 'a_hardware', onClick, text: 'Hardware', url: assetsUrl });
		});

		it('should not return the original name when the gate is off', () => {
			failGate('assets_smart_link_fe_display_name');
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				createAssetsResponse(),
				onClick,
			);
			expect(data).toEqual({ onClick, text: 'a_hardware', url: assetsUrl });
		});

		it('should not return the original name for links with other resource types', () => {
			passGate('assets_smart_link_fe_display_name');
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				createAssetsResponse({ resourceType: 'issue' }),
				onClick,
			);
			expect(data).not.toHaveProperty('assetsName');
		});

		it('should not return the original name when it matches the display name', () => {
			passGate('assets_smart_link_fe_display_name');
			const data = extractLinkTitle(
				SmartLinkStatus.Resolved,
				propUrl,
				createAssetsResponse({ displayName: 'a_hardware' }),
				onClick,
			);
			expect(data).not.toHaveProperty('assetsName');
		});
	});
});
