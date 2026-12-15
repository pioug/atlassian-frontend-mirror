import { waitFor } from '@testing-library/react';
import * as sinon from 'sinon';

import { EmojiResource } from '../../../../api/EmojiResource';
import { createRecordSelectionDefault } from '../../../../components/common/RecordSelectionDefault';
import { SearchSourceTypes, type EmojiProvider } from '../../../../types';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import { teamWaveEmoji } from '../_component-test-data';

const emojiId = { id: teamWaveEmoji.id, shortName: teamWaveEmoji.shortName };
const experience = ufoExperiences['emoji-selection-recorded'];

function createProvider(recordSelection?: EmojiProvider['recordSelection']): EmojiProvider {
	const provider: EmojiProvider = sinon.createStubInstance(EmojiResource);
	provider.recordSelection = recordSelection;
	return provider;
}

describe('createRecordSelectionDefault', () => {
	afterEach(() => jest.restoreAllMocks());

	it.each([
		[undefined, 'succeeded', 'success'],
		[new Error('Unable to record selection'), 'failed', 'failure'],
	] as const)(
		'forwards selection immediately and reports the recording result for %s',
		async (error, action, outcome) => {
			const start = jest.spyOn(experience, 'start').mockImplementation();
			const reportOutcome = jest.spyOn(experience, outcome).mockImplementation();
			const recordSelection = error
				? jest.fn().mockRejectedValue(error)
				: jest.fn().mockResolvedValue(undefined);
			const provider = createProvider(recordSelection);
			const onSelect = jest.fn();
			const fireAnalytics = jest.fn();
			const select = createRecordSelectionDefault(provider, onSelect, fireAnalytics);

			select(emojiId, teamWaveEmoji);

			expect(start).toHaveBeenCalledTimes(1);
			expect(recordSelection).toHaveBeenCalledWith(teamWaveEmoji);
			expect(onSelect).toHaveBeenCalledWith(emojiId, teamWaveEmoji, undefined);
			expect(fireAnalytics).not.toHaveBeenCalled();

			await waitFor(() => expect(reportOutcome).toHaveBeenCalledTimes(1));
			const [createEvent] = fireAnalytics.mock.calls[0];
			expect(createEvent(SearchSourceTypes.PICKER)).toEqual(
				expect.objectContaining({
					action,
					actionSubject: 'recordEmojiSelection',
					attributes: expect.objectContaining({
						emojiId: 'team-wave',
						source: SearchSourceTypes.PICKER,
					}),
				}),
			);
		},
	);

	it('forwards an unresolved emoji without attempting to record it', () => {
		const recordSelection = jest.fn();
		const onSelect = jest.fn();
		const select = createRecordSelectionDefault(createProvider(recordSelection), onSelect);

		select(emojiId, undefined);

		expect(recordSelection).not.toHaveBeenCalled();
		expect(onSelect).toHaveBeenCalledWith(emojiId, undefined, undefined);
	});

	it('allows providers without a selection recorder', () => {
		const onSelect = jest.fn();
		const fireAnalytics = jest.fn();
		const select = createRecordSelectionDefault(createProvider(), onSelect, fireAnalytics);

		select(emojiId, teamWaveEmoji);

		expect(onSelect).toHaveBeenCalledWith(emojiId, teamWaveEmoji, undefined);
		expect(fireAnalytics).not.toHaveBeenCalled();
	});

	it('still forwards the selection if the provider throws synchronously', () => {
		const error = new Error('Invalid selection');
		jest.spyOn(experience, 'start').mockImplementation();
		const recordSelection = jest.fn(() => {
			throw error;
		});
		const onSelect = jest.fn();
		const select = createRecordSelectionDefault(createProvider(recordSelection), onSelect);

		expect(() => select(emojiId, teamWaveEmoji)).toThrow(error);
		expect(onSelect).toHaveBeenCalledWith(emojiId, teamWaveEmoji, undefined);
	});
});
