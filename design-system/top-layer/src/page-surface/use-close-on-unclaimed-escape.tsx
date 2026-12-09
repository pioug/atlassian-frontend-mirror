import { type RefObject } from 'react';

import { useUnclaimedEscape } from './use-unclaimed-escape';

type TUseCloseOnUnclaimedEscapeOptions = {
	isEnabled: boolean;
	/**
	 * Now `onEscape` in `useUnclaimedEscape`.
	 */
	onClose: (args: { event: KeyboardEvent }) => void;
	/**
	 * Now `shouldHandle` in `useUnclaimedEscape`.
	 */
	shouldClose?: (args: { event: KeyboardEvent }) => boolean;
	targetRef?: RefObject<HTMLElement | null>;
	surfaceRef?: RefObject<HTMLElement | null>;
};

/**
 * @deprecated Use `useUnclaimedEscape` from
 * `@atlaskit/top-layer/page-surface/use-unclaimed-escape`. It is the same hook with new names:
 * `onClose` is now `onEscape`, and `shouldClose` is now `shouldHandle`.
 */
export function useCloseOnUnclaimedEscape({
	isEnabled,
	onClose,
	shouldClose,
	targetRef,
	surfaceRef,
}: TUseCloseOnUnclaimedEscapeOptions): undefined {
	useUnclaimedEscape({
		isEnabled,
		onEscape: onClose,
		shouldHandle: shouldClose,
		targetRef,
		surfaceRef,
	});
}
