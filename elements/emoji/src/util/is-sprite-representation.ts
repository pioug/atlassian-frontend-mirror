import type { EmojiRepresentation, SpriteRepresentation } from '../types';

export const isSpriteRepresentation = (rep: EmojiRepresentation): rep is SpriteRepresentation =>
	!!(rep && typeof rep === 'object' && 'sprite' in rep && rep.sprite);
