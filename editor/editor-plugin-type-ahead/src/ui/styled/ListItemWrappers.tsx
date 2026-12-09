import type { FC, ForwardRefExoticComponent, RefAttributes } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import {
	CustomItemWrapperCompiled,
	ItemContentWrapperCompiled,
	ItemIconWrapperCompiled,
	SelectableButtonItemCompiled,
	SelectionFrameWrapperCompiled,
} from './ListItemWrappersCompiled';
import {
	CustomItemWrapperEmotion,
	ItemContentWrapperEmotion,
	ItemIconWrapperEmotion,
	SelectableButtonItemEmotion,
	SelectionFrameWrapperEmotion,
} from './ListItemWrappersEmotion';
import type {
	CustomItemWrapperProps,
	ItemContentWrapperProps,
	ItemIconWrapperProps,
	SelectableButtonItemProps,
	SelectionFrameWrapperProps,
} from './ListItemWrappersTypes';

export type ListItemWrapperSet = {
	CustomItemWrapper: ForwardRefExoticComponent<
		CustomItemWrapperProps & RefAttributes<HTMLDivElement>
	>;
	ItemContentWrapper: FC<ItemContentWrapperProps>;
	ItemIconWrapper: FC<ItemIconWrapperProps>;
	SelectableButtonItem: ForwardRefExoticComponent<
		SelectableButtonItemProps & RefAttributes<HTMLElement>
	>;
	SelectionFrameWrapper: FC<SelectionFrameWrapperProps>;
};

const emotionWrappers: ListItemWrapperSet = {
	CustomItemWrapper: CustomItemWrapperEmotion,
	ItemContentWrapper: ItemContentWrapperEmotion,
	ItemIconWrapper: ItemIconWrapperEmotion,
	SelectableButtonItem: SelectableButtonItemEmotion,
	SelectionFrameWrapper: SelectionFrameWrapperEmotion,
};

const compiledWrappers: ListItemWrapperSet = {
	CustomItemWrapper: CustomItemWrapperCompiled,
	ItemContentWrapper: ItemContentWrapperCompiled,
	ItemIconWrapper: ItemIconWrapperCompiled,
	SelectableButtonItem: SelectableButtonItemCompiled,
	SelectionFrameWrapper: SelectionFrameWrapperCompiled,
};

/**
 * Picks the Emotion or Compiled wrapper set. Call it once per list item and use the result for
 * every wrapper in that item, so a row never mixes variants and the experiment is read once.
 */
export const getListItemWrappers = (): ListItemWrapperSet =>
	isExperimentEnabled('platform_editor_quick_insert_inp') ? compiledWrappers : emotionWrappers;
