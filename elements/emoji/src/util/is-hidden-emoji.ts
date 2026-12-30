import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { EmojiDescription } from '../types';

/**
 * Emoji ids that should never be shown in the picker for a given emoji type.
 * They remain resolvable (e.g. for rendering existing content), but are not offered for selection.
 */
const PICKER_EXCLUDED_EMOJI_IDS_BY_TYPE: Record<string, ReadonlyArray<string>> = {
	ATLASSIAN: ['atlassian-middle_finger'],
};

const isPickerExcludedEmoji = (emoji: EmojiDescription): boolean =>
	!!emoji.id && !!PICKER_EXCLUDED_EMOJI_IDS_BY_TYPE[emoji.type]?.includes(emoji.id);

const hasHiddenTag = (tags: unknown): boolean => {
	if (tags === null || tags === undefined) {
		return false;
	}
	if (typeof tags === 'string' || Array.isArray(tags)) {
		return tags.includes('hidden');
	}
	throw new TypeError('Emoji tags must be an array or a string');
};

const hasHiddenMetadataTag = (emoji: EmojiDescription): boolean => {
	const metadata = 'metadata' in emoji ? emoji.metadata : undefined;

	if (typeof metadata === 'string') {
		return metadata === 'hidden';
	}

	if (Array.isArray(metadata)) {
		return hasHiddenTag(metadata);
	}

	const metadataTags =
		typeof metadata === 'object' && metadata !== null && 'tags' in metadata
			? metadata.tags
			: undefined;
	return hasHiddenTag(metadataTags) || ('tags' in emoji && hasHiddenTag(emoji.tags));
};

export const isHiddenEmoji = (emoji: EmojiDescription): boolean => {
	if (emoji.hidden) {
		return true;
	}

	// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
	if (fg('platform_teamoji_relentless_suffering') && isPickerExcludedEmoji(emoji)) {
		return true;
	}

	return hasHiddenMetadataTag(emoji);
};
