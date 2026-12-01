import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

/**
 * Carries a code block's start position on its container, for getPositionFromPoint. Code blocks are drawn by a
 * syntax highlighter without per-node positions. A dedicated attribute, not `data-renderer-start-pos`, so
 * annotation range mapping does not start treating code blocks as position pointers.
 */
export const CODE_BLOCK_START_POS_ATTRIBUTE = 'data-renderer-code-block-start-pos';

/** Attributes to spread on the code block container; empty leaves the position off. */
export const getCodeBlockStartPosAttributes = (
	startPos: number | undefined,
): { [CODE_BLOCK_START_POS_ATTRIBUTE]?: number } =>
	startPos !== undefined && isExperimentEnabled('platform_renderer_code_block_start_pos')
		? { [CODE_BLOCK_START_POS_ATTRIBUTE]: startPos }
		: {};
