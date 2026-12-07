import type { FC, RefAttributes } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { componentWithCondition } from '@atlaskit/platform-feature-flags-react/component-with-condition';

import { PopupContentWrapperCompiled } from './PopupContentWrapperCompiled';
import { PopupContentWrapperEmotion } from './PopupContentWrapperEmotion';
import type { PopupContentWrapperProps } from './PopupContentWrapperTypes';

const isQuickInsertInpExpEnabled = (): boolean =>
	isExperimentEnabled('platform_editor_quick_insert_inp');

export const PopupContentWrapper: FC<PopupContentWrapperProps & RefAttributes<HTMLDivElement>> =
	componentWithCondition(
		isQuickInsertInpExpEnabled,
		PopupContentWrapperCompiled,
		PopupContentWrapperEmotion,
	);

PopupContentWrapper.displayName = 'PopupContentWrapper';
