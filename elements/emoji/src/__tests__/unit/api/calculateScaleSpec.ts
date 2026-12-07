import { calculateScale } from '../../../api/calculateScale';

describe('calculateScale', () => {
	it('requests the high resolution scale and altScale on a retina display', () => {
		expect(calculateScale(() => 2)).toEqual({ scale: 'XXXHDPI', altScale: 'XXXHDPI' });
	});

	it('requests the high resolution scale for a fractional ratio just above 1', () => {
		expect(calculateScale(() => 1.01)).toEqual({ scale: 'XXXHDPI', altScale: 'XXXHDPI' });
	});

	it('only requests the altScale when the pixel ratio is exactly 1', () => {
		const result = calculateScale(() => 1);

		expect(result).toEqual({ altScale: 'XXXHDPI' });
		expect(result).not.toHaveProperty('scale');
	});

	it('only requests the altScale when the pixel ratio is below 1', () => {
		expect(calculateScale(() => 0.5)).toEqual({ altScale: 'XXXHDPI' });
	});

	it('only requests the altScale when the pixel ratio is 0 (no window available)', () => {
		expect(calculateScale(() => 0)).toEqual({ altScale: 'XXXHDPI' });
	});

	it('falls back to the default set when the ratio is not a number', () => {
		expect(calculateScale(() => NaN)).toEqual({ altScale: 'XXXHDPI' });
		expect(calculateScale(() => undefined as unknown as number)).toEqual({
			altScale: 'XXXHDPI',
		});
	});

	it('reads the ratio lazily through the supplied getter', () => {
		const getRatio = jest.fn(() => 3);

		calculateScale(getRatio);

		expect(getRatio).toHaveBeenCalledTimes(1);
	});

	it('returns a fresh object on every call', () => {
		const first = calculateScale(() => 1);
		const second = calculateScale(() => 1);

		expect(first).not.toBe(second);
	});
});
