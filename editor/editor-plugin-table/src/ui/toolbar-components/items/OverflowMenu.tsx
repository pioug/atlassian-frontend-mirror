import React from 'react';

import { useIntl } from 'react-intl';

import {
	ACTION,
	ACTION_SUBJECT,
	ACTION_SUBJECT_ID,
	EVENT_TYPE,
} from '@atlaskit/editor-common/analytics/types/enums';
import commonMessages from '@atlaskit/editor-common/messages';
import { ToolbarDropdownMenu } from '@atlaskit/editor-toolbar/toolbar-dropdown-menu';
import { SeparatorPosition, ToolbarSection } from '@atlaskit/editor-toolbar/toolbar-section';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';
import ShowMoreHorizontalIcon from '@atlaskit/icon/core/show-more-horizontal';

import type { Children, ParamsProps } from '../types';

export const OverflowSection = ({ children }: Children): React.JSX.Element => (
	<ToolbarSection hasSeparator={SeparatorPosition.START}>{children}</ToolbarSection>
);

export const OverflowMenu = ({
	children,
	params: { api },
}: ParamsProps & Children): React.JSX.Element | null => {
	const { formatMessage } = useIntl();
	const onClick = () =>
		api?.analytics?.actions.fireAnalyticsEvent({
			action: ACTION.CLICKED,
			actionSubject: ACTION_SUBJECT.BUTTON,
			actionSubjectId: ACTION_SUBJECT_ID.FLOATING_TOOLBAR_OVERFLOW,
			eventType: EVENT_TYPE.UI,
			attributes: { editorContentMode: api?.editorViewMode?.sharedState.currentState()?.mode },
		});
	const label = formatMessage(commonMessages.viewMore);
	return (
		<ToolbarDropdownMenu
			iconBefore={<ShowMoreHorizontalIcon label="" />}
			label={label}
			// testId is used to return focus to the trigger on Escape.
			testId="table-overflow-dropdown-trigger"
			tooltipComponent={<ToolbarTooltip content={label} />}
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- re-renders only with the toolbar
			onClick={onClick}
		>
			{children}
		</ToolbarDropdownMenu>
	);
};
