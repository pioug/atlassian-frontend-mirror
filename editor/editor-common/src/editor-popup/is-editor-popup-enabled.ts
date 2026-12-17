import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { supportsEditorPopup } from './supports-editor-popup';

/**
 * Chooses the bounded host for a menu anchor. The experiment exposure fires only when the anchor
 * could show the host.
 */
export function isEditorPopupEnabled(
	anchor: HTMLElement | null | undefined,
): anchor is HTMLElement {
	return (
		supportsEditorPopup(anchor) && isExperimentEnabled('platform_editor_contextual_menu_bounds')
	);
}
