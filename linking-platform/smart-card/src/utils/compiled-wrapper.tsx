import React from 'react';

// The publish-time Compiled plugin removes named CC/CS imports but leaves their uses.
import * as compiledRuntime from '@compiled/react/runtime';

/**
 * Compiled's css-prop transform wraps an element in CC alongside a CS style child.
 * Inspect the original element in builds that keep this wrapper; function names can
 * change when the bundle is minified. The generated wrapper and this lookup
 * must resolve the same Compiled runtime instance.
 */
export const unwrapCompiled = (node: React.ReactNode): React.ReactNode => {
	let target = node;

	while (React.isValidElement(target) && target.type === compiledRuntime.CC) {
		let content: React.ReactNode | undefined;
		let contentCount = 0;

		React.Children.forEach(target.props.children, (child) => {
			if (React.isValidElement(child) && child.type === compiledRuntime.CS) {
				return;
			}
			content = child;
			contentCount += 1;
		});

		// Compiled emits one content child. Reject malformed wrappers instead of
		// accepting whichever sibling happened to be visited last.
		if (contentCount !== 1) {
			return undefined;
		}
		target = content;
	}

	return target;
};
