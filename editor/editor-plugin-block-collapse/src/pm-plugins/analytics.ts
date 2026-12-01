import { ACTION, ACTION_SUBJECT, EVENT_TYPE } from '@atlaskit/editor-common/analytics/types/enums';
import type { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { MODE, PLATFORMS } from '@atlaskit/editor-common/analytics/types/general-events';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { BlockCollapsePlugin } from '../blockCollapsePluginType';

export type ToggleInputMethod = INPUT_METHOD.BUTTON | INPUT_METHOD.KEYBOARD;

/**
 * Attaches a `heading toggled` track event for a user-initiated collapse or expand.
 * `expanded` is true when the toggle opens the section.
 */
export const attachToggleAnalytics = (
	api: ExtractInjectionAPI<BlockCollapsePlugin> | undefined,
	tr: Transaction,
	headingPos: number,
	expanded: boolean,
	inputMethod: ToggleInputMethod,
): void => {
	if (!isExperimentEnabled('platform_editor_collapsible_headings_analytics')) {
		return;
	}

	const headingLevel = tr.doc.nodeAt(headingPos)?.attrs.level;
	if (typeof headingLevel !== 'number') {
		return;
	}

	api?.analytics?.actions.attachAnalyticsEvent({
		action: ACTION.TOGGLED,
		actionSubject: ACTION_SUBJECT.HEADING,
		eventType: EVENT_TYPE.TRACK,
		attributes: {
			expanded,
			headingLevel,
			inputMethod,
			mode: MODE.EDITOR,
			platform: PLATFORMS.WEB,
		},
	})(tr);
};
