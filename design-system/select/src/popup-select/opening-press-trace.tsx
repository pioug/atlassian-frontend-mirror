import React, { type MutableRefObject, type ReactNode, useContext, useMemo } from 'react';

import noop from '@atlaskit/ds-lib/noop';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import InteractionContext from '@atlaskit/interaction-context';

export type TraceOpening = (event: MouseEvent | KeyboardEvent) => void;

type OpeningPressTraceProps = {
	interactionName: string | undefined;
	isOpen: boolean;
	/**
	 * Receives the function that starts the opening press. The popup calls it with the click or
	 * key event that opens it, before its state update and its callbacks, so that the work of
	 * opening is inside the interaction.
	 */
	traceOpeningRef: MutableRefObject<TraceOpening | null>;
	children: ReactNode;
};

/**
 * Rendered around the target of a popup that traces its openings. It lets the popup start the
 * opening press, and stops the target from starting React UFO presses, so that the press is not
 * aborted by its own trigger. Holds are kept.
 *
 * The interaction context is read here and not in the popup, so a popup that does not trace its
 * openings reads no context.
 */
export function OpeningPressTrace({
	interactionName,
	isOpen,
	traceOpeningRef,
	children,
}: OpeningPressTraceProps): React.JSX.Element {
	const context = useContext(InteractionContext);
	const value = useMemo(
		() => (context ? { ...context, tracePress: noop, confirmPendingPress: noop } : context),
		[context],
	);

	useLayoutEffect(() => {
		traceOpeningRef.current = (event) => {
			if (!isOpen && interactionName !== undefined) {
				context?.tracePress(interactionName, event.timeStamp);
			}
		};

		return () => {
			traceOpeningRef.current = null;
		};
	}, [context, interactionName, isOpen, traceOpeningRef]);

	return <InteractionContext.Provider value={value}>{children}</InteractionContext.Provider>;
}
