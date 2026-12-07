import type { FC } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { componentWithCondition } from '@atlaskit/platform-feature-flags-react/component-with-condition';

import { MoreOptionsButtonWrapperCompiled } from './MoreOptionsButtonWrapperCompiled';
import { MoreOptionsButtonWrapperEmotion } from './MoreOptionsButtonWrapperEmotion';
import type { MoreOptionsButtonWrapperProps } from './MoreOptionsButtonWrapperTypes';

const isQuickInsertInpExpEnabled = (): boolean =>
	isExperimentEnabled('platform_editor_quick_insert_inp');

export const MoreOptionsButtonWrapper: FC<MoreOptionsButtonWrapperProps> = componentWithCondition(
	isQuickInsertInpExpEnabled,
	MoreOptionsButtonWrapperCompiled,
	MoreOptionsButtonWrapperEmotion,
);

MoreOptionsButtonWrapper.displayName = 'MoreOptionsButtonWrapper';
