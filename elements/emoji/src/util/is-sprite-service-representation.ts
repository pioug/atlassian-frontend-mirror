import type { EmojiServiceRepresentation, SpriteServiceRepresentation } from '../types';

export const isSpriteServiceRepresentation = (
	rep: EmojiServiceRepresentation,
): rep is SpriteServiceRepresentation =>
	!!(rep && typeof rep === 'object' && 'spriteRef' in rep && rep.spriteRef);
