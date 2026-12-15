import { waitFor } from '@testing-library/react';
import * as sinon from 'sinon';

import { BrowserCacheStrategy } from '../../../../api/media/BrowserCacheStrategy';
import { getRequiredRepresentation } from '../../../../api/media/getRequiredRepresentation';
import type { EmojiCacheStrategy } from '../../../../api/media/MediaEmojiCache';
import MediaEmojiCache, {
	maxImageCached,
	maxImageSize,
} from '../../../../api/media/MediaEmojiCache';
import MediaImageLoader from '../../../../api/media/MediaImageLoader';
import { MemoryCacheStrategy } from '../../../../api/media/MemoryCacheStrategy';
import type TokenManager from '../../../../api/media/TokenManager';
import type { EmojiDescription, EmojiDescriptionWithVariations } from '../../../../types';
import { frequentCategory } from '../../../../util/constants';
import { isPromise } from '../../../../util/is-promise';
import {
	createTokenManager,
	imageEmoji,
	loadedAltMediaEmoji,
	loadedMediaEmoji,
	mediaEmoji,
	mediaEmojiImagePath,
} from '../../_test-data';

const restoreStub = (stub: any) => {
	if (stub.restore) {
		stub.restore();
	}
};

class MockMediaImageLoader extends MediaImageLoader {
	reject: boolean = false;
	constructor() {
		super(createTokenManager());
	}

	loadMediaImage(_url: string): Promise<string> {
		if (this.reject) {
			return Promise.reject('Bad times');
		}
		return Promise.resolve(`data:;base64,`);
	}
}

const mediaPath = 'https://media.example.com/file/abc/image';
const altMediaPath = 'https://media.example.com/file/abc-alt/image';

const strategyMediaEmoji: EmojiDescription = {
	id: 'media-emoji',
	shortName: ':media:',
	type: 'SITE',
	category: 'CUSTOM',
	searchable: true,
	representation: { mediaPath, width: 24, height: 24 },
	altRepresentation: { mediaPath: altMediaPath, width: 48, height: 48 },
};

const strategyImageEmoji: EmojiDescription = {
	id: 'image-emoji',
	shortName: ':image:',
	type: 'ATLASSIAN',
	category: 'ATLASSIAN',
	searchable: true,
	representation: { imagePath: 'https://emoji.example.com/image.png', width: 24, height: 24 },
};

type StubbedLoader = {
	loader: MediaImageLoader;
	loadMediaImage: jest.Mock<Promise<string>, [string]>;
};

const createStubbedLoader = (resolvedDataURL: string): StubbedLoader => {
	const loadMediaImage = jest.fn<Promise<string>, [string]>().mockResolvedValue(resolvedDataURL);
	return {
		loadMediaImage,
		loader: { loadMediaImage } as unknown as MediaImageLoader,
	};
};

