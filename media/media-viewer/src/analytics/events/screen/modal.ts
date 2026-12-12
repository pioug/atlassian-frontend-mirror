import type { ScreenEventPayload, ScreenAttributes } from '@atlaskit/media-common/analytics/types';

import { type WithIsInsetViewerAttributes } from '../..';

export type ModalEventPayload = ScreenEventPayload<
	ScreenAttributes & WithIsInsetViewerAttributes,
	'mediaViewerModal'
>;

export const createModalEvent = (isInsetViewer: boolean): ModalEventPayload => ({
	eventType: 'screen',
	action: 'viewed',
	actionSubject: 'mediaViewerModal',
	name: 'mediaViewerModal',
	attributes: { isInsetViewer },
});
