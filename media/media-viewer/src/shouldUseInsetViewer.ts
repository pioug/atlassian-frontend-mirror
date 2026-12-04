import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { MediaViewerExtensions } from './components/types';

/** Target apps that use the inset viewer by default. */
const INSET_VIEWER_TARGET_APPS = new Set(['confluence_web', 'canvas_web', 'cc-databases_web']);

const isInsetViewerTargetApp = (): boolean => {
	const targetApp = FeatureGates.getTargetApp();
	return targetApp !== undefined && INSET_VIEWER_TARGET_APPS.has(targetApp);
};

/**
 * Whether the Media Viewer renders as an inset card. An explicit `extensions.useInsetViewer`
 * wins; otherwise it is on in the target apps above while the sidebar experiment is on.
 */
export const shouldUseInsetViewer = (extensions?: MediaViewerExtensions): boolean =>
	fg('cc_comments_inset_media_viewer') &&
	(extensions?.useInsetViewer ??
		// Read without exposure: the inset viewer shares the sidebar's rollout, and the sidebar is
		// exposed separately when it's shown.
		(UNSAFE_expValNoExposure('cc_comments_media_viewer_sidebar', 'isEnabled', false) &&
			isInsetViewerTargetApp()));
