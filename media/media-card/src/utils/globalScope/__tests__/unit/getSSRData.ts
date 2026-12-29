import { getKey } from '../../getKey';
import * as globalScopeModule from '../../getMediaCardSSR';
import { getSSRData } from '../../getSSRData';

const identifier = {
	id: 'some-id',
	collection: 'some-collection',
	occurrenceKey: 'some-occurence',
	mediaItemType: 'file',
} as const;

describe('getSSRData', () => {
	let getMediaCardSSR: jest.SpyInstance;

	beforeEach(() => {
		getMediaCardSSR = jest.spyOn(globalScopeModule, 'getMediaCardSSR');
	});

	afterEach(() => {
		getMediaCardSSR.mockRestore();
	});

	it('should return undefined if data is not found in global scope', () => {
		getMediaCardSSR.mockImplementationOnce(() => ({}));
		expect(getSSRData(identifier)).toBeUndefined();
	});

	it('should return the data from global scope using the proper key', () => {
		const ssrData = {
			dataURI: 'some-data-uri',
			dimensions: { width: 200, height: 300 },
		};
		getMediaCardSSR.mockImplementationOnce(() => ({
			[getKey(identifier)]: ssrData,
		}));

		expect(getSSRData(identifier)).toBe(ssrData);
	});
});
