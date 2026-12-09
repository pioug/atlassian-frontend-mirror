import type { FC, RefAttributes } from 'react';

import type { List } from 'react-virtualized/dist/commonjs/List';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { componentWithCondition } from '@atlaskit/platform-feature-flags-react/component-with-condition';

import { VirtualizedListWrapperCompiled } from './VirtualizedListWrapperCompiled';
import { VirtualizedListWrapperEmotion } from './VirtualizedListWrapperEmotion';
import type { VirtualizedListWrapperProps } from './VirtualizedListWrapperTypes';

const isQuickInsertInpExpEnabled = (): boolean =>
	isExperimentEnabled('platform_editor_quick_insert_inp');

export const VirtualizedListWrapper: FC<VirtualizedListWrapperProps & RefAttributes<List>> =
	componentWithCondition(
		isQuickInsertInpExpEnabled,
		VirtualizedListWrapperCompiled,
		VirtualizedListWrapperEmotion,
	);

VirtualizedListWrapper.displayName = 'VirtualizedListWrapper';
