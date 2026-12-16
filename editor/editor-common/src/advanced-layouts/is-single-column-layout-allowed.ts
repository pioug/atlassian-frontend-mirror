import { editorExperiment } from '@atlaskit/tmp-editor-statsig/editor-experiment';

/**
 * Single column layouts are on when the `single_column_layouts` experiment is on and advanced
 * layouts are allowed. Use `isSingleColumnLayoutEnabled` when an editor state is available; use this
 * when only the resolved `allowAdvancedLayouts` value is (for example from the block controls shared
 * state).
 */
export const isSingleColumnLayoutAllowed = (allowAdvancedLayouts: boolean): boolean =>
	allowAdvancedLayouts && editorExperiment('single_column_layouts', true);
