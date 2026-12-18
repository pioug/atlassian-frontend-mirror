import memorizeOne, { type MemoizedFn } from 'memoize-one';

import { getBrowserInfo } from '@atlaskit/editor-common/browser';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

export const isAnchorSupported: MemoizedFn<() => boolean> = memorizeOne((): boolean => {
	if (window.CSS && window.CSS.supports) {
		return window.CSS.supports('anchor-name: --anchor');
	}
	return false;
});

export const isNativeStickySupported = (): boolean => {
	// Skip the CSS anchor positioning and Safari detection when the experiment is on.
	if (isExperimentEnabled('platform_editor_remove_ie11_table_guards')) {
		return true;
	}

	const safariVersion = getBrowserInfo().safari_version;
	const isBrowserSafari = !Number.isNaN(safariVersion);

	return (
		// Safari has a bug with position: sticky and content editable, so we don't support it
		!isBrowserSafari && isAnchorSupported()
	);
};
