import React from 'react';

import { ExtensionLoading } from './ExtensionLoading';
import type {
	ExtensionParams,
	MultiBodiedExtensionActions,
	ReferenceEntity,
} from './types/extension-handler';
import type { Parameters } from './types/extension-parameters';

export type NodeRendererProps = {
	actions?: MultiBodiedExtensionActions;
	isSelected?: boolean;
	loadingFallback?: React.ReactNode;
	node: ExtensionParams<Parameters>;
	references?: ReferenceEntity[];
	showUnknownMacroPlaceholder?: boolean;
};

const noop = (): void => {};

/**
 * The error fallback of an extension node renderer, used by `getNodeRenderer` and
 * `getResolvedNodeRenderer` alike.
 */
export function renderExtensionLoadingError(
	error: Error,
	props: NodeRendererProps,
): React.JSX.Element {
	// Needed because the old react-loadable (older code-splitting library) error handling behaviour might be relied on by extensions.
	// https://unpkg.com/react-loadable@5.2.2/lib/index.js
	return (
		<ExtensionLoading
			isLoading={false}
			pastDelay
			timedOut={false}
			error={error}
			retry={noop}
			// eslint-disable-next-line react/jsx-props-no-spreading
			{...props}
		/>
	);
}
