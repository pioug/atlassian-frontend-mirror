import type { MediaType } from '../../interfaces';
import { getIconFromMediaType } from '../../media-util';

describe('getIconFromMediaType', () => {
	it.each<[MediaType, string]>([
		['archive', 'archiveAttachment'],
		['audio', 'audioAttachment'],
		['doc', 'documentAttachment'],
		['video', 'videoAttachment'],
		['image', 'genericAttachment'],
		['unknown', 'genericAttachment'],
	])('should map the media type %s to %s', (mediaType, expected) => {
		expect(getIconFromMediaType(mediaType)).toBe(expected);
	});

	it('should fall back to the generic icon for a value outside the type', () => {
		expect(getIconFromMediaType('something-else' as MediaType)).toBe('genericAttachment');
	});
});
