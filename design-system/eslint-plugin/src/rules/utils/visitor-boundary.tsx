// Wraps a visitor of a fast rule like errorBoundary wraps a listener, failing silently when the config of the file says so
export function visitorBoundary<
	Node,
	State extends { config: { failSilently?: boolean } },
	Context,
>(
	visitor: (node: Node, state: State, context: Context) => void,
): (node: Node, state: State, context: Context) => void {
	return (node, state, context) => {
		try {
			visitor(node, state, context);
		} catch (err) {
			if (!state.config.failSilently) {
				// eslint-disable-next-line no-console
				console.warn(err);
			}
		}
	};
}
