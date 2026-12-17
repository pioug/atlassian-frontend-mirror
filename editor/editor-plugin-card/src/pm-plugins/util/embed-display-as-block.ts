import { akEditorFullPageNarrowBreakout } from '@atlaskit/editor-shared-styles/constants';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

/**
 * Whether a Smart Link with embed appearance displays as a block card in a narrow editor.
 *
 * With `platform_editor_add_allow_embed_display_as_block` on, only editors that set the
 * `allowEmbedDisplayAsBlock` card option get this behaviour. With it off,
 * `platform_editor_preview_panel_responsiveness` alone decides, as before the option existed.
 *
 * Once `platform_editor_add_allow_embed_display_as_block` has rolled out, clean up both experiments
 * so that only the option decides.
 */
export const isEmbedDisplayAsBlockEnabled = (
	allowEmbedDisplayAsBlock: boolean | undefined,
): boolean => {
	if (isExperimentEnabled('platform_editor_add_allow_embed_display_as_block')) {
		return allowEmbedDisplayAsBlock === true;
	}
	return isExperimentEnabled('platform_editor_preview_panel_responsiveness');
};

export const isEmbedRenderedAsBlockCard = (
	width: number | undefined,
	allowEmbedDisplayAsBlock: boolean | undefined,
): boolean =>
	Boolean(width && width <= akEditorFullPageNarrowBreakout) &&
	isEmbedDisplayAsBlockEnabled(allowEmbedDisplayAsBlock);
