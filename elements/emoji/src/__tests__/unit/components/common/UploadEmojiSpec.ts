import { waitFor } from '@testing-library/react';

import { uploadEmoji } from '../../../../components/common/UploadEmoji';
import { messages } from '../../../../components/i18n';
import type { EmojiProvider, EmojiUpload } from '../../../../types';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import { teamWaveEmoji } from '../_component-test-data';

const upload: EmojiUpload = {
	dataURL: 'data:image/png;base64,d2F2ZQ==',
	filename: 'wave.png',
	name: 'Team wave',
	shortName: ':team-wave:',
	height: 24,
	width: 24,
};

const experience = ufoExperiences['emoji-uploaded'];

function createUploadProvider(uploadCustomEmoji: jest.Mock): EmojiProvider {
	return {
		isUploadSupported: () => true,
		prepareForUpload: jest.fn(),
		uploadCustomEmoji,
	} as unknown as EmojiProvider;
}

describe('uploadEmoji', () => {
	afterEach(() => jest.restoreAllMocks());

	it.each([false, true])(
		'clears the error and reports a successful upload with retry=%s',
		async (retry) => {
			const start = jest.spyOn(experience, 'start').mockImplementation();
			const success = jest.spyOn(experience, 'success').mockImplementation();
			const uploadCustomEmoji = jest.fn().mockResolvedValue(teamWaveEmoji);
			const setError = jest.fn();
			const onSuccess = jest.fn();
			const fireAnalytics = jest.fn();

			uploadEmoji(
				upload,
				createUploadProvider(uploadCustomEmoji),
				setError,
				onSuccess,
				fireAnalytics,
				retry,
			);

			expect(setError.mock.calls).toEqual([[undefined]]);
			expect(start).toHaveBeenCalledTimes(1);
			expect(uploadCustomEmoji).toHaveBeenCalledWith(upload, retry);
			await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(teamWaveEmoji));
			expect(success).toHaveBeenCalledTimes(1);
			expect(fireAnalytics).toHaveBeenCalledWith(
				expect.objectContaining({ action: 'finished', actionSubject: 'emojiUploader' }),
			);
		},
	);

	it.each([
		[new Error('uploadCustomEmoji timed out'), messages.emojiUploadTimeout],
		[new Error('Forbidden'), messages.emojiUploadFailed],
		['Network connection lost', messages.emojiUploadFailed],
	])('reports the upload error %s with the appropriate message', async (error, message) => {
		jest.spyOn(experience, 'start').mockImplementation();
		const failure = jest.spyOn(experience, 'failure').mockImplementation();
		const logError = jest.spyOn(console, 'error').mockImplementation();
		const setError = jest.fn();
		const onSuccess = jest.fn();
		const fireAnalytics = jest.fn();

		uploadEmoji(
			upload,
			createUploadProvider(jest.fn().mockRejectedValue(error)),
			setError,
			onSuccess,
			fireAnalytics,
			false,
		);

		await waitFor(() => expect(setError.mock.calls).toEqual([[undefined], [message]]));
		expect(logError).toHaveBeenCalledWith('Unable to upload emoji', error);
		expect(onSuccess).not.toHaveBeenCalled();
		expect(failure).toHaveBeenCalledWith(
			expect.objectContaining({ metadata: expect.objectContaining({ source: 'UploadEmoji' }) }),
		);
		expect(fireAnalytics).toHaveBeenCalledWith(
			expect.objectContaining({
				action: 'failed',
				attributes: expect.objectContaining({ reason: message.defaultMessage }),
			}),
		);
	});

	it('only clears the previous error if the provider does not support uploads', () => {
		const start = jest.spyOn(experience, 'start');
		const setError = jest.fn();
		const onSuccess = jest.fn();
		const fireAnalytics = jest.fn();

		uploadEmoji(upload, {} as EmojiProvider, setError, onSuccess, fireAnalytics, false);

		expect(setError.mock.calls).toEqual([[undefined]]);
		expect(start).not.toHaveBeenCalled();
		expect(onSuccess).not.toHaveBeenCalled();
		expect(fireAnalytics).not.toHaveBeenCalled();
	});
});
