import type { SerializeFragmentWithAttachmentsResult, MediaImageBase64 } from '../serializer';
import { CS_CONTENT_PREFIX } from '../styles/util';
// Ignored via go/ees005
// eslint-disable-next-line import/no-namespace
import * as icons from './icons';
import { IconName } from './icons';

const cidPrefix = 'cid:';
const pfcsPrefix = CS_CONTENT_PREFIX;
const base64Prefix = 'data:image/png;base64,';
const embeddedImageContentType = 'image/png';
// Ignored via go/ees005
// eslint-disable-next-line require-unicode-regexp -- with the u flag, /i would also match U+017F and U+212A for "s" and \w
const cidMatcher = new RegExp(`src="${cidPrefix}${pfcsPrefix}-([\\w]*)-([\\w-]*)"`, 'gi');

export const createContentId = (imageName: icons.IconString, isCidPrefixed: boolean = true) =>
	`${isCidPrefixed ? cidPrefix : ''}${pfcsPrefix}-icon-${imageName}`;

const embeddedImagesMapper = (iconName: icons.IconString): MediaImageBase64 => ({
	contentId: createContentId(IconName[iconName], false),
	contentType: embeddedImageContentType,
	data: icons[iconName],
});

/**
 * The serializer output. `result` is always a string here, because `String.replace` returns one.
 */
export type SerializedEmail = SerializeFragmentWithAttachmentsResult & { result: string };

export const processImages = (html: string, isMockEnabled: boolean = false): SerializedEmail => {
	const imageSet = new Set<icons.IconString>();

	// The regex does not check that the second capture group is an icon name.
	// An unknown name is not filtered out.
	const imageProcessor = (
		match: string,
		...captureGroups: [kind: string, iconName: icons.IconString, ...rest: unknown[]]
	): string => {
		// Inline the image if mock is enabled
		if (isMockEnabled) {
			return `src="${base64Prefix}${icons[captureGroups[1]]}"`;
		}

		// Otherwise, do not do a replacement (keep the cid as the src), and add the image to the set.
		imageSet.add(captureGroups[1]);
		return match;
	};

	const result = html.replace(cidMatcher, imageProcessor);
	const embeddedImages = [...imageSet].map(embeddedImagesMapper);
	return { result, embeddedImages };
};
