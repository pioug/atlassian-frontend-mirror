import type { EmojiDescriptionWithVariations, OptionalEmojiDescription } from '../types';

export const isEmojiDescriptionWithVariations = (
	emoji: OptionalEmojiDescription,
): emoji is EmojiDescriptionWithVariations =>
	!!(emoji && typeof emoji === 'object' && 'skinVariations' in emoji && emoji.skinVariations);
