import { shouldUseAltRepresentation } from '../../../api/shouldUseAltRepresentation';
import type { EmojiDescription } from '../../../types';

const emoji: EmojiDescription = {
	id: 'emoji-id',
	name: 'standup',
	shortName: ':standup:',
	type: 'SITE',
	category: 'CUSTOM',
	order: -1,
	representation: {
		imagePath: 'https://example.com/standup.png',
		height: 64,
		width: 64,
	},
	altRepresentation: {
		imagePath: 'https://example.com/standup-large.png',
		height: 128,
		width: 128,
	},
	searchable: true,
};

describe('shouldUseAltRepresentation', () => {
	const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');

	const setDevicePixelRatio = (value: number) => {
		Object.defineProperty(window, 'devicePixelRatio', {
			configurable: true,
			writable: true,
			value,
		});
	};

	beforeEach(() => {
		setDevicePixelRatio(1);
	});

	afterEach(() => {
		if (originalDescriptor) {
			Object.defineProperty(window, 'devicePixelRatio', originalDescriptor);
		} else {
			delete (window as { devicePixelRatio?: number }).devicePixelRatio;
		}
	});

	describe('on a standard display', () => {
		it('is true when fitToHeight is larger than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 65)).toBe(true);
		});

		it('is false when fitToHeight equals the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 64)).toBe(false);
		});

		it('is false when fitToHeight is smaller than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 48)).toBe(false);
		});
	});

	describe('on a retina display', () => {
		beforeEach(() => {
			setDevicePixelRatio(2);
		});

		it('is true when double the fitToHeight is larger than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 48)).toBe(true);
		});

		it('is false when double the fitToHeight equals the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 32)).toBe(false);
		});

		it('is false when double the fitToHeight is smaller than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 20)).toBe(false);
		});
	});

	it('doubles the fitToHeight for any pixel ratio above 1', () => {
		setDevicePixelRatio(1.5);

		// 40 alone is below the 64px representation, 80 is above it.
		expect(shouldUseAltRepresentation(emoji, 40)).toBe(true);
	});

	it('is false when no fitToHeight is supplied', () => {
		expect(shouldUseAltRepresentation(emoji)).toBe(false);
		expect(shouldUseAltRepresentation(emoji, undefined)).toBe(false);
	});

	it('is false when fitToHeight is 0', () => {
		expect(shouldUseAltRepresentation(emoji, 0)).toBe(false);
	});

	it('is false when the emoji has no altRepresentation', () => {
		const { altRepresentation: _altRepresentation, ...withoutAlt } = emoji;

		expect(shouldUseAltRepresentation(withoutAlt, 96)).toBe(false);
	});

	it('is false when the emoji has no representation', () => {
		expect(shouldUseAltRepresentation({ ...emoji, representation: undefined }, 96)).toBe(false);
	});

	it('compares against the height of a media representation', () => {
		const mediaEmoji: EmojiDescription = {
			...emoji,
			representation: { mediaPath: 'https://media.example.com/standup.png', height: 24, width: 24 },
		};

		expect(shouldUseAltRepresentation(mediaEmoji, 30)).toBe(true);
		expect(shouldUseAltRepresentation(mediaEmoji, 20)).toBe(false);
	});

	it('compares against the height of a sprite representation', () => {
		const spriteEmoji: EmojiDescription = {
			...emoji,
			representation: {
				sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 32, width: 32 },
				height: 32,
				width: 32,
				x: 0,
				y: 0,
				xIndex: 0,
				yIndex: 0,
			},
		};

		expect(shouldUseAltRepresentation(spriteEmoji, 40)).toBe(true);
		expect(shouldUseAltRepresentation(spriteEmoji, 32)).toBe(false);
	});
});
