import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';

import { createEvent } from './createEvent';

export const emojiPickerEvent = (
	action: string,
	attributes: {} | null = {},
	actionSubjectId?: string,
): AnalyticsEventPayload =>
	createEvent('ui', action, 'emojiPicker', actionSubjectId, attributes ?? undefined);
