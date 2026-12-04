import React from 'react';

import { useIntl } from 'react-intl';

import { messages } from './messages';
import type {
	ExtensionParams,
	MultiBodiedExtensionActions,
	ReferenceEntity,
} from './types/extension-handler';
import type { Parameters } from './types/extension-parameters';
import { UnknownMacroPlaceholder } from './UnknownMacroPlaceholder';

function isUnknownConfluenceMacroWithBody(
	extensionNode: ExtensionParams<Parameters> | null,
): extensionNode is ExtensionParams<Parameters> {
	return (
		extensionNode !== null &&
		extensionNode.type === 'extension' &&
		extensionNode.extensionType === 'com.atlassian.confluence.macro.core' &&
		!!extensionNode.parameters?.macroParams?.__bodyContent?.value
	);
}

// The first five props are the ones a lazy wrapper passes to its loading component.
type ExtensionLoadingProps = {
	actions?: MultiBodiedExtensionActions;
	error?: Error | null;
	isLoading: boolean;
	loadingFallback?: React.ReactNode;
	node: ExtensionParams<Parameters> | null;
	pastDelay: boolean;
	references?: ReferenceEntity[];
	retry: () => void;
	showUnknownMacroPlaceholder?: boolean;
	timedOut: boolean;
};

/**
 * What an extension node shows while it loads, and when loading or rendering it fails.
 *
 * Shared by both ways of rendering an extension node from a manifest (`getNodeRenderer` and
 * `getResolvedNodeRenderer`), so a failing extension looks the same whichever way it was resolved.
 */
export function ExtensionLoading(props: ExtensionLoadingProps): React.JSX.Element | null {
	const intl = useIntl();
	const extensionNode = props.node;

	if (!props.error && !props.timedOut && props.loadingFallback) {
		return <>{props.loadingFallback}</>;
	}

	if (props.error || props.timedOut) {
		// eslint-disable-next-line no-console
		console.error('Error rendering extension', props.error);
		if (
			props.error &&
			props.showUnknownMacroPlaceholder &&
			extensionNode &&
			isUnknownConfluenceMacroWithBody(extensionNode)
		) {
			return <UnknownMacroPlaceholder extensionNode={extensionNode} />;
		}
		return <div>{intl.formatMessage(messages.extensionLoadingError)}</div>;
	} else {
		return null;
	}
}