describe('MediaEmojiCache', () => {
	class TestMediaEmojiCache extends MediaEmojiCache {
		constructor(tokenManager?: TokenManager) {
			super(tokenManager || createTokenManager());
		}

		callGetCache(url: string): EmojiCacheStrategy | Promise<EmojiCacheStrategy> {
			return this.getCache(url);
		}
	}

	afterEach(() => {
		restoreStub(BrowserCacheStrategy.supported);
		restoreStub(BrowserCacheStrategy.prototype.loadEmoji);
		restoreStub(BrowserCacheStrategy.prototype.optimisticRendering);
		restoreStub(MemoryCacheStrategy.prototype.loadEmoji);
		restoreStub(MemoryCacheStrategy.prototype.optimisticRendering);
	});

	describe('#getCache', () => {
		it('init - use BrowserCacheStrategy', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();
			const cacheStrategy = cache.callGetCache(mediaEmojiImagePath);
			if (isPromise(cacheStrategy)) {
				return cacheStrategy.then((implCache) => {
					expect(implCache instanceof BrowserCacheStrategy).toEqual(true);
				});
			}
			expect(false).toEqual(true);
			return;
		});

		it('init - use MemoryCacheStrategy', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(false));
			const cache = new TestMediaEmojiCache();
			const cacheStrategy = cache.callGetCache(mediaEmojiImagePath);
			if (isPromise(cacheStrategy)) {
				return cacheStrategy.then((implCache) => {
					expect(implCache instanceof MemoryCacheStrategy).toEqual(true);
				});
			}
			expect(false).toEqual(true);
			return;
		});

		it('cache initialised - returns cache not promise', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();
			const cacheStrategy = cache.callGetCache(mediaEmojiImagePath);
			if (isPromise(cacheStrategy)) {
				return cacheStrategy.then((implCache) => {
					expect(implCache instanceof BrowserCacheStrategy).toEqual(true);
					const cacheStrategy2 = cache.callGetCache(mediaEmojiImagePath);
					expect(isPromise(cacheStrategy2)).toEqual(false);
				});
			}
			expect(false).toEqual(true);
			return;
		});

		it('init - first url is bad, good second', async () => {
			const supportedError = 'damn it';
			const supportedStub = sinon.stub(BrowserCacheStrategy, 'supported');
			supportedStub.onFirstCall().returns(Promise.reject(supportedError));
			supportedStub.onSecondCall().returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();
			const cacheStrategy = cache.callGetCache(mediaEmojiImagePath);
			if (isPromise(cacheStrategy)) {
				return cacheStrategy
					.catch((err) => {
						expect(err).toEqual('Unable to initialise cache based on provided url(s)');

						const cacheStrategy2 = cache.callGetCache(mediaEmojiImagePath);
						if (isPromise(cacheStrategy)) {
							return cacheStrategy2 as Promise<EmojiCacheStrategy>;
						}
						expect(false).toEqual(true);
						return Promise.reject('unreachable');
					})
					.then((implCache) => {
						expect(implCache instanceof BrowserCacheStrategy).toEqual(true);
					});
			}
			expect(false).toEqual(true);
			return;
		});
	});

	describe('#loadEmoji', () => {
		it('image emoji - immediately returned', () => {
			const cache = new TestMediaEmojiCache();
			const loadedEmoji = cache.loadEmoji(imageEmoji);
			expect(isPromise(loadedEmoji)).toEqual(false);
			expect(loadedEmoji).toEqual(imageEmoji);
		});

		it('media emoji - before and after cache ready', async () => {
			sinon.stub(BrowserCacheStrategy.prototype, 'loadEmoji').returns(loadedMediaEmoji);
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();
			const emojiPromise = cache.loadEmoji(mediaEmoji);
			if (isPromise(emojiPromise)) {
				return emojiPromise.then((emoji) => {
					expect(emoji).toEqual(loadedMediaEmoji);
					const cachedEmoji = cache.loadEmoji(mediaEmoji);
					if (isPromise(cachedEmoji)) {
						expect(false);
						return;
					}
					expect(cachedEmoji).toEqual(loadedMediaEmoji);
				});
			}
			expect(false).toEqual(true);
			return;
		});

		it('media emoji - cache failed to load', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.reject('fail'));
			const cache = new TestMediaEmojiCache();
			const emojiPromise = cache.loadEmoji(mediaEmoji);
			if (isPromise(emojiPromise)) {
				return emojiPromise.then((emoji) => {
					expect(emoji).toEqual(undefined);
				});
			}
			expect(false).toEqual(true);
			return;
		});
	});

	describe('#optimisticRendering', () => {
		it('delegates to cache strategy', async () => {
			const optimisticRenderingStub = sinon.stub(
				BrowserCacheStrategy.prototype,
				'optimisticRendering',
			);
			optimisticRenderingStub.returns(true);
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();
			const optimisticRenderingPromise = cache.optimisticRendering(mediaEmojiImagePath);
			if (isPromise(optimisticRenderingPromise)) {
				return optimisticRenderingPromise.then((optimistic) => {
					expect(optimistic).toEqual(true);
					expect(optimisticRenderingStub.callCount).toEqual(1);
					const optimisticRendering = cache.optimisticRendering(mediaEmojiImagePath);
					if (isPromise(optimisticRendering)) {
						expect(false);
						return;
					}
					expect(optimisticRendering).toEqual(true);
					expect(optimisticRenderingStub.callCount).toEqual(2);
				});
			}
			expect(false).toEqual(true);
			return;
		});

		it('returns false if no cache strategy', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.reject('fail'));
			const cache = new TestMediaEmojiCache();
			const renderingPromise = cache.optimisticRendering(mediaEmojiImagePath);
			if (isPromise(renderingPromise)) {
				return renderingPromise.then((optimistic) => {
					expect(optimistic).toEqual(false);
				});
			}
			expect(false).toEqual(true);
			return;
		});
	});

	describe('#getCache - additional cases', () => {
		const otherMediaPath = `${mediaEmojiImagePath}-other`;

		it('shares a single initialisation between concurrent calls', async () => {
			const supportedStub = sinon
				.stub(BrowserCacheStrategy, 'supported')
				.returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			const first = cache.callGetCache(mediaEmojiImagePath);
			const second = cache.callGetCache(otherMediaPath);

			expect(isPromise(first)).toEqual(true);
			expect(second).toBe(first);
			const strategies = await Promise.all([first, second]);
			expect(strategies[0]).toBe(strategies[1]);
			expect(supportedStub.callCount).toEqual(1);
			expect(supportedStub.firstCall.args[0]).toEqual(mediaEmojiImagePath);
		});

		it('checks support using the internal MediaImageLoader', async () => {
			const supportedStub = sinon
				.stub(BrowserCacheStrategy, 'supported')
				.returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await cache.callGetCache(mediaEmojiImagePath);

			expect(supportedStub.firstCall.args[1] instanceof MediaImageLoader).toEqual(true);
		});

		it('returns the same strategy instance for every call once initialised', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(false));
			const cache = new TestMediaEmojiCache();

			const strategy = await cache.callGetCache(mediaEmojiImagePath);

			expect(cache.callGetCache(mediaEmojiImagePath)).toBe(strategy);
			expect(cache.callGetCache(otherMediaPath)).toBe(strategy);
		});

		it('does not check support again once initialised', async () => {
			const supportedStub = sinon
				.stub(BrowserCacheStrategy, 'supported')
				.returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();
			await cache.callGetCache(mediaEmojiImagePath);

			cache.callGetCache(otherMediaPath);

			expect(supportedStub.callCount).toEqual(1);
		});

		it('falls back to another waiting url when support cannot be checked with the first', async () => {
			const supportedStub = sinon.stub(BrowserCacheStrategy, 'supported');
			supportedStub.onFirstCall().returns(Promise.reject('bad url'));
			supportedStub.onSecondCall().returns(Promise.resolve(false));
			const cache = new TestMediaEmojiCache();

			const first = cache.callGetCache(mediaEmojiImagePath);
			const second = cache.callGetCache(otherMediaPath);

			const strategies = await Promise.all([first, second]);
			expect(strategies[0] instanceof MemoryCacheStrategy).toEqual(true);
			expect(strategies[1]).toBe(strategies[0]);
			expect(supportedStub.args.map((args) => args[0])).toEqual([
				mediaEmojiImagePath,
				otherMediaPath,
			]);
		});

		it('rejects when support cannot be checked with any of the waiting urls', async () => {
			const supportedStub = sinon
				.stub(BrowserCacheStrategy, 'supported')
				.returns(Promise.reject('bad url'));
			const cache = new TestMediaEmojiCache();

			const first = cache.callGetCache(mediaEmojiImagePath);
			const second = cache.callGetCache(otherMediaPath);

			await expect(first).rejects.toEqual('Unable to initialise cache based on provided url(s)');
			await expect(second).rejects.toEqual('Unable to initialise cache based on provided url(s)');
			expect(supportedStub.callCount).toEqual(2);
		});
	});

	describe('#loadEmoji - additional cases', () => {
		afterEach(() => {
			restoreStub(MediaImageLoader.prototype.loadMediaImage);
		});

		it('passes useAlt through to the cache strategy before and after the cache is ready', async () => {
			const loadEmojiStub = sinon
				.stub(BrowserCacheStrategy.prototype, 'loadEmoji')
				.returns(loadedAltMediaEmoji);
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await expect(cache.loadEmoji(mediaEmoji, true)).resolves.toEqual(loadedAltMediaEmoji);
			expect(cache.loadEmoji(mediaEmoji, true)).toEqual(loadedAltMediaEmoji);

			expect(loadEmojiStub.callCount).toEqual(2);
			expect(loadEmojiStub.firstCall.args).toEqual([mediaEmoji, true]);
			expect(loadEmojiStub.secondCall.args).toEqual([mediaEmoji, true]);
		});

		it('initialises the cache with the alt media path when useAlt is true', async () => {
			sinon.stub(BrowserCacheStrategy.prototype, 'loadEmoji').returns(loadedAltMediaEmoji);
			const supportedStub = sinon
				.stub(BrowserCacheStrategy, 'supported')
				.returns(Promise.resolve(true));
			const emoji: EmojiDescriptionWithVariations = {
				...mediaEmoji,
				altRepresentation: {
					mediaPath: `${mediaEmojiImagePath}-alt`,
					width: 48,
					height: 48,
				},
			};
			const cache = new TestMediaEmojiCache();

			await cache.loadEmoji(emoji, true);

			expect(supportedStub.callCount).toEqual(1);
			expect(supportedStub.firstCall.args[0]).toEqual(`${mediaEmojiImagePath}-alt`);
		});

		it('returns the emoji immediately when useAlt is true and there is no media alt representation', () => {
			const supportedStub = sinon
				.stub(BrowserCacheStrategy, 'supported')
				.returns(Promise.resolve(true));
			const emoji: EmojiDescriptionWithVariations = {
				...mediaEmoji,
				altRepresentation: undefined,
			};
			const cache = new TestMediaEmojiCache();

			const loadedEmoji = cache.loadEmoji(emoji, true);

			expect(isPromise(loadedEmoji)).toEqual(false);
			expect(loadedEmoji).toBe(emoji);
			expect(supportedStub.callCount).toEqual(0);
		});

		it('resolves undefined when the strategy rejects while the cache is initialising', async () => {
			sinon
				.stub(BrowserCacheStrategy.prototype, 'loadEmoji')
				.returns(Promise.reject('failed to load'));
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await expect(cache.loadEmoji(mediaEmoji)).resolves.toEqual(undefined);
		});

		it('resolves undefined when the strategy throws while the cache is initialising', async () => {
			sinon.stub(BrowserCacheStrategy.prototype, 'loadEmoji').throws(new Error('doh'));
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await expect(cache.loadEmoji(mediaEmoji)).resolves.toEqual(undefined);
		});

		it('can load an emoji again after the cache previously failed to initialise', async () => {
			sinon.stub(BrowserCacheStrategy.prototype, 'loadEmoji').returns(loadedMediaEmoji);
			const supportedStub = sinon.stub(BrowserCacheStrategy, 'supported');
			supportedStub.onFirstCall().returns(Promise.reject('fail'));
			supportedStub.onSecondCall().returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await expect(cache.loadEmoji(mediaEmoji)).resolves.toEqual(undefined);
			await expect(cache.loadEmoji(mediaEmoji)).resolves.toEqual(loadedMediaEmoji);
		});

		it('loads media through the MemoryCacheStrategy when browser caching is not supported', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(false));
			const loadMediaImageStub = sinon
				.stub(MediaImageLoader.prototype, 'loadMediaImage')
				.returns(Promise.resolve('data:;base64,'));
			const cache = new TestMediaEmojiCache();

			await expect(cache.loadEmoji(mediaEmoji)).resolves.toEqual(loadedMediaEmoji);
			// second time the image comes from the in memory cache
			expect(cache.loadEmoji(mediaEmoji)).toEqual(loadedMediaEmoji);
			expect(loadMediaImageStub.callCount).toEqual(1);
		});

		it('returns the original media emoji through the BrowserCacheStrategy when browser caching is supported', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			sinon
				.stub(MediaImageLoader.prototype, 'loadMediaImage')
				.returns(Promise.resolve('data:;base64,'));
			const cache = new TestMediaEmojiCache();

			await expect(cache.loadEmoji(mediaEmoji)).resolves.toBe(mediaEmoji);
			expect(cache.loadEmoji(mediaEmoji)).toBe(mediaEmoji);
		});
	});

	describe('#optimisticRendering - additional cases', () => {
		it('is false when the MemoryCacheStrategy is used', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(false));
			const cache = new TestMediaEmojiCache();

			await expect(cache.optimisticRendering(mediaEmojiImagePath)).resolves.toEqual(false);
			expect(cache.optimisticRendering(mediaEmojiImagePath)).toEqual(false);
		});

		it('is true when the BrowserCacheStrategy is used', async () => {
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await expect(cache.optimisticRendering(mediaEmojiImagePath)).resolves.toEqual(true);
			expect(cache.optimisticRendering(mediaEmojiImagePath)).toEqual(true);
		});

		it('initialises the cache using the supplied url', async () => {
			const supportedStub = sinon
				.stub(BrowserCacheStrategy, 'supported')
				.returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await cache.optimisticRendering(mediaEmojiImagePath);

			expect(supportedStub.callCount).toEqual(1);
			expect(supportedStub.firstCall.args[0]).toEqual(mediaEmojiImagePath);
		});

		it('resolves false when the strategy throws while the cache is initialising', async () => {
			sinon.stub(BrowserCacheStrategy.prototype, 'optimisticRendering').throws(new Error('doh'));
			sinon.stub(BrowserCacheStrategy, 'supported').returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await expect(cache.optimisticRendering(mediaEmojiImagePath)).resolves.toEqual(false);
		});

		it('can be primed again after the cache previously failed to initialise', async () => {
			const supportedStub = sinon.stub(BrowserCacheStrategy, 'supported');
			supportedStub.onFirstCall().returns(Promise.reject('fail'));
			supportedStub.onSecondCall().returns(Promise.resolve(true));
			const cache = new TestMediaEmojiCache();

			await expect(cache.optimisticRendering(mediaEmojiImagePath)).resolves.toEqual(false);
			await expect(cache.optimisticRendering(mediaEmojiImagePath)).resolves.toEqual(true);
		});
	});
});

