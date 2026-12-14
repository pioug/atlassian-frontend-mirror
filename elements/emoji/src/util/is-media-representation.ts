import type {
	EmojiImageRepresentation,
	EmojiRepresentation,
	MediaApiRepresentation,
} from '../types';

export const isMediaRepresentation = (
	rep: EmojiRepresentation | EmojiImageRepresentation,
): rep is MediaApiRepresentation =>
	!!(rep && typeof rep === 'object' && 'mediaPath' in rep && rep.mediaPath);
