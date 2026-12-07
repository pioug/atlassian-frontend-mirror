import { supportsUploadFeature } from '../../../api/supportsUploadFeature';
import type { EmojiProvider } from '../../../types';

const uploadMethods = () => ({
	isUploadSupported: jest.fn(() => Promise.resolve(true)),
	uploadCustomEmoji: jest.fn(),
	prepareForUpload: jest.fn(() => Promise.resolve()),
});

const asProvider = (provider: object): EmojiProvider => provider as EmojiProvider;

describe('supportsUploadFeature', () => {
	it('is true when the provider implements every upload method', () => {
		expect(supportsUploadFeature(asProvider(uploadMethods()))).toBe(true);
	});

	it('is false for a provider with no upload methods', () => {
		expect(supportsUploadFeature(asProvider({ findByShortName: jest.fn() }))).toBe(false);
	});

	it.each(['isUploadSupported', 'uploadCustomEmoji', 'prepareForUpload'] as const)(
		'is false when %s is missing',
		(missingMethod) => {
			const { [missingMethod]: _omitted, ...provider } = uploadMethods();

			expect(supportsUploadFeature(asProvider(provider))).toBe(false);
		},
	);

	it.each(['isUploadSupported', 'uploadCustomEmoji', 'prepareForUpload'] as const)(
		'is false when %s is explicitly undefined',
		(missingMethod) => {
			const provider = { ...uploadMethods(), [missingMethod]: undefined };

			expect(supportsUploadFeature(asProvider(provider))).toBe(false);
		},
	);

	it('does not call any of the upload methods while checking', () => {
		const provider = uploadMethods();

		supportsUploadFeature(asProvider(provider));

		expect(provider.isUploadSupported).not.toHaveBeenCalled();
		expect(provider.uploadCustomEmoji).not.toHaveBeenCalled();
		expect(provider.prepareForUpload).not.toHaveBeenCalled();
	});

	it('is true for methods inherited from a class prototype', () => {
		class UploadingProvider {
			isUploadSupported() {
				return Promise.resolve(false);
			}
			uploadCustomEmoji() {
				return Promise.resolve(undefined);
			}
			prepareForUpload() {
				return Promise.resolve();
			}
		}

		expect(supportsUploadFeature(asProvider(new UploadingProvider()))).toBe(true);
	});
});
