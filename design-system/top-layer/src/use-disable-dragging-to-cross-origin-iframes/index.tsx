import { useEffect } from 'react';

import { combine } from '../internal/combine';
import { disableDraggingToCrossOriginIFramesForElement } from './element';
import { disableDraggingToCrossOriginIFramesForExternal } from './external';
import { disableDraggingToCrossOriginIFramesForTextSelection } from './text-selection';

/**
 * __useDisableDraggingToCrossOriginIFrames__
 *
 * An optional workaround for a Chrome bug: drag and drop does not work in an element that is on
 * top of an iframe of another origin (https://issues.chromium.org/issues/362301053). A layer is
 * often on top of such an iframe.
 *
 * While a drag can start, and during a drag, each iframe of another origin gets
 * `pointer-events: none`. The fix covers drags of elements, of text selections and of external
 * items (for example, files).
 *
 * `Dialog` and `Popover` do not apply the fix. Call this hook when the content of your layer can
 * have drag and drop. `ModalDialog` (`@atlaskit/modal-dialog`) calls it for you.
 *
 * The fix is active while the component that calls the hook is mounted, and it changes the iframes
 * of the whole page. So call the hook in a component that is mounted only while the layer is open
 * (for example, a component in the content of a `Dialog`).
 *
 * @example
 * ```tsx
 * import { Dialog } from '@atlaskit/top-layer/dialog-content';
 * import { useDisableDraggingToCrossOriginIFrames } from '@atlaskit/top-layer/use-disable-dragging-to-cross-origin-iframes';
 *
 * // In the content of the `Dialog`: mounted only while the `Dialog` is open.
 * function DragFix() {
 *   useDisableDraggingToCrossOriginIFrames();
 *   return null;
 * }
 *
 * function Settings({ isOpen, onClose, children }) {
 *   return (
 *     <Dialog isOpen={isOpen} onClose={onClose} label="Settings">
 *       <DragFix />
 *       {children}
 *     </Dialog>
 *   );
 * }
 * ```
 */
export function useDisableDraggingToCrossOriginIFrames(): void {
	useEffect(() => {
		return combine(
			disableDraggingToCrossOriginIFramesForElement(),
			disableDraggingToCrossOriginIFramesForTextSelection(),
			disableDraggingToCrossOriginIFramesForExternal(),
		);
	}, []);
}
