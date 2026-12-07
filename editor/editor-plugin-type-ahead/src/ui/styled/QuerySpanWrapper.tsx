import type { FC, RefAttributes } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { componentWithCondition } from '@atlaskit/platform-feature-flags-react/component-with-condition';

import { QuerySpanWrapperCompiled } from './QuerySpanWrapperCompiled';
import { QuerySpanWrapperEmotion } from './QuerySpanWrapperEmotion';
import type { QuerySpanWrapperProps } from './QuerySpanWrapperTypes';

const isQuickInsertInpExpEnabled = (): boolean =>
	isExperimentEnabled('platform_editor_quick_insert_inp');

export const QuerySpanWrapper: FC<QuerySpanWrapperProps & RefAttributes<HTMLSpanElement>> =
	componentWithCondition(
		isQuickInsertInpExpEnabled,
		QuerySpanWrapperCompiled,
		QuerySpanWrapperEmotion,
	);

QuerySpanWrapper.displayName = 'QuerySpanWrapper';
