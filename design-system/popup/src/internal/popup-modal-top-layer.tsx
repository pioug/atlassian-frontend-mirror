/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactNode } from 'react';

// `@compiled/react`: `Dialog`'s `xcss` prop is a `@compiled/react` `XCSSProp`.
import { cssMap, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';
import { createCloseEvent } from '@atlaskit/top-layer/create-close-event';
import { Dialog } from '@atlaskit/top-layer/dialog-content';

import type { PopupProps } from '../types';
import { getRequiredName } from './get-required-name';

/**
 * Where the legacy modal sits (`modalStyles` in `popper-wrapper.tsx`): at the top of the viewport,
 * `space.050` in from the edges, as wide as the viewport allows, and no taller than it.
 */
const styles = cssMap({
	dialog: {
		margin: '0px',
		insetBlockStart: token('space.050'),
		insetInlineStart: token('space.050'),
		insetInlineEnd: token('space.050'),
		width: 'auto',
		// The surface inside draws the shadow, so the `<dialog>` must not clip it.
		overflow: 'visible',
	},
	// `Dialog` has no height cap. The surface inside is the flex item that shrinks and scrolls.
	heightCap: {
		display: 'flex',
		flexDirection: 'column',
		maxHeight: `calc(100vh - 2 * ${token('space.050')})`,
	},
});

/**
 * **`UNSAFE_modal-below-sm` on the top layer**
 *
 * Below the `sm` breakpoint, a popup with `appearance="UNSAFE_modal-below-sm"` renders its surface
 * in this modal `Dialog` in place of the `Popover`, as legacy renders a modal there. It is not
 * anchored: it sits at the top of the viewport, over a blanket (the `::backdrop`).
 *
 * `Dialog` does the rest: Escape and a backdrop press ask `onClose` (nothing happens without
 * `onClose`), Tab stays inside, and focus moves in and returns as for a native modal `<dialog>`.
 * So the browser picks the initial focus: `setInitialFocusRef` and `UNSAFE__disableInitialAutoFocus`
 * have no effect here.
 */
export function PopupModalTopLayer({
	id,
	isOpen,
	label,
	titleId,
	onClose,
	testId,
	children,
}: {
	id: string | undefined;
	isOpen: boolean;
	label: string | undefined;
	titleId: string | undefined;
	onClose: PopupProps['onClose'];
	testId: string | undefined;
	children: ReactNode;
}): ReactNode {
	return (
		<Dialog
			id={id}
			isOpen={isOpen}
			onClose={({ reason }) => onClose?.(createCloseEvent({ reason }))}
			shouldAnimate
			{...getRequiredName({ label, titleId })}
			testId={testId && `${testId}--container`}
			xcss={styles.dialog}
		>
			<div css={styles.heightCap}>{children}</div>
		</Dialog>
	);
}
