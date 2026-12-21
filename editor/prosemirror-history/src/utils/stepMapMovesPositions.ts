import type { StepMap } from '@atlaskit/editor-prosemirror/transform';

/**
 * True when the map replaces or inserts content, so positions after it shift. A map whose every
 * range has zero old and zero new size leaves all positions where they were.
 */
export function stepMapMovesPositions(map: StepMap): boolean {
	let moves = false;
	map.forEach((oldStart, oldEnd, newStart, newEnd) => {
		if (oldEnd > oldStart || newEnd > newStart) {
			moves = true;
		}
	});
	return moves;
}
