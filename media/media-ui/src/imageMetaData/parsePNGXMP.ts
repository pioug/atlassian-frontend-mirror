import { type ImageMetaDataTags } from './types';

export function parseXMPMetaData(xmpMetaData: string): ImageMetaDataTags {
	const metadata: ImageMetaDataTags = {};
	const tags = xmpMetaData.match(/<(tiff|exif):.+>/gi);
	if (tags) {
		tags.forEach((tag: string) => {
			const match = tag.match(/<(tiff|exif):([^>]+)>([^<]+)/i);
			if (match) {
				const name = match[2];
				// @ts-expect-error - TS2538 - Type 'undefined' cannot be used as an index type.
				metadata[name] = match[3];
			}
		});
	}
	return metadata;
}
