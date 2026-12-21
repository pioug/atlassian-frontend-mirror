import type { HeadingLevels } from '@atlaskit/editor-common/types/block-type';

import type { DividerWeight } from './ui/constants';

export type DividerTextStyle = HeadingLevels | 'normal' | 'small';

/**
 * The weight of the divider based on the text style applied to the label.
 *
 * Weight: 1 for small text, H6.
 * Weight: 2 for normal text, H4, H5.
 * Weight: 3 for H1, H2, H3.
 */
export const dividerWeightByTextStyle: Readonly<Record<DividerTextStyle, DividerWeight>> = {
	1: 3,
	2: 3,
	3: 3,
	4: 2,
	5: 2,
	6: 1,
	normal: 2,
	small: 1,
};
