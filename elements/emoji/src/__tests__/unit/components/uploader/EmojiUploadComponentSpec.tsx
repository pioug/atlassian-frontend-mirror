import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { type Props as PickerProps } from '../../../../components/common/EmojiUploadPicker';
import EmojiUploadComponent from '../../../../components/uploader/EmojiUploadComponent';
import type { EmojiProvider, EmojiUpload } from '../../../../types';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

const mockOnSuccess = jest.fn();

jest.mock('../../../../components/common/EmojiUploadPicker', () => ({
	__esModule: true,
	default: ({
		errorMessage,
		onUploadEmoji,
		onUploadCancelled,
		onFileChooserClicked,
	}: PickerProps) => (
		<>
			<button onClick={onFileChooserClicked} type="button">
				Choose file
			</button>
			<button onClick={() => onUploadEmoji(mockUpload, false, mockOnSuccess)} type="button">
				Upload
			</button>
			<button onClick={onUploadCancelled} type="button">
				Cancel upload
			</button>
			{errorMessage}
		</>
	),
}));

const mockUpload: EmojiUpload = {
	dataURL: 'data:image/png;base64,d2F2ZQ==',
	filename: 'wave.png',
	name: 'Team wave',
	shortName: ':team-wave:',
	height: 24,
	width: 24,
};

function createProvider() {
	const prepareForUpload = jest.fn().mockResolvedValue(undefined);
	const uploadCustomEmoji = jest.fn().mockResolvedValue(teamWaveEmoji);
	const provider = {
		isUploadSupported: () => true,
		prepareForUpload,
		uploadCustomEmoji,
	} as unknown as EmojiProvider;
	return { provider, prepareForUpload, uploadCustomEmoji };
}

describe('EmojiUploadComponent', () => {
	afterEach(() => {
		jest.clearAllMocks();
		jest.restoreAllMocks();
	});

	it('prepares the provider on mount and before upload, relays success and aborts telemetry on unmount', async () => {
		const user = userEvent.setup();
		const { provider, prepareForUpload, uploadCustomEmoji } = createProvider();
		const onUploaderRef = jest.fn();
		const abort = jest.spyOn(ufoExperiences['emoji-uploaded'], 'abort').mockImplementation();
		const { unmount } = renderWithIntl(
			<EmojiUploadComponent emojiProvider={provider} onUploaderRef={onUploaderRef} />,
		);
		expect(prepareForUpload).toHaveBeenCalledTimes(1);
		expect(onUploaderRef).toHaveBeenCalledWith(expect.any(HTMLDivElement));

		await user.click(screen.getByRole('button', { name: 'Upload' }));

		expect(prepareForUpload).toHaveBeenCalledTimes(2);
		expect(uploadCustomEmoji).toHaveBeenCalledWith(mockUpload, false);
		expect(mockOnSuccess).toHaveBeenCalledTimes(1);

		unmount();
		expect(abort).toHaveBeenCalledWith(
			expect.objectContaining({ metadata: expect.objectContaining({ reason: 'unmount' }) }),
		);
	});

	it('shows preparation failure and clears it when a later upload succeeds', async () => {
		const user = userEvent.setup();
		const { provider, prepareForUpload, uploadCustomEmoji } = createProvider();
		renderWithIntl(<EmojiUploadComponent emojiProvider={provider} />);
		prepareForUpload.mockRejectedValueOnce(new Error('Token unavailable'));

		await user.click(screen.getByRole('button', { name: 'Upload' }));

		expect(screen.getByText('Upload failed')).toBeInTheDocument();
		expect(uploadCustomEmoji).not.toHaveBeenCalled();

		await user.click(screen.getByRole('button', { name: 'Upload' }));
		expect(screen.queryByText('Upload failed')).toBeNull();
		expect(mockOnSuccess).toHaveBeenCalledTimes(1);
	});
});
