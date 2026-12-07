import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';

import { type EmojiDescription } from '../../../../types';
import { recordSelectionSucceededSli } from '../../../../util/analytics/recordSelectionSucceededSli';

const emoji: EmojiDescription = {
	id: '1f600',
	shortName: ':grinning:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
};

/**
 * Mimics analytics-next: the created event is cloned and the clone is fired on a channel.
 */
const createAnalyticsEventMock = () => {
	const fire = jest.fn();
	const createAnalyticsEvent = jest.fn((payload: AnalyticsEventPayload) => ({
		payload,
		clone: () => ({ payload, fire }),
	})) as unknown as jest.MockedFunction<CreateUIAnalyticsEvent>;
	return { createAnalyticsEvent, fire };
};

describe('recordSelectionSucceededSli', () => {
	it('fires a typeahead selection success event for the emoji on the editor channel', () => {
		const { createAnalyticsEvent, fire } = createAnalyticsEventMock();

		recordSelectionSucceededSli(emoji, { createAnalyticsEvent })();

		expect(createAnalyticsEvent).toHaveBeenCalledTimes(1);
		expect(createAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				packageName: expect.any(String),
				packageVersion: expect.any(String),
				source: 'typeahead',
				emojiId: '1f600',
				emojiType: 'STANDARD',
				emojiCategory: 'PEOPLE',
			},
		});
		expect(fire).toHaveBeenCalledTimes(1);
		expect(fire).toHaveBeenCalledWith('editor');
	});

	it('fires the event without emoji details when there is no emoji', () => {
		const { createAnalyticsEvent, fire } = createAnalyticsEventMock();

		recordSelectionSucceededSli(undefined, { createAnalyticsEvent })();

		expect(createAnalyticsEvent.mock.calls[0][0].attributes).toMatchObject({
			source: 'typeahead',
			emojiId: undefined,
			emojiType: undefined,
			emojiCategory: undefined,
		});
		expect(fire).toHaveBeenCalledWith('editor');
	});

	it('does not fire anything until the returned callback is invoked', () => {
		const { createAnalyticsEvent } = createAnalyticsEventMock();

		recordSelectionSucceededSli(emoji, { createAnalyticsEvent });

		expect(createAnalyticsEvent).not.toHaveBeenCalled();
	});

	it('returns nothing', () => {
		const { createAnalyticsEvent } = createAnalyticsEventMock();

		expect(recordSelectionSucceededSli(emoji, { createAnalyticsEvent })()).toBeUndefined();
	});

	it.each([
		['no options are given', undefined],
		['the options have no createAnalyticsEvent', {}],
		['createAnalyticsEvent is undefined', { createAnalyticsEvent: undefined }],
	])('does not throw when %s', (_description, options) => {
		expect(() => recordSelectionSucceededSli(emoji, options)()).not.toThrow();
	});
});
