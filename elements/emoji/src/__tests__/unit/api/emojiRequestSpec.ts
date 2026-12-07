import { utils as serviceUtils } from '@atlaskit/util-service-support/constants';

import { emojiRequest } from '../../../api/emojiRequest';
import type { EmojiLoaderConfig } from '../../../api/EmojiUtils';
import type { EmojiServiceResponse } from '../../../types';

jest.mock('@atlaskit/util-service-support/constants', () => ({
	utils: {
		requestService: jest.fn(),
	},
}));

const mockRequestService = jest.mocked(serviceUtils.requestService);

const serviceResponse: EmojiServiceResponse = {
	emojis: [],
	meta: {},
};

describe('emojiRequest', () => {
	const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');

	const setDevicePixelRatio = (value: number) => {
		Object.defineProperty(window, 'devicePixelRatio', {
			configurable: true,
			writable: true,
			value,
		});
	};

	beforeEach(() => {
		mockRequestService.mockReset();
		mockRequestService.mockResolvedValue(serviceResponse);
	});

	afterEach(() => {
		if (originalDescriptor) {
			Object.defineProperty(window, 'devicePixelRatio', originalDescriptor);
		} else {
			delete (window as { devicePixelRatio?: number }).devicePixelRatio;
		}
	});

	it('resolves with the response from the emoji service', async () => {
		await expect(emojiRequest({ url: 'https://emoji.example.com/' })).resolves.toBe(
			serviceResponse,
		);
		expect(mockRequestService).toHaveBeenCalledTimes(1);
	});

	it('rejects when the emoji service request fails', async () => {
		const error = new Error('service unavailable');
		mockRequestService.mockRejectedValue(error);

		await expect(emojiRequest({ url: 'https://emoji.example.com/' })).rejects.toBe(error);
	});

	describe('service config', () => {
		it('passes the provider config through without the getRatio function', async () => {
			const securityProvider = () => ({ headers: { Authorization: 'Bearer token' } });
			const refreshedSecurityProvider = () => Promise.resolve({ headers: {} });
			const provider: EmojiLoaderConfig = {
				url: 'https://emoji.example.com/',
				securityProvider,
				refreshedSecurityProvider,
				getRatio: () => 1,
			};

			await emojiRequest(provider);

			expect(mockRequestService.mock.calls[0][0]).toEqual({
				url: 'https://emoji.example.com/',
				securityProvider,
				refreshedSecurityProvider,
			});
			expect(mockRequestService.mock.calls[0][0]).not.toHaveProperty('getRatio');
		});
	});

	describe('scale query params', () => {
		it('only requests the altScale when getRatio reports a standard display', async () => {
			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 1 });

			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: { altScale: 'XXXHDPI', preferredRepresentation: 'IMAGE' },
			});
		});

		it('requests the high resolution scale when getRatio reports a retina display', async () => {
			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 2 });

			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: {
					scale: 'XXXHDPI',
					altScale: 'XXXHDPI',
					preferredRepresentation: 'IMAGE',
				},
			});
		});

		it('falls back to the device pixel ratio of a retina display when no getRatio is supplied', async () => {
			setDevicePixelRatio(2);

			await emojiRequest({ url: 'https://emoji.example.com/' });

			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: {
					scale: 'XXXHDPI',
					altScale: 'XXXHDPI',
					preferredRepresentation: 'IMAGE',
				},
			});
		});

		it('falls back to the device pixel ratio of a standard display when no getRatio is supplied', async () => {
			setDevicePixelRatio(1);

			await emojiRequest({ url: 'https://emoji.example.com/' });

			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: { altScale: 'XXXHDPI', preferredRepresentation: 'IMAGE' },
			});
		});

		it('prefers the supplied getRatio over the device pixel ratio', async () => {
			setDevicePixelRatio(2);

			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 1 });

			expect(mockRequestService.mock.calls[0][1]?.queryParams).not.toHaveProperty('scale');
		});
	});

	describe('request options', () => {
		it('merges the supplied query params with the scale and representation params', async () => {
			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 2 },
				{ queryParams: { maxVersion: 2 } },
			);

			expect(mockRequestService.mock.calls[0][1]?.queryParams).toEqual({
				scale: 'XXXHDPI',
				altScale: 'XXXHDPI',
				maxVersion: 2,
				preferredRepresentation: 'IMAGE',
			});
		});

		it('lets the supplied query params override the calculated scale', async () => {
			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 2 },
				{ queryParams: { scale: 'MDPI', altScale: 'XHDPI' } },
			);

			expect(mockRequestService.mock.calls[0][1]?.queryParams).toEqual({
				scale: 'MDPI',
				altScale: 'XHDPI',
				preferredRepresentation: 'IMAGE',
			});
		});

		it('always requests the IMAGE representation, even when the caller asks for another', async () => {
			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 1 },
				{ queryParams: { preferredRepresentation: 'SPRITE' } },
			);

			expect(mockRequestService.mock.calls[0][1]?.queryParams).toEqual({
				altScale: 'XXXHDPI',
				preferredRepresentation: 'IMAGE',
			});
		});

		it('passes the other request options through untouched', async () => {
			const requestInit = { method: 'POST', headers: { 'X-Custom': 'value' } };

			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 1 },
				{ path: 'site', requestInit, ignoreResponsePayload: true },
			);

			expect(mockRequestService.mock.calls[0][1]).toEqual({
				path: 'site',
				requestInit,
				ignoreResponsePayload: true,
				queryParams: { altScale: 'XXXHDPI', preferredRepresentation: 'IMAGE' },
			});
		});

		it('does not modify the options object it was given', async () => {
			const options = { path: 'site', queryParams: { maxVersion: 2 } };

			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 2 }, options);

			expect(options).toEqual({ path: 'site', queryParams: { maxVersion: 2 } });
		});
	});
});
