import React from 'react';

import { useIntl } from 'react-intl';

import { tasksAndDecisionsMessages } from '@atlaskit/editor-common/messages/tasks-and-decisions';
import TopLayerPopupWithLightDismiss from '@atlaskit/editor-common/TopLayerPopupWithLightDismiss';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateSelector } from '@atlaskit/editor-common/useSharedPluginStateSelector';
import { findDomRefAtPos } from '@atlaskit/editor-prosemirror/utils';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import { closeRequestEditPopupAt } from '../../pm-plugins/helpers';
import type { TasksAndDecisionsPlugin } from '../../tasksAndDecisionsPluginType';
import { RequestToEditContent } from './RequestToEditContent';

export function TopLayerTaskRequest({
	dependencyApi,
	editorView,
}: {
	dependencyApi?: ExtractInjectionAPI<TasksAndDecisionsPlugin>;
	editorView: EditorView;
}): React.JSX.Element {
	const { formatMessage } = useIntl();
	const taskPosition = useSharedPluginStateSelector(
		dependencyApi,
		'taskDecision.openRequestToEditPopupAt',
	);
	const hasEditPermission = useSharedPluginStateSelector(
		dependencyApi,
		'taskDecision.hasEditPermission',
	);
	const target =
		!hasEditPermission && taskPosition
			? findDomRefAtPos(taskPosition, editorView.domAtPos.bind(editorView))
			: undefined;
	const onClose = () => closeRequestEditPopupAt(editorView);

	// Key the form to reset pending requests when switching tasks. Keep the popup mounted to return focus.
	return (
		<TopLayerPopupWithLightDismiss
			target={target instanceof HTMLElement ? target : undefined}
			isOpen={target instanceof HTMLElement}
			onClose={onClose}
			role="dialog"
			ariaLabel={formatMessage(tasksAndDecisionsMessages.editAccessTitle)}
		>
			<RequestToEditContent
				key={taskPosition}
				api={dependencyApi}
				editorView={editorView}
				onClose={onClose}
			/>
		</TopLayerPopupWithLightDismiss>
	);
}
