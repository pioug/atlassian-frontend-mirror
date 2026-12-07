import { BrowserCacheStrategy } from '../../../../api/media/BrowserCacheStrategy';
import type MediaImageLoader from '../../../../api/media/MediaImageLoader';
import type { EmojiDescription } from '../../../../types';
import { isPromise } from '../../../../util/is-promise';

const mediaPath = 'https://media.example.com/file/abc/image';
const altMediaPath = 'https://media.example.com/file/abc-alt/image';

const mediaEmoji: EmojiDescription = {
	id: 'media-emoji',
	shortName: ':media:',
	type: 'SITE',
	category: 'CUSTOM',
	searchable: true,
	representation: { mediaPath, width: 24, height: 24 },
	altRepresentation: { mediaPath: altMediaPath, width: 48, height: 48 },
};

const imageEmoji: EmojiDescription = {
	id: 'image-emoji',
	shortName: ':image:',
	type: 'ATLASSIAN',
	category: 'ATLASSIAN',
	searchable: true,
	representation: { imagePath: 'https://emoji.example.com/image.png', width: 24, height: 24 },
};

const createLoader = () => {
	const loadMediaImage = jest.fn<Promise<string>, [string]>().mockResolvedValue('data:;base64,');
	return {
		loadMediaImage,
		loader: { loadMediaImage } as unknown as MediaImageLoader,
	};
};

