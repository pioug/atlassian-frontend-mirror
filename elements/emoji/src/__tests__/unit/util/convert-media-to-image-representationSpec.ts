import type { MediaApiRepresentation } from '../../../types';
import { convertMediaToImageRepresentation } from '../../../util/convert-media-to-image-representation';

const mediaRep: MediaApiRepresentation = {
	mediaPath: 'https://media.example.com/file/abc/image',
	width: 30,
	height: 40,
};

describe('convertMediaToImageRepresentation', () => {
	it('uses the mediaPath as imagePath when no new image path is supplied', () => {
		expect(convertMediaToImageRepresentation(mediaRep)).toEqual({
			imagePath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
		});
	});

	it('uses the new image path when one is supplied', () => {
		expect(convertMediaToImageRepresentation(mediaRep, 'data:image/png;base64,AAAA')).toEqual({
			imagePath: 'data:image/png;base64,AAAA',
			width: 30,
			height: 40,
		});
	});

	it('falls back to the mediaPath when the new image path is an empty string', () => {
		expect(convertMediaToImageRepresentation(mediaRep, '').imagePath).toBe(mediaRep.mediaPath);
	});

	it('falls back to the mediaPath when the new image path is undefined', () => {
		expect(convertMediaToImageRepresentation(mediaRep, undefined).imagePath).toBe(
			mediaRep.mediaPath,
		);
	});

	it('does not carry over mediaPath or any other property', () => {
		const rep = { ...mediaRep, extra: 'ignored' } as MediaApiRepresentation;

		expect(Object.keys(convertMediaToImageRepresentation(rep, 'new-path')).sort()).toEqual([
			'height',
			'imagePath',
			'width',
		]);
	});

	it('does not mutate the supplied representation', () => {
		const rep: MediaApiRepresentation = { ...mediaRep };

		convertMediaToImageRepresentation(rep, 'new-path');

		expect(rep).toEqual(mediaRep);
	});
});
