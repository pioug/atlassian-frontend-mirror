import { getDocument } from '@atlaskit/browser-apis';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';

import { setStyle } from '../internal/set-style';

type TApplied = {
	// Puts back the value of `overflow` that `document.body` had before the first lock.
	cleanup: () => void;
	// The number of `DialogScrollLock`s that are active now.
	count: number;
};

/**
 * The lock that is applied to `document.body` now. `null` while no `DialogScrollLock` is active.
 *
 * More than one lock can be active (for example, a modal that opens a second modal), and the first
 * lock can be released before the lock that came after it. So the first lock sets `overflow` to
 * `hidden`, and the last release puts the value back. A lock that only put back the value that it
 * found left the page locked with no dialog open, or let the page scroll behind a dialog that was
 * still open.
 *
 * This is module-level: all locks of this copy of the package share it. Two copies of the package
 * on a page do not see the locks of each other.
 */
let applied: TApplied | null = null;

type TDialogScrollLockProps = {
	/**
	 * Whether the lock applies. The page is locked while this is `true`. The lock is released when
	 * this becomes `false`, or when React unmounts this component.
	 *
	 * Inside a `Dialog`, pass the same `isOpen` value that you pass to the `Dialog`.
	 */
	isOpen: boolean;
};

/**
 * __DialogScrollLock__
 *
 * Prevents background page scrolling while a dialog is open. Render it inside a `Dialog` and give
 * it the same `isOpen` value.
 *
 * Native `<dialog>.showModal()` makes background content _inert_ (not focusable or clickable), but
 * does **not** prevent scroll events from reaching the document body. This component fills that
 * gap: it sets `overflow: hidden` on `document.body` while `isOpen` is `true`.
 *
 * Inside a `Dialog`, the page stays locked for as long as the dialog is on the screen, its exit
 * animation included. `Dialog` keeps its children from the last open render while it closes, so
 * the lock still has `isOpen={true}` then. The lock is released when the exit ends and `Dialog`
 * unmounts its children. That can be just after a test sees the dialog as hidden, so a test waits
 * for the release.
 *
 * More than one `DialogScrollLock` can be active at the same time (for example, a modal that opens
 * a second modal). The page stays locked until the last of them is released, in any order. Then
 * `document.body` gets back the value of `overflow` that it had before the first lock.
 *
 * @example
 * ```tsx
 * import { Dialog } from '@atlaskit/top-layer/dialog-content';
 * import { DialogScrollLock } from '@atlaskit/top-layer/dialog-scroll-lock';
 *
 * <Dialog isOpen={isOpen} onClose={onClose} label="Settings">
 *   <DialogScrollLock isOpen={isOpen} />
 *   {children}
 * </Dialog>
 * ```
 */
export function DialogScrollLock({ isOpen }: TDialogScrollLockProps): null {
	useLayoutEffect(() => {
		if (!isOpen) {
			return;
		}
		const body = getDocument()?.body;
		if (!body) {
			return;
		}

		if (applied) {
			applied.count += 1;
		} else {
			applied = {
				cleanup: setStyle({ element: body, styles: [{ property: 'overflow', value: 'hidden' }] }),
				count: 1,
			};
		}

		return () => {
			if (!applied) {
				return;
			}
			applied.count -= 1;
			// `<=` and not `===`: if the count is ever below zero, the lock is still removed.
			if (applied.count <= 0) {
				applied.cleanup();
				applied = null;
			}
		};
	}, [isOpen]);

	return null;
}
