import { maxImageCached, maxImageSize } from '../../../../api/media/MediaEmojiCache';
import type MediaImageLoader from '../../../../api/media/MediaImageLoader';
import { MemoryCacheStrategy } from '../../../../api/media/MemoryCacheStrategy';
import type { EmojiDescription } from '../../../../types';
import { isPromise } from '../../../../util/is-promise';

const mediaPath = 'https://media.example.com/file/abc/image';
const altMediaPath = 'https://media.example.com/file/abc-alt/image';
const dataURL = 'data:image/png;base64,Y2hlZXNl';
const altDataURL = 'data:image/png;base64,YWx0';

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

// Loaded via the representation: the data URL replaces the representation's media path,
// and the alt representation falls back to its original url as an image.
const loadedEmoji: EmojiDescription = {
	...mediaEmoji,
	representation: { imagePath: dataURL, width: 24, height: 24 },
	altRepresentation: { imagePath: altMediaPath, width: 48, height: 48 },
};

// Loaded via the alt representation: the data URL replaces the alt representation's media path.
const loadedAltEmoji: EmojiDescription = {
	...mediaEmoji,
	representation: { imagePath: mediaPath, width: 24, height: 24 },
	altRepresentation: { imagePath: altDataURL, width: 48, height: 48 },
};

const emojiWithPath = (path: string): EmojiDescription => ({
	...mediaEmoji,
	altRepresentation: undefined,
	representation: { mediaPath: path, width: 24, height: 24 },
});

const createLoader = () => {
	const loadMediaImage = jest.fn<Promise<string>, [string]>().mockResolvedValue(dataURL);
	return {
		loadMediaImage,
		loader: { loadMediaImage } as unknown as MediaImageLoader,
	};
};

describe('MemoryCacheStrategy', () => {
	describe('#optimisticRendering', () => {
		it('never renders optimistically', () => {
			const { loader } = createLoader();

			expect(new MemoryCacheStrategy(loader).optimisticRendering()).toBe(false);
		});
	});

	describe('#loadEmoji', () => {
		it('returns a non-media emoji synchronously without loading anything', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);

			expect(strategy.loadEmoji(imageEmoji)).toBe(imageEmoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('returns the emoji synchronously when the representation is missing', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const emoji: EmojiDescription = { ...imageEmoji, representation: undefined };

			expect(strategy.loadEmoji(emoji)).toBe(emoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('loads the media image and resolves an image emoji using the data URL', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);

			const result = strategy.loadEmoji(mediaEmoji);

			expect(isPromise(result)).toBe(true);
			await expect(result).resolves.toEqual(loadedEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(mediaPath);
		});

		it('does not mutate the supplied emoji', async () => {
			const { loader } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const emoji: EmojiDescription = JSON.parse(JSON.stringify(mediaEmoji));

			await strategy.loadEmoji(emoji);

			expect(emoji).toEqual(mediaEmoji);
		});

		it('returns the loaded emoji synchronously from the cache without reloading', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(mediaEmoji);

			const cached = strategy.loadEmoji(mediaEmoji);

			expect(isPromise(cached)).toBe(false);
			expect(cached).toEqual(loadedEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('converts whichever emoji was requested when another emoji shares a cached media path', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const otherEmoji: EmojiDescription = { ...mediaEmoji, id: 'other', category: 'FREQUENT' };
			await strategy.loadEmoji(mediaEmoji);

			expect(strategy.loadEmoji(otherEmoji)).toEqual({
				...loadedEmoji,
				id: 'other',
				category: 'FREQUENT',
			});
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('resolves undefined when the media image fails to load', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValue(new Error('load failed'));
			const strategy = new MemoryCacheStrategy(loader);

			await expect(strategy.loadEmoji(mediaEmoji)).resolves.toBeUndefined();
		});

		it('does not cache a failed load, so a later call retries', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValueOnce(new Error('load failed'));
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(mediaEmoji);

			const retry = strategy.loadEmoji(mediaEmoji);

			expect(isPromise(retry)).toBe(true);
			await expect(retry).resolves.toEqual(loadedEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('loads the alt representation and sets the data URL on it when useAlt is true', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockResolvedValue(altDataURL);
			const strategy = new MemoryCacheStrategy(loader);

			await expect(strategy.loadEmoji(mediaEmoji, true)).resolves.toEqual(loadedAltEmoji);

			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(altMediaPath);
		});

		it('caches the representation and alt representation independently', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockImplementation((path) =>
				Promise.resolve(path === altMediaPath ? altDataURL : dataURL),
			);
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(mediaEmoji);
			await strategy.loadEmoji(mediaEmoji, true);

			expect(loadMediaImage).toHaveBeenCalledTimes(2);
			expect(strategy.loadEmoji(mediaEmoji)).toEqual(loadedEmoji);
			expect(strategy.loadEmoji(mediaEmoji, true)).toEqual(loadedAltEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('returns the emoji synchronously when useAlt is true and there is no media alt representation', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const emoji: EmojiDescription = { ...mediaEmoji, altRepresentation: undefined };

			expect(strategy.loadEmoji(emoji, true)).toBe(emoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('caches an image whose data URL is exactly the maximum size', async () => {
			const { loader, loadMediaImage } = createLoader();
			const maxSizeDataURL = 'd'.repeat(maxImageSize);
			loadMediaImage.mockResolvedValue(maxSizeDataURL);
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(mediaEmoji);

			const cached = strategy.loadEmoji(mediaEmoji);

			expect(isPromise(cached)).toBe(false);
			expect((cached as EmojiDescription).representation).toEqual({
				imagePath: maxSizeDataURL,
				width: 24,
				height: 24,
			});
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('returns but does not cache an image whose data URL is larger than the maximum size', async () => {
			const { loader, loadMediaImage } = createLoader();
			const tooLargeDataURL = 'd'.repeat(maxImageSize + 1);
			loadMediaImage.mockResolvedValue(tooLargeDataURL);
			const strategy = new MemoryCacheStrategy(loader);

			const first = await strategy.loadEmoji(mediaEmoji);
			expect(first!.representation).toEqual({ imagePath: tooLargeDataURL, width: 24, height: 24 });

			const second = strategy.loadEmoji(mediaEmoji);
			expect(isPromise(second)).toBe(true);
			await expect(second).resolves.toEqual(first);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('evicts the least recently used image once the maximum number of images is cached', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const pathFor = (index: number) => `${mediaPath}/${index}`;

			for (let i = 0; i < maxImageCached; i++) {
				await strategy.loadEmoji(emojiWithPath(pathFor(i)));
			}
			expect(loadMediaImage).toHaveBeenCalledTimes(maxImageCached);

			// Cache is full: the newest entry is still served from the cache
			expect(isPromise(strategy.loadEmoji(emojiWithPath(pathFor(maxImageCached - 1))))).toBe(false);

			// One more entry pushes out the oldest entry
			await strategy.loadEmoji(emojiWithPath(pathFor(maxImageCached)));
			expect(loadMediaImage).toHaveBeenCalledTimes(maxImageCached + 1);

			expect(isPromise(strategy.loadEmoji(emojiWithPath(pathFor(1))))).toBe(false);
			const evicted = strategy.loadEmoji(emojiWithPath(pathFor(0)));
			expect(isPromise(evicted)).toBe(true);
			await evicted;
			expect(loadMediaImage).toHaveBeenCalledTimes(maxImageCached + 2);
			expect(loadMediaImage).toHaveBeenLastCalledWith(pathFor(0));
		});
	});
});
