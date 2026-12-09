import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';

import { createEvent } from './createEvent';

export const skintoneSelectorEvent = (
	action: string,
	attributes: {} | null = {},
): AnalyticsEventPayload =>
	createEvent('ui', action, 'emojiSkintoneSelector', undefined, attributes ?? undefined);