describe('BrowserCacheStrategy', () => {
	const createLoader = (): StubbedLoader => createStubbedLoader('data:;base64,');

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

			expect(strategy.loadEmoji(strategyImageEmoji)).toBe(strategyImageEmoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('returns the emoji synchronously when the representation is missing', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			const emoji: EmojiDescription = { ...strategyImageEmoji, representation: undefined };

			expect(strategy.loadEmoji(emoji)).toBe(emoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('loads the media image and resolves the original emoji when it is not cached', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);

			const result = strategy.loadEmoji(strategyMediaEmoji);

			expect(isPromise(result)).toBe(true);
			await expect(result).resolves.toBe(strategyMediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(mediaPath);
		});

		it('returns the emoji synchronously without reloading once the media path is cached', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			await strategy.loadEmoji(strategyMediaEmoji);

			const cached = strategy.loadEmoji(strategyMediaEmoji);

			expect(cached).toBe(strategyMediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('returns whichever emoji was requested when another emoji shares a cached media path', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			const otherEmoji: EmojiDescription = {
				...strategyMediaEmoji,
				id: 'other',
				category: 'FREQUENT',
			};
			await strategy.loadEmoji(strategyMediaEmoji);

			expect(strategy.loadEmoji(otherEmoji)).toBe(otherEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('resolves undefined when the media image fails to load', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValue(new Error('load failed'));
			const strategy = new BrowserCacheStrategy(loader);

			await expect(strategy.loadEmoji(strategyMediaEmoji)).resolves.toBeUndefined();
		});

		it('does not cache a media path that failed to load, so a later call retries', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValueOnce(new Error('load failed'));
			const strategy = new BrowserCacheStrategy(loader);
			await strategy.loadEmoji(strategyMediaEmoji);

			const retry = strategy.loadEmoji(strategyMediaEmoji);

			expect(isPromise(retry)).toBe(true);
			await expect(retry).resolves.toBe(strategyMediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('loads the alt representation media path when useAlt is true', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);

			await expect(strategy.loadEmoji(strategyMediaEmoji, true)).resolves.toBe(strategyMediaEmoji);

			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(altMediaPath);
		});

		it('caches the representation and alt representation media paths independently', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			await strategy.loadEmoji(strategyMediaEmoji);

			const altResult = strategy.loadEmoji(strategyMediaEmoji, true);

			expect(isPromise(altResult)).toBe(true);
			await altResult;
			expect(loadMediaImage).toHaveBeenNthCalledWith(1, mediaPath);
			expect(loadMediaImage).toHaveBeenNthCalledWith(2, altMediaPath);
			expect(strategy.loadEmoji(strategyMediaEmoji)).toBe(strategyMediaEmoji);
			expect(strategy.loadEmoji(strategyMediaEmoji, true)).toBe(strategyMediaEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('returns the emoji synchronously when useAlt is true and there is no media alt representation', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new BrowserCacheStrategy(loader);
			const emoji: EmojiDescription = { ...strategyMediaEmoji, altRepresentation: undefined };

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
			await waitFor(() => expect(fakeImage.listeners.has('load')).toBe(true));
			fakeImage.listeners.get('load')!();

			await expect(supported).resolves.toBe(true);
			expect(loadMediaImage).toHaveBeenCalledWith(mediaPath);
			expect(fakeImage.src).toEqual(mediaPath);
		});

		it('resolves false when the image fails to load from the browser cache', async () => {
			const { loader } = createLoader();

			const supported = BrowserCacheStrategy.supported(mediaPath, loader);
			await waitFor(() => expect(fakeImage.listeners.has('error')).toBe(true));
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
			await waitFor(() => expect(loadMediaImage).toHaveBeenCalledWith(mediaPath));
			expect(imageSpy).not.toHaveBeenCalled();

			resolveLoad('data:;base64,');
			await waitFor(() => expect(fakeImage.listeners.has('load')).toBe(true));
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

	describe('using MockMediaImageLoader', () => {
		describe('#supported', () => {
			class MockImage {
				src!: string;
				listeners: Map<string, Function> = new Map();
				addEventListener(type: string, callback: Function) {
					this.listeners.set(type, callback);
				}
			}
			let imageConstructorStub: sinon.SinonStub;
			let mockImage: MockImage;
			let mockMediaImageLoader: MediaImageLoader;

			beforeEach(() => {
				mockImage = new MockImage();
				mockMediaImageLoader = new MockMediaImageLoader();
				imageConstructorStub = sinon.stub(window, 'Image' as any).returns(mockImage);
			});

			afterEach(() => {
				restoreStub(Image);
			});

			it('image loaded', () => {
				const promise = BrowserCacheStrategy.supported('cheese', mockMediaImageLoader).then(
					(supported) => {
						expect(supported).toEqual(true);
						expect(mockImage.src).toEqual('cheese');
					},
				);
				return waitFor(() => expect(mockImage.listeners.get('load')).toBeDefined()).then(() => {
					mockImage.listeners.get('load')!();
					return promise;
				});
			});

			it('image load error', () => {
				const promise = BrowserCacheStrategy.supported('cheese', mockMediaImageLoader).then(
					(supported) => {
						expect(supported).toEqual(false);
						expect(mockImage.src).toEqual('cheese');
					},
				);
				return waitFor(() => expect(mockImage.listeners.get('error')).toBeDefined()).then(() => {
					mockImage.listeners.get('error')!();
					return promise;
				});
			});

			it('exception loading image', () => {
				restoreStub(imageConstructorStub);
				imageConstructorStub = sinon.stub(window, 'Image' as any).throws(new Error('doh'));
				return BrowserCacheStrategy.supported('cheese', mockMediaImageLoader).then((supported) => {
					expect(supported).toEqual(false);
					expect(mockImage.src).toEqual(undefined);
					expect(mockImage.listeners.size).toEqual(0);
				});
			});
		});

		describe('#loadEmoji', () => {
			let mockMediaImageLoader: MockMediaImageLoader;
			let browserCacheStrategy: BrowserCacheStrategy;

			beforeEach(() => {
				mockMediaImageLoader = new MockMediaImageLoader();
				browserCacheStrategy = new BrowserCacheStrategy(mockMediaImageLoader);
			});

			it('returns emoji if not media', () => {
				const emoji = browserCacheStrategy.loadEmoji(imageEmoji);
				expect(isPromise(emoji)).toEqual(false);
				expect(emoji).toEqual(imageEmoji);
			});

			it('returns Promise if uncached, Emoji when not', async () => {
				const emojiPromise = browserCacheStrategy.loadEmoji(mediaEmoji);
				expect(isPromise(emojiPromise)).toEqual(true);
				if (isPromise(emojiPromise)) {
					return emojiPromise.then((emoji) => {
						expect(emoji).toEqual(emoji);
						const cachedEmoji = browserCacheStrategy.loadEmoji(mediaEmoji);
						expect(isPromise(cachedEmoji)).toEqual(false);
						expect(cachedEmoji).toEqual(emoji);
					});
				}
				return;
			});

			it('returns undefined via Promise if uncached and error', async () => {
				mockMediaImageLoader.reject = true;
				const emojiPromise = browserCacheStrategy.loadEmoji(mediaEmoji);
				expect(isPromise(emojiPromise)).toEqual(true);
				if (isPromise(emojiPromise)) {
					return emojiPromise.then((emoji) => {
						expect(emoji).toEqual(undefined);
					});
				}
				return;
			});

			it('returns different emoji if two different EmojiDescription have same mediaPath', async () => {
				const frequentEmoji: EmojiDescriptionWithVariations = {
					...mediaEmoji,
					category: frequentCategory,
				};
				const emojiPromise = browserCacheStrategy.loadEmoji(mediaEmoji);
				expect(isPromise(emojiPromise)).toEqual(true);
				if (isPromise(emojiPromise)) {
					return emojiPromise.then((emoji) => {
						expect(emoji).toEqual(emoji);
						const cachedEmoji = browserCacheStrategy.loadEmoji(frequentEmoji);
						expect(isPromise(cachedEmoji)).toEqual(false);
						expect(cachedEmoji).toEqual(frequentEmoji);
					});
				}
				return;
			});
		});
	});
});

describe('MemoryCacheStrategy', () => {
	const dataURL = 'data:image/png;base64,Y2hlZXNl';
	const altDataURL = 'data:image/png;base64,YWx0';

	// Loaded via the representation: the data URL replaces the representation's media path,
	// and the alt representation falls back to its original url as an image.
	const loadedEmoji: EmojiDescription = {
		...strategyMediaEmoji,
		representation: { imagePath: dataURL, width: 24, height: 24 },
		altRepresentation: { imagePath: altMediaPath, width: 48, height: 48 },
	};

	// Loaded via the alt representation: the data URL replaces the alt representation's media path.
	const loadedAltEmoji: EmojiDescription = {
		...strategyMediaEmoji,
		representation: { imagePath: mediaPath, width: 24, height: 24 },
		altRepresentation: { imagePath: altDataURL, width: 48, height: 48 },
	};

	const emojiWithPath = (path: string): EmojiDescription => ({
		...strategyMediaEmoji,
		altRepresentation: undefined,
		representation: { mediaPath: path, width: 24, height: 24 },
	});

	const createLoader = (): StubbedLoader => createStubbedLoader(dataURL);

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

			expect(strategy.loadEmoji(strategyImageEmoji)).toBe(strategyImageEmoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('returns the emoji synchronously when the representation is missing', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const emoji: EmojiDescription = { ...strategyImageEmoji, representation: undefined };

			expect(strategy.loadEmoji(emoji)).toBe(emoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('loads the media image and resolves an image emoji using the data URL', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);

			const result = strategy.loadEmoji(strategyMediaEmoji);

			expect(isPromise(result)).toBe(true);
			await expect(result).resolves.toEqual(loadedEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(mediaPath);
		});

		it('does not mutate the supplied emoji', async () => {
			const { loader } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const emoji: EmojiDescription = JSON.parse(JSON.stringify(strategyMediaEmoji));

			await strategy.loadEmoji(emoji);

			expect(emoji).toEqual(strategyMediaEmoji);
		});

		it('returns the loaded emoji synchronously from the cache without reloading', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(strategyMediaEmoji);

			const cached = strategy.loadEmoji(strategyMediaEmoji);

			expect(isPromise(cached)).toBe(false);
			expect(cached).toEqual(loadedEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(1);
		});

		it('converts whichever emoji was requested when another emoji shares a cached media path', async () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const otherEmoji: EmojiDescription = {
				...strategyMediaEmoji,
				id: 'other',
				category: 'FREQUENT',
			};
			await strategy.loadEmoji(strategyMediaEmoji);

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

			await expect(strategy.loadEmoji(strategyMediaEmoji)).resolves.toBeUndefined();
		});

		it('does not cache a failed load, so a later call retries', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockRejectedValueOnce(new Error('load failed'));
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(strategyMediaEmoji);

			const retry = strategy.loadEmoji(strategyMediaEmoji);

			expect(isPromise(retry)).toBe(true);
			await expect(retry).resolves.toEqual(loadedEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('loads the alt representation and sets the data URL on it when useAlt is true', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockResolvedValue(altDataURL);
			const strategy = new MemoryCacheStrategy(loader);

			await expect(strategy.loadEmoji(strategyMediaEmoji, true)).resolves.toEqual(loadedAltEmoji);

			expect(loadMediaImage).toHaveBeenCalledTimes(1);
			expect(loadMediaImage).toHaveBeenCalledWith(altMediaPath);
		});

		it('caches the representation and alt representation independently', async () => {
			const { loader, loadMediaImage } = createLoader();
			loadMediaImage.mockImplementation((path) =>
				Promise.resolve(path === altMediaPath ? altDataURL : dataURL),
			);
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(strategyMediaEmoji);
			await strategy.loadEmoji(strategyMediaEmoji, true);

			expect(loadMediaImage).toHaveBeenCalledTimes(2);
			expect(strategy.loadEmoji(strategyMediaEmoji)).toEqual(loadedEmoji);
			expect(strategy.loadEmoji(strategyMediaEmoji, true)).toEqual(loadedAltEmoji);
			expect(loadMediaImage).toHaveBeenCalledTimes(2);
		});

		it('returns the emoji synchronously when useAlt is true and there is no media alt representation', () => {
			const { loader, loadMediaImage } = createLoader();
			const strategy = new MemoryCacheStrategy(loader);
			const emoji: EmojiDescription = { ...strategyMediaEmoji, altRepresentation: undefined };

			expect(strategy.loadEmoji(emoji, true)).toBe(emoji);
			expect(loadMediaImage).not.toHaveBeenCalled();
		});

		it('caches an image whose data URL is exactly the maximum size', async () => {
			const { loader, loadMediaImage } = createLoader();
			const maxSizeDataURL = 'd'.repeat(maxImageSize);
			loadMediaImage.mockResolvedValue(maxSizeDataURL);
			const strategy = new MemoryCacheStrategy(loader);
			await strategy.loadEmoji(strategyMediaEmoji);

			const cached = strategy.loadEmoji(strategyMediaEmoji);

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

			const first = await strategy.loadEmoji(strategyMediaEmoji);
			expect(first!.representation).toEqual({ imagePath: tooLargeDataURL, width: 24, height: 24 });

			const second = strategy.loadEmoji(strategyMediaEmoji);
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

	describe('using MockMediaImageLoader', () => {
		describe('#loadEmoji', () => {
			let mockMediaImageLoader: MockMediaImageLoader;
			let memoryCacheStrategy: MemoryCacheStrategy;

			beforeEach(() => {
				mockMediaImageLoader = new MockMediaImageLoader();
				memoryCacheStrategy = new MemoryCacheStrategy(mockMediaImageLoader);
			});

			it('returns emoji if not media', () => {
				const emoji = memoryCacheStrategy.loadEmoji(imageEmoji);
				expect(isPromise(emoji)).toEqual(false);
				expect(emoji).toEqual(imageEmoji);
			});

			it('returns Promise if uncached, Emoji when not', async () => {
				const emojiPromise = memoryCacheStrategy.loadEmoji(mediaEmoji);
				expect(isPromise(emojiPromise)).toEqual(true);
				if (isPromise(emojiPromise)) {
					return emojiPromise.then((emoji) => {
						expect(emoji).toEqual(loadedMediaEmoji);
						const cachedEmoji = memoryCacheStrategy.loadEmoji(mediaEmoji);
						expect(isPromise(cachedEmoji)).toEqual(false);
						expect(cachedEmoji).toEqual(loadedMediaEmoji);
					});
				}
				return;
			});

			it('returns undefined via Promise if uncached and error, Emoji once cached', async () => {
				mockMediaImageLoader.reject = true;
				const emojiPromise = memoryCacheStrategy.loadEmoji(mediaEmoji);
				expect(isPromise(emojiPromise)).toEqual(true);
				if (isPromise(emojiPromise)) {
					return emojiPromise.then((emoji) => {
						expect(emoji).toEqual(undefined);
					});
				}
				return;
			});

			it('returns dataURL for altRepresentation.imgPath when useAlt is passed in', async () => {
				const useAlt = true;
				const emojiPromise = memoryCacheStrategy.loadEmoji(mediaEmoji, useAlt);
				expect(isPromise(emojiPromise)).toEqual(true);
				if (isPromise(emojiPromise)) {
					return emojiPromise.then((emoji) => {
						// loadedAltMediaEmoji has dataURL generated for and set in
						// altRepresentation.imgPath rather than representation.imgPath
						expect(emoji).toEqual(loadedAltMediaEmoji);
						const cachedEmoji = memoryCacheStrategy.loadEmoji(mediaEmoji, useAlt);
						expect(isPromise(cachedEmoji)).toEqual(false);
						expect(cachedEmoji).toEqual(loadedAltMediaEmoji);
					});
				}
				return;
			});

			it('returns different emoji if two different EmojiDescription have same mediaPath', async () => {
				const frequentEmoji: EmojiDescriptionWithVariations = {
					...mediaEmoji,
					category: frequentCategory,
				};
				const loadedFrequentEmoji: EmojiDescriptionWithVariations = {
					...loadedMediaEmoji,
					category: frequentCategory,
				};
				const emojiPromise = memoryCacheStrategy.loadEmoji(mediaEmoji);
				expect(isPromise(emojiPromise)).toEqual(true);
				if (isPromise(emojiPromise)) {
					return emojiPromise.then((emoji) => {
						expect(emoji).toEqual(loadedMediaEmoji);
						const cachedEmoji = memoryCacheStrategy.loadEmoji(frequentEmoji);
						expect(isPromise(cachedEmoji)).toEqual(false);
						expect(cachedEmoji).toEqual(loadedFrequentEmoji);
					});
				}
				return;
			});
		});
	});
});

describe('getRequiredRepresentation', () => {
	const representation = {
		imagePath: 'https://emoji.example.com/cheese.png',
		width: 24,
		height: 24,
	};

	const altRepresentation = {
		mediaPath: 'https://media.example.com/cheese-64.png',
		width: 48,
		height: 48,
	};

	const emojiWithAlt: EmojiDescription = {
		id: 'cheese',
		shortName: ':cheese:',
		type: 'SITE',
		category: 'CUSTOM',
		searchable: true,
		representation,
		altRepresentation,
	};

	const emojiWithoutAlt: EmojiDescription = {
		id: 'cheese',
		shortName: ':cheese:',
		type: 'SITE',
		category: 'CUSTOM',
		searchable: true,
		representation,
	};

	it('returns the representation when useAlt is not supplied', () => {
		expect(getRequiredRepresentation(emojiWithAlt)).toBe(representation);
	});

	it('returns the representation when useAlt is false', () => {
		expect(getRequiredRepresentation(emojiWithAlt, false)).toBe(representation);
	});

	it('returns the altRepresentation when useAlt is true', () => {
		expect(getRequiredRepresentation(emojiWithAlt, true)).toBe(altRepresentation);
	});

	it('returns undefined when useAlt is true and the emoji has no altRepresentation', () => {
		expect(getRequiredRepresentation(emojiWithoutAlt, true)).toBeUndefined();
	});

	it('returns the representation when useAlt is false and the emoji has no altRepresentation', () => {
		expect(getRequiredRepresentation(emojiWithoutAlt, false)).toBe(representation);
	});

	it('returns undefined when the emoji has no representation and useAlt is not supplied', () => {
		const emoji: EmojiDescription = { ...emojiWithAlt, representation: undefined };

		expect(getRequiredRepresentation(emoji)).toBeUndefined();
	});
});
