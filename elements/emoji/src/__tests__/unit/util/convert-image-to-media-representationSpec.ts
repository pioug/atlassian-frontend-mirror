import type { ImageRepresentation } from '../../../types';
import { convertImageToMediaRepresentation } from '../../../util/convert-image-to-media-representation';

describe('convertImageToMediaRepresentation', () => {
	it('moves imagePath to mediaPath and keeps the dimensions', () => {
		const rep: ImageRepresentation = {
			imagePath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
		};

		expect(convertImageToMediaRepresentation(rep)).toEqual({
			mediaPath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
		});
	});

	it('does not carry over imagePath or any other property', () => {
		const rep = {
			imagePath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
			extra: 'ignored',
		} as ImageRepresentation;

		expect(Object.keys(convertImageToMediaRepresentation(rep)).sort()).toEqual([
			'height',
			'mediaPath',
			'width',
		]);
	});

	it('does not swap width and height for non-square images', () => {
		const result = convertImageToMediaRepresentation({ imagePath: 'path', width: 100, height: 1 });

		expect(result.width).toBe(100);
		expect(result.height).toBe(1);
	});

	it('does not mutate the supplied representation', () => {
		const rep: ImageRepresentation = { imagePath: 'path', width: 30, height: 40 };

		convertImageToMediaRepresentation(rep);

		expect(rep).toEqual({ imagePath: 'path', width: 30, height: 40 });
	});

	it('supports data URL image paths', () => {
		const dataUrl = 'data:image/png;base64,AAAA';

		expect(
			convertImageToMediaRepresentation({ imagePath: dataUrl, width: 1, height: 1 }).mediaPath,
		).toBe(dataUrl);
	});
});
