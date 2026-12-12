import type { UIEventPayload } from '@atlaskit/media-common/analytics/types';

import { type WithIsInsetViewerAttributes } from '../..';

export type SidebarActionType = 'opened' | 'closed';

export type SidebarEventPayload = UIEventPayload<
	WithIsInsetViewerAttributes,
	SidebarActionType,
	'mediaViewerSidebar'
>;

export const createSidebarEvent = (
	action: SidebarActionType,
	isInsetViewer: boolean,
): SidebarEventPayload => ({
	eventType: 'ui',
	action,
	actionSubject: 'mediaViewerSidebar',
	attributes: { isInsetViewer },
});
