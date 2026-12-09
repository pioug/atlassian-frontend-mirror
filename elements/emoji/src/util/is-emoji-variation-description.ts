import type { EmojiVariationDescription } from '../types';

export const isEmojiVariationDescription = (
	object: unknown,
): object is EmojiVariationDescription => {
	return 'baseId' in (object as object);
};
