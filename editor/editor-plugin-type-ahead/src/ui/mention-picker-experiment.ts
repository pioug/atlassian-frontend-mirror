import { TypeAheadAvailableNodes } from '@atlaskit/editor-common/type-ahead';
import type { TypeAheadHandler } from '@atlaskit/editor-common/types/type-ahead';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

/**
 * Whether `platform_editor_mention_picker_responsiveness` applies to this typeahead. The experiment
 * is read only for the mention picker, so other typeaheads and registered menus fire no exposure.
 */
export const isMentionPickerResponsivenessEnabled = (
	triggerHandler: TypeAheadHandler | undefined,
): boolean =>
	triggerHandler?.id === TypeAheadAvailableNodes.MENTION &&
	!triggerHandler.registeredMenuKey &&
	isExperimentEnabled('platform_editor_mention_picker_responsiveness');
