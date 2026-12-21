import type { Transform } from '@atlaskit/editor-prosemirror/transform';

/**
 * Bookkeeping that lets the history find the user's unconfirmed local items when an owned agent
 * batch lands on the rebased route (see `Branch.rebaseWithExternalEvents`).
 *
 * Both structures are keyed by the transaction, which is also the `origin` the collab plugin keeps
 * on every unconfirmed step. They live outside `HistoryState` and `Item`, so neither changes shape,
 * and nothing reads them unless a receive carries `unconfirmedOrigins`.
 */
let nextTransactionNumber = 1;
const numbers = new WeakMap<Transform, number>();
const positionFreeOrigins = new WeakSet<Transform>();

/**
 * Numbers undoable local transactions and records the position-free ones. A transaction keeps the
 * first number it got.
 */
export const transactionNumbers = {
	number(transform: Transform): number {
		let number = numbers.get(transform);
		if (number === undefined) {
			number = nextTransactionNumber++;
			numbers.set(transform, number);
		}
		return number;
	},

	get(transform: Transform): number | undefined {
		return numbers.get(transform);
	},

	/** Records a non-undoable local change that leaves every position unchanged. */
	markPositionFree(transform: Transform): void {
		positionFreeOrigins.add(transform);
	},

	isPositionFree(transform: Transform): boolean {
		return positionFreeOrigins.has(transform);
	},
};
