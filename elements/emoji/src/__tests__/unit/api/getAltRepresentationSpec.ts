import { getAltRepresentation } from '../../../api/getAltRepresentation';
import type { AltRepresentations, ImageRepresentation } from '../../../types';

const xxxhdpi: ImageRepresentation = {
	imagePath: 'https://example.com/emoji-xxxhdpi.png',
	height: 128,
	width: 128,
};

const xhdpi: ImageRepresentation = {
	imagePath: 'https://example.com/emoji-xhdpi.png',
	height: 64,
	width: 64,
};

describe('getAltRepresentation', () => {
	const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');

	const setDevicePixelRatio = (value: number) => {
		Object.defineProperty(window, 'devicePixelRatio', {
			configurable: true,
			writable: true,
			value,
		});
	};

	afterEach(() => {
		if (originalDescriptor) {
			Object.defineProperty(window, 'devicePixelRatio', originalDescriptor);
		} else {
			delete (window as { devicePixelRatio?: number }).devicePixelRatio;
		}
	});

	it('returns the XXXHDPI representation on a standard display', () => {
		setDevicePixelRatio(1);

		expect(getAltRepresentation({ XXXHDPI: xxxhdpi })).toBe(xxxhdpi);
	});

	it('returns the XXXHDPI representation on a retina display', () => {
		setDevicePixelRatio(2);

		expect(getAltRepresentation({ XXXHDPI: xxxhdpi })).toBe(xxxhdpi);
	});

	it('picks XXXHDPI out of several available scales', () => {
		setDevicePixelRatio(1);
		const reps: AltRepresentations = { XHDPI: xhdpi, XXXHDPI: xxxhdpi };

		expect(getAltRepresentation(reps)).toBe(xxxhdpi);
	});

	it('returns undefined when the XXXHDPI scale is not available', () => {
		setDevicePixelRatio(1);

		expect(getAltRepresentation({ XHDPI: xhdpi })).toBeUndefined();
	});

	it('returns undefined for an empty map', () => {
		setDevicePixelRatio(1);

		expect(getAltRepresentation({})).toBeUndefined();
	});
});
