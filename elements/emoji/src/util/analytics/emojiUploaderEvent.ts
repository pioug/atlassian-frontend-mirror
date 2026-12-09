import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';

import { createEvent } from './createEvent';

export const emojiUploaderEvent = (
	action: string,
	actionSubjectId?: string,
	attributes?: {} | null,
): AnalyticsEventPayload =>
	createEvent('ui', action, 'emojiUploader', actionSubjectId, attributes ?? undefined);
