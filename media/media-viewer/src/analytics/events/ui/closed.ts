import { end } from 'perf-marks';

import type { UIEventPayload } from '@atlaskit/media-common/analytics/types';

import { type WithIsInsetViewerAttributes } from '../..';

export type ClosedInputType = 'button' | 'blanket' | 'escKey';

export interface ClosedAttributes extends WithIsInsetViewerAttributes {
	input: ClosedInputType;
	sessionDurationMs: number;
}

export type ClosedEventPayload = UIEventPayload<ClosedAttributes, 'closed', 'mediaViewer'>;

export const createClosedEvent = (
	input: ClosedInputType,
	isInsetViewer?: boolean,
): ClosedEventPayload => ({
	eventType: 'ui',
	action: 'closed',
	actionSubject: 'mediaViewer',
	attributes: {
		sessionDurationMs: end('MediaViewer.SessionDuration').duration || 0,
		input,
		isInsetViewer,
	},
});
