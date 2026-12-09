import React, {
	type ReactNode,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';

import type { HoldOptions } from '@atlaskit/interaction-context/hold-options';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { isUFOEnabled } from '../config';
import UFOInteractionContext from '../interaction-context';
import UFOInteractionIDContext from '../interaction-id-context';
import { subscribeToInteractionIdChanges } from '../interaction-id-context/subscribeToInteractionIdChanges';

const useLayoutEffectSAFE = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Custom hook to track changes to the interaction ID.
 * Uses a subscription system to automatically update when the interaction ID changes.
 */
function useInteractionIdValue() {
	const interactionId = useContext(UFOInteractionIDContext);
	const [currentId, setCurrentId] = useState(interactionId?.current || null);

	useLayoutEffectSAFE(() => {
		setCurrentId(interactionId?.current || null);

		const unsubscribe = subscribeToInteractionIdChanges((newId) => {
			setCurrentId(newId);
		});

		return unsubscribe;
	}, [interactionId]);

	return currentId;
}

/**
 * Render this whenever you're loading.
 *
 * Wrap loading elements
 * ```js
 * if (isLoading){
 *   return (
 *     <UFOLoadHold name="card">
 *       <Skeleton />
 *     </UFOLoadHold>
 *   )
 * }
 * ```
 *
 * Or render it as a sibling
 * ```
 * if (isLoading){
 *   return (
 *     <>
 *       <Skeleton />
 *       <UFOLoadHold name="card" />
 *   )
 * }
 * ```
 *
 * Or wrap your content conditionally
 * ```
 * return (
 *   <UFOLoadHold name="card" hold={isLoading}>
 *     <Card />
 *   </UFOLoadHold>
 * )
 * ```
 *
 * Or render as a sibling conditionally
 * ```
 * return (
 *   <>
 *     <Card />
 *     <UFOLoadHold name="card" hold={isLoading} />
 *   </>
 * )
 * ```
 */
type Props = {
	name: string;
	hold?: boolean;
	type?: HoldOptions['type'];
	/** Set to true when this hold renders a loading cue; defaults to false. Set before the hold starts. */
	isVisualHold?: boolean;
	children?: ReactNode;
	experimental?: boolean;
};

export default function UFOLoadHold({
	children,
	name,
	hold = true,
	type,
	isVisualHold,
}: Props): React.JSX.Element | null {
	// Check if UFO is enabled
	// Note: isUFOEnabled() returns a stable value based on config, so it's safe to call before hooks
	const ufoEnabled = isUFOEnabled();
	const captureSpinnerTime = ufoEnabled && fg('platform_ufo_loading_state_tst');
	const holdType = captureSpinnerTime ? type : undefined;
	const nextVisualHold = useRef<boolean | undefined>(undefined);

	// Keep the latest value for the next hold without restarting the active hold.
	useLayoutEffectSAFE(() => {
		if (captureSpinnerTime) {
			nextVisualHold.current = isVisualHold;
		}
	}, [captureSpinnerTime, isVisualHold]);

	const currentInteractionId = useInteractionIdValue();

	// react-18: useId instead
	const context = useContext(UFOInteractionContext);

	useLayoutEffectSAFE(() => {
		// Skip hold registration if UFO is disabled
		if (!ufoEnabled) {
			return;
		}
		if (hold && context != null) {
			const isVisualHoldAtStart = nextVisualHold.current;
			return captureSpinnerTime && (holdType !== undefined || isVisualHoldAtStart !== undefined)
				? context.hold(name, { type: holdType, isVisualHold: isVisualHoldAtStart })
				: context.hold(name);
		}
	}, [hold, context, name, currentInteractionId, ufoEnabled, captureSpinnerTime, holdType]);

	// react-18: can return children directly
	return children != null ? <>{children}</> : null;
}
