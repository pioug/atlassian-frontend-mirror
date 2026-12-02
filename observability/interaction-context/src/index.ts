import { type Context, createContext } from 'react';

import type { HoldOptions } from './hold-options';

type TracePressOptions = {
	/** Set to true to start or rename a pending press during capture. Defaults to false. */
	pending?: boolean;
};

export interface InteractionContextType {
	/**
	 * Hold an in-progress interaction
	 *
	 * Usage:
	 * ```
	 * function MyLoading(){
	 *     const context = useContext(InteractionContext);
	 *
	 *     useLayoutEffect(() => {
	 *       if (!context) {
	 *         return context.hold(name)
	 *       }
	 *     }, [context, name]);
	 *
	 *     return <Spinner />
	 * }
	 *
	 * ```
	 */
	hold(name?: string, options?: HoldOptions): void | (() => void);

	/**
	 * Trace a press event
	 * Measures from your trigger (e.g., a button click)
	 *
	 * Usage:
	 * ```
	 * function MyComponent(){
	 *     const context = useContext(InteractionContext)
	 *
	 *     const onClick = (event: MouseEvent) => {
	 *       context.tracePress('event', event.timeStamp)
	 *       // handling the click event
	 *     };
	 *
	 *     return <Button onClick={onClick} />
	 * }
	 *
	 * ```
	 * Pass the click timestamp to measure input delay. Use `{ pending: true }` in capture
	 * to start or rename a pending press. By default, this starts a press directly.
	 */
	tracePress(name: string | undefined, timestamp?: number, options?: TracePressOptions): void;

	/** Confirm a pending press with the matching name during bubble. */
	confirmPendingPress?(name: string | undefined, timestamp?: number): void;
}

const interactionContext: Context<InteractionContextType | null> =
	createContext<InteractionContextType | null>(null);
export default interactionContext;
