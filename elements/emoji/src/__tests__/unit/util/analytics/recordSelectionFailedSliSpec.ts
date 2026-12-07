import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';

import { type EmojiDescription } from '../../../../types';
import { recordSelectionFailedSli } from '../../../../util/analytics/recordSelectionFailedSli';

const emoji: EmojiDescription = {
	id: '1f600',
	shortName: ':grinning:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
};

const error = new Error('Failed to record selection');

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

describe('recordSelectionFailedSli', () => {
	it('fires a typeahead selection failure event for the emoji on the editor channel', async () => {
		const { createAnalyticsEvent, fire } = createAnalyticsEventMock();

		await expect(recordSelectionFailedSli(emoji, { createAnalyticsEvent })(error)).rejects.toBe(
			error,
		);

		expect(createAnalyticsEvent).toHaveBeenCalledTimes(1);
		expect(createAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'failed',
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

	it('fires the event without emoji details when there is no emoji', async () => {
		const { createAnalyticsEvent, fire } = createAnalyticsEventMock();

		await expect(recordSelectionFailedSli(undefined, { createAnalyticsEvent })(error)).rejects.toBe(
			error,
		);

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

		recordSelectionFailedSli(emoji, { createAnalyticsEvent });

		expect(createAnalyticsEvent).not.toHaveBeenCalled();
	});

	it('rejects with the very same error it was given, so callers can keep handling it', async () => {
		const { createAnalyticsEvent } = createAnalyticsEventMock();

		const result = recordSelectionFailedSli(emoji, { createAnalyticsEvent })(error);

		await expect(result).rejects.toBe(error);
	});

	it.each([
		['no options are given', undefined],
		['the options have no createAnalyticsEvent', {}],
		['createAnalyticsEvent is undefined', { createAnalyticsEvent: undefined }],
	])('still rejects with the error when %s', async (_description, options) => {
		await expect(recordSelectionFailedSli(emoji, options)(error)).rejects.toBe(error);
	});
});
