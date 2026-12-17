import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';

import {
	getIndentationButtonsState,
	type IndentationButtons,
} from '../../pm-plugins/indentation-buttons';
import type { ToolbarListsIndentationPlugin } from '../../toolbarListsIndentationPluginType';

type UseIndentationStateProps = {
	allowHeadingAndParagraphIndentation: boolean;
	api?: ExtractInjectionAPI<ToolbarListsIndentationPlugin>;
	state?: EditorState;
};

export const useIndentationState = ({
	api,
	allowHeadingAndParagraphIndentation,
	state,
}: UseIndentationStateProps): IndentationButtons | undefined => {
	const { isIndentationAllowed, indentDisabled, outdentDisabled } =
		useSharedPluginStateWithSelector(api, ['indentation'], (states) => ({
			isIndentationAllowed: states.indentationState?.isIndentationAllowed,
			outdentDisabled: states.indentationState?.outdentDisabled,
			indentDisabled: states.indentationState?.indentDisabled,
		}));
	const {
		isInsideTask,
		indentDisabled: taskIndentDisabled,
		outdentDisabled: taskOutdentDisabled,
	} = useSharedPluginStateWithSelector(api, ['taskDecision'], (states) => ({
		isInsideTask: states.taskDecisionState?.isInsideTask,
		outdentDisabled: states.taskDecisionState?.outdentDisabled,
		indentDisabled: states.taskDecisionState?.indentDisabled,
	}));

	if (!state) {
		return undefined;
	}

	return getIndentationButtonsState(
		state,
		allowHeadingAndParagraphIndentation,
		{
			isInsideTask: isInsideTask ?? false,
			indentDisabled: taskIndentDisabled ?? false,
			outdentDisabled: taskOutdentDisabled ?? false,
		},
		{
			isIndentationAllowed,
			indentDisabled,
			outdentDisabled,
		},
		api?.list.actions.isInsideListItem,
	);
};
