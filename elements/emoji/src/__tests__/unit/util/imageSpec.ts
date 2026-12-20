import type * as ImageUtil from '../../../util/image';

type Listener = () => void;

class FakeImage {
	static instances: FakeImage[] = [];

	src = '';
	height = 0;
	naturalWidth = 0;
	naturalHeight = 0;
	onload: Listener | null = null;
	onerror: Listener | null = null;
	private listeners: Record<string, Listener[]> = {};

	constructor() {
		FakeImage.instances.push(this);
	}

	addEventListener(type: string, listener: Listener) {
		this.listeners[type] = [...(this.listeners[type] || []), listener];
	}

	emit(type: 'load' | 'error') {
		(this.listeners[type] || []).forEach((listener) => listener());
		const handler = type === 'load' ? this.onload : this.onerror;
		handler?.();
	}
}

// @ts-expect-error - TS2322 - Value may be undefined.
const lastImage = (): FakeImage => FakeImage.instances[FakeImage.instances.length - 1];

const fileOfSize = (size: number): File => ({ size }) as File;

const maxEmojiSizeInBytes = 1024 * 1024;

describe('image', () => {
	const OriginalImage = global.Image;
	let imageUtil: typeof ImageUtil;

	beforeEach(() => {
		FakeImage.instances = [];
		global.Image = FakeImage as unknown as typeof Image;
		// checkWebpSupport caches its result at module level, so load a fresh module for each test
		jest.resetModules();
		imageUtil = require('../../../util/image');
	});

	afterEach(() => {
		global.Image = OriginalImage;
	});

	describe('getNaturalImageSize', () => {
		it('loads the supplied data URL', () => {
			imageUtil.getNaturalImageSize('data:image/png;base64,AAAA');

			expect(FakeImage.instances).toHaveLength(1);
			expect(lastImage().src).toBe('data:image/png;base64,AAAA');
		});

		it('resolves with the natural width and height once the image has loaded', async () => {
			const promise = imageUtil.getNaturalImageSize('data:image/png;base64,AAAA');
			const img = lastImage();
			img.naturalWidth = 120;
			img.naturalHeight = 48;
			img.height = 999;

			img.emit('load');

			await expect(promise).resolves.toEqual({ width: 120, height: 48 });
		});

		it('rejects when the image fails to load', async () => {
			const promise = imageUtil.getNaturalImageSize('data:image/png;base64,broken');

			lastImage().emit('error');

			await expect(promise).rejects.toBeUndefined();
		});

		it('does not settle before the image has loaded', async () => {
			const onSettled = jest.fn();
			imageUtil.getNaturalImageSize('data:image/png;base64,AAAA').then(onSettled, onSettled);

			await Promise.resolve();
			await Promise.resolve();

			expect(onSettled).not.toHaveBeenCalled();
		});
	});

	describe('parseImage', () => {
		it('loads the supplied data URL', () => {
			imageUtil.parseImage('data:image/png;base64,AAAA');

			expect(FakeImage.instances).toHaveLength(1);
			expect(lastImage().src).toBe('data:image/png;base64,AAAA');
		});

		it('resolves with the image src once the image has loaded', async () => {
			const promise = imageUtil.parseImage('data:image/png;base64,AAAA');

			lastImage().emit('load');

			await expect(promise).resolves.toEqual({ src: 'data:image/png;base64,AAAA' });
		});

		it('rejects without a reason when the image fails to load', async () => {
			const promise = imageUtil.parseImage('not an image');

			lastImage().emit('error');

			await expect(promise).rejects.toBeUndefined();
		});
	});

	describe('hasFileExceededSize', () => {
		it('returns false for an empty file', () => {
			expect(imageUtil.hasFileExceededSize(fileOfSize(0))).toBe(false);
		});

		it('returns false for a file below the limit', () => {
			expect(imageUtil.hasFileExceededSize(fileOfSize(maxEmojiSizeInBytes - 1))).toBe(false);
		});

		it('returns false for a file exactly at the 1MB limit', () => {
			expect(imageUtil.hasFileExceededSize(fileOfSize(maxEmojiSizeInBytes))).toBe(false);
		});

		it('returns true for a file one byte over the 1MB limit', () => {
			expect(imageUtil.hasFileExceededSize(fileOfSize(maxEmojiSizeInBytes + 1))).toBe(true);
		});

		it('returns true for a file well over the limit', () => {
			expect(imageUtil.hasFileExceededSize(fileOfSize(10 * maxEmojiSizeInBytes))).toBe(true);
		});

		it('uses the size of a real File', () => {
			const small = new File(['abc'], 'small.png', { type: 'image/png' });
			const large = new File(['a'.repeat(maxEmojiSizeInBytes + 1)], 'large.png', {
				type: 'image/png',
			});

			expect(imageUtil.hasFileExceededSize(small)).toBe(false);
			expect(imageUtil.hasFileExceededSize(large)).toBe(true);
		});

		it('does not report a missing file as exceeding the size', () => {
			expect(imageUtil.hasFileExceededSize(undefined as unknown as File)).toBeFalsy();
		});
	});

	describe('checkWebpSupport', () => {
		it('probes support by loading a webp data URL', () => {
			imageUtil.checkWebpSupport();

			expect(FakeImage.instances).toHaveLength(1);
			expect(lastImage().src).toMatch(/^data:image\/webp;base64,/);
		});

		it('resolves true when the probe image loads with the expected height', async () => {
			const promise = imageUtil.checkWebpSupport();
			const img = lastImage();
			img.height = 2;

			img.emit('load');

			await expect(promise).resolves.toBe(true);
		});

		it('resolves false when the probe image loads with an unexpected height', async () => {
			const promise = imageUtil.checkWebpSupport();
			const img = lastImage();
			img.height = 1;

			img.emit('load');

			await expect(promise).resolves.toBe(false);
		});

		it('resolves false when the probe image fails to load', async () => {
			const promise = imageUtil.checkWebpSupport();

			lastImage().emit('error');

			await expect(promise).resolves.toBe(false);
		});

		it('caches a positive result without probing again', async () => {
			const first = imageUtil.checkWebpSupport();
			lastImage().height = 2;
			lastImage().emit('load');
			await first;

			await expect(imageUtil.checkWebpSupport()).resolves.toBe(true);
			expect(FakeImage.instances).toHaveLength(1);
		});

		it('caches a negative result without probing again', async () => {
			const first = imageUtil.checkWebpSupport();
			lastImage().emit('error');
			await first;

			await expect(imageUtil.checkWebpSupport()).resolves.toBe(false);
			expect(FakeImage.instances).toHaveLength(1);
		});
	});

	describe('imageAcceptHeader', () => {
		it('includes image/webp when webp is supported', async () => {
			const promise = imageUtil.imageAcceptHeader();
			lastImage().height = 2;
			lastImage().emit('load');

			await expect(promise).resolves.toBe('image/webp,image/*,*/*;q=0.8');
		});

		it('omits image/webp when webp is not supported', async () => {
			const promise = imageUtil.imageAcceptHeader();
			lastImage().emit('error');

			await expect(promise).resolves.toBe('image/*,*/*;q=0.8');
		});

		it('reuses the cached webp support result', async () => {
			const first = imageUtil.imageAcceptHeader();
			lastImage().height = 2;
			lastImage().emit('load');
			await first;

			await expect(imageUtil.imageAcceptHeader()).resolves.toBe('image/webp,image/*,*/*;q=0.8');
			expect(FakeImage.instances).toHaveLength(1);
		});
	});
});