describe('BrowserCacheStrategy', () => {
	describe('#optimisticRendering', () => {
		it('always renders optimistically', () => {
			const { loader } = createLoader();

			expect(new BrowserCacheStrategy(loader).optimisticRendering()).toBe(true);
		});
	});

	describe('#loadEmoji', () => {
		it('returns a non-media emoji synchronously without loading anything', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);

			expect(strategy.loadEmoji(imageEmoji)).toBe(imageEmoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('returns the emoji synchronously when the representation is missing', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			const emoji: EmojiDescription = { ...imageEmoji, representation: undefined };

			expect(strategy.loadEmoji(emoji)).toBe(emoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('loads the media image and resolves the original emoji when it is not cached', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);

			const result = strategy.loadEmoji(mediaEmoji);

			expect(isPromise(result)).toBe(true);
			await expect(result).resolves.toBe(mediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(mediaPath);
		});

		it('returns the emoji synchronously without reloading once the media path is cached', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			await strategy.loadEmoji(mediaEmoji);

			const cached = strategy.loadEmoji(mediaEmoji);

			expect(cached).toBe(mediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('returns whichever emoji was requested when another emoji shares a cached media path', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			const otherEmoji: EmojiDescription = { ...mediaEmoji, id: 'other', category: 'FREQUENT' };
			await strategy.loadEmoji(mediaEmoji);

			expect(strategy.loadEmoji(otherEmoji)).toBe(otherEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('resolves undefined when the media image fails to load', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValue(new Error('load failed'));
			const strategy = new BrowserCacheStrategy(loader);

			await expect(strategy.loadEmoji(mediaEmoji)).resolves.toBeUndefined();
		});

		it('does not cache a media path that failed to load, so a later call retries', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValueOnce(new Error('load failed'));
			const strategy = new BrowserCacheStrategy(loader);
			await strategy.loadEmoji(mediaEmoji);

			const retry = strategy.loadEmoji(mediaEmoji);

			expect(isPromise(retry)).toBe(true);
			await expect(retry).resolves.toBe(mediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('loads the alt representation media path when useAlt is true', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);

			await expect(strategy.loadEmoji(mediaEmoji, true)).resolves.toBe(mediaEmoji);

			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(altMediaPath);
		});

		it('caches the representation and alt representation media paths independently', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			await strategy.loadEmoji(mediaEmoji);

			const altResult = strategy.loadEmoji(mediaEmoji, true);

			expect(isPromise(altResult)).toBe(true);
			await altResult;
			expect(loadMediaImage).toHaveBeenNthCalledWith(1, mediaPath);
			expect(loadMediaImage).toHaveBeenNthCalledWith(2, altMediaPath);
			expect(strategy.loadEmoji(mediaEmoji)).toBe(mediaEmoji);
			expect(strategy.loadEmoji(mediaEmoji, true)).toBe(mediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('returns the emoji synchronously when useAlt is true and there is no media alt representation', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			const emoji: EmojiDescription = { ...mediaEmoji, altRepresentation: undefined };

			expect(strategy.loadEmoji(emoji, true)).toBe(emoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});
	});

	describe('#supported', () => {
		class FakeImage {
			src?: string;
			listeners: Map<string, () => void> = new Map();
			addEventListener(type: string, callback: () => void) {
				this.listeners.set(type, callback);
			}
		}

		let fakeImage: FakeImage;
		let imageSpy: jest.SpyInstance;

		const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

		beforeEach(() => {
			fakeImage = new FakeImage();
			imageSpy = jest
				.spyOn(window, 'Image')
				.mockImplementation(() => fakeImage as unknown as HTMLImageElement);
		});

		afterEach(() => {
			imageSpy.mockRestore();
			delete (document as any).documentMode;
			delete (window as any).StyleMedia;
		});

		it('resolves true when the image can be loaded from the browser cache', async () => {
			const { loader, loadMediaImage } = createLoader();

			const supported = BrowserCacheStrategy.supported(mediaPath, loader);
			await flushPromises();
			fakeImage.listeners.get('load')!();

			await expect(supported).resolves.toBe(true);
			expect(loadMediaImage).toHaveBeenCalledWith(mediaPath);
			expect(fakeImage.src).toEqual(mediaPath);
		});

		it('resolves false when the image fails to load from the browser cache', async () => {
			const { loader } = createLoader();

			const supported = BrowserCacheStrategy.supported(mediaPath, loader);
			await flushPromises();
			fakeImage.listeners.get('error')!();

			await expect(supported).resolves.toBe(false);
			expect(fakeImage.src).toEqual(mediaPath);
		});

		it('does not create an image until the media image has been loaded', async () => {
			const { loader, loadMediaImage } = createLoader();
			let resolveLoad: (dataURL: string) => void = () => {};
			loadMediaImage.mockReturnValue(
				new Promise<string>((resolve) => {
					resolveLoad = resolve;
				}),
			);

			const supported = BrowserCacheStrategy.supported(mediaPath, loader);
			await flushPromises();
			expect(imageSpy).not.toHaveBeenCalled();

			resolveLoad('data:;base64,');
			await flushPromises();
			expect(imageSpy).toHaveBeenCalledTimes(1);
			fakeImage.listeners.get('load')!();
			await expect(supported).resolves.toBe(true);
		});

		it('resolves false when the media image cannot be loaded', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValue(new Error('load failed'));

			await expect(BrowserCacheStrategy.supported(mediaPath, loader)).resolves.toBe(false);
			expect(imageSpy).not.toHaveBeenCalled();
		});

		it('resolves false when creating the image throws', async () => {
			const { loader } = createLoader();
			imageSpy.mockImplementation(() => {
				throw new Error('doh');
			});

			await expect(BrowserCacheStrategy.supported(mediaPath, loader)).resolves.toBe(false);
		});

		it('resolves false without loading anything in Internet Explorer', async () => {
			const { loader, loadMediaImage } = createLoader();
			(document as any).documentMode = 11;

			await expect(BrowserCacheStrategy.supported(mediaPath, loader)).resolves.toBe(false);
			expect(loadMediaImage).not.toHaveBeenCalled();
			expect(imageSpy).not.toHaveBeenCalled();
		});

		it('resolves false without loading anything in legacy Edge', async () => {
			const { loader, loadMediaImage } = createLoader();
			(window as any).StyleMedia = {};

			await expect(BrowserCacheStrategy.supported(mediaPath, loader)).resolves.toBe(false);
			expect(loadMediaImage).not.toHaveBeenCalled();
			expect(imageSpy).not.toHaveBeenCalled();
		});
	});
});
