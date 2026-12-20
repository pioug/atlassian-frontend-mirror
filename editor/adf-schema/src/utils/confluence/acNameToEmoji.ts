import { acNameToEmojiMap } from './acNameToEmojiMap';
import { DEFAULT_EMOJI_ID } from './emoji';
import type { NameToEmoji } from './emoji';

export function acNameToEmoji(acName: NameToEmoji): {
	id: string;
	shortName: string;
	text: string;
} {
	const emojiData = acNameToEmojiMap[acName];
	return emojiData
		? {
				// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
				id: emojiData[0],
				// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
				shortName: emojiData[1],
				// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
				text: emojiData[2],
			}
		: {
				id: DEFAULT_EMOJI_ID,
				shortName: `:${acName}:`,
				text: '',
			};
}
