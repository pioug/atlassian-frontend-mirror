import type { Change } from 'prosemirror-changeset';

/**
 * Groups adjacent changes to reduce visual fragmentation in diffs.
 * Merges consecutive insertions and deletions that are close together.
 */
export function optimizeChanges(changes: Change[]): Change[] {
	if (changes.length <= 1) {
		return changes;
	}

	const optimized: Change[] = [];
	let current = { ...changes[0] };

	for (let i = 1; i < changes.length; i++) {
		const next = changes[i];

		// Check if changes are adjacent or very close (within 2 positions)
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const isAdjacent = next.fromB <= current.toB + 2;

		if (isAdjacent) {
			current = {
				fromA: current.fromA,
				// @ts-expect-error TS2345, TS18048: current noUncheckedIndexedAccess diagnostic.
				toA: Math.max(current.toA, next.toA),
				fromB: current.fromB,
				// @ts-expect-error TS2345, TS18048: current noUncheckedIndexedAccess diagnostic.
				toB: Math.max(current.toB, next.toB),
				// @ts-expect-error TS2488, TS18048: current noUncheckedIndexedAccess diagnostic.
				deleted: [...current.deleted, ...next.deleted],
				// @ts-expect-error TS2488, TS18048: current noUncheckedIndexedAccess diagnostic.
				inserted: [...current.inserted, ...next.inserted],
			};
		} else {
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			optimized.push(current);
			current = { ...next };
		}
	}

	// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
	optimized.push(current);
	return optimized;
}
