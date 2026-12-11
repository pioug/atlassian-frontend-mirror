import React from 'react';

import { IntlProvider } from 'react-intl';

import type { FileState } from '@atlaskit/media-state/file-state';
import { fakeMediaClient } from '@atlaskit/media-test-helpers/fakeMediaClient';
import { failGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';

import { FileCard, type FileCardProps } from '../../fileCard';

const mockUseFileState = jest.fn<{ fileState?: FileState }, []>();
const mediaClient = fakeMediaClient();

jest.mock('@atlaskit/media-client-react/use-file-state', () => ({
	useFileState: () => mockUseFileState(),
}));
jest.mock('@atlaskit/media-client-react/use-media-client', () => ({
	useMediaClient: () => mediaClient,
}));
jest.mock('@atlaskit/media-file-preview/use-file-preview', () => ({
	useFilePreview: () => ({
		preview: undefined,
		status: 'loading',
		copyNodeRef: { current: null },
	}),
}));

const identifier = { id: 'attachment-id', mediaItemType: 'file' as const, collectionName: 'jira' };
const ssrItemDetails = {
	filename: 'attachment.pdf',
	mimetype: 'application/pdf',
	createdDate: 1730000000000,
};
const fileState: FileState = {
	status: 'processed',
	id: identifier.id,
	name: 'media-service.pdf',
	mimeType: 'application/pdf',
	createdAt: 1740000000000,
	size: 1024,
	mediaType: 'doc',
	artifacts: {},
	representations: {},
};

const renderCard = (props?: Partial<FileCardProps>) => {
	const onClick = jest.fn();
	const result = render(
		<IntlProvider locale="en">
			<FileCard
				identifier={identifier}
				isLazy={false}
				testId="attachment-card"
				onClick={onClick}
				shouldEnableDownloadButton
				{...props}
			/>
		</IntlProvider>,
	);
	return { ...result, onClick };
};

const clickMetadata = async (onClick: jest.Mock) => {
	await userEvent.click(screen.getByTestId('attachment-card'));
	return onClick.mock.calls[0][0].mediaItemDetails;
};

describe('attachment metadata fallback', () => {
	beforeEach(() => {
		failGate('platform_media_ssr_data_seed');
		mockUseFileState.mockReturnValue({ fileState: undefined });
		jest.mocked(mediaClient.file.downloadBinary).mockClear();
	});

	it('renders supplied attachment metadata while the media state is unavailable', async () => {
		const { container, onClick } = renderCard({ ssrItemDetails });
		expect(screen.getByTestId('title-box-header')).toHaveTextContent(ssrItemDetails.filename);
		expect(await clickMetadata(onClick)).toEqual({
			id: identifier.id,
			name: ssrItemDetails.filename,
			mimeType: ssrItemDetails.mimetype,
			createdAt: ssrItemDetails.createdDate,
		});
		await userEvent.click(screen.getByRole('button', { name: /Download$/ }));
		await waitFor(() =>
			expect(mediaClient.file.downloadBinary).toHaveBeenCalledWith(
				identifier.id,
				ssrItemDetails.filename,
				identifier.collectionName,
				expect.any(Object),
			),
		);
		await expect(container).toBeAccessible();
	});

	it.each([true, false])(
		'prefers populated media state metadata (attachment details supplied: %s)',
		async (hasAttachmentDetails) => {
			mockUseFileState.mockReturnValue({ fileState });
			const { onClick } = renderCard({
				ssrItemDetails: hasAttachmentDetails ? ssrItemDetails : undefined,
			});
			expect(screen.getByTestId('title-box-header')).toHaveTextContent(fileState.name!);
			expect(await clickMetadata(onClick)).toMatchObject({
				name: fileState.name,
				mimeType: fileState.mimeType,
				createdAt: fileState.createdAt,
				size: fileState.size,
				mediaType: fileState.mediaType,
				processingStatus: 'succeeded',
			});
		},
	);

	it('fills empty media state metadata from supplied attachment details', async () => {
		mockUseFileState.mockReturnValue({
			fileState: { ...fileState, name: '', mimeType: '', createdAt: 0 },
		});
		const { onClick } = renderCard({ ssrItemDetails });
		expect(screen.getByTestId('title-box-header')).toHaveTextContent(ssrItemDetails.filename);
		expect(await clickMetadata(onClick)).toMatchObject({
			name: ssrItemDetails.filename,
			mimeType: ssrItemDetails.mimetype,
			createdAt: ssrItemDetails.createdDate,
		});
	});

	it('normalizes empty media values without supplied attachment details', async () => {
		mockUseFileState.mockReturnValue({
			fileState: { ...fileState, name: '', mimeType: '', createdAt: 0 },
		});
		const { onClick } = renderCard();
		expect(await clickMetadata(onClick)).toStrictEqual({
			id: identifier.id,
			name: undefined,
			size: fileState.size,
			mimeType: undefined,
			createdAt: undefined,
			mediaType: fileState.mediaType,
			processingStatus: 'succeeded',
			failReason: undefined,
		});
	});

	it('includes undefined metadata keys while the media state and attachment details are unavailable', async () => {
		const { onClick } = renderCard();
		expect(await clickMetadata(onClick)).toStrictEqual({
			id: identifier.id,
			name: undefined,
			mimeType: undefined,
			createdAt: undefined,
		});
	});

	it('prefers the filename fallback fetcher over supplied attachment details', async () => {
		mockUseFileState.mockReturnValue({ fileState: { ...fileState, name: '' } });
		const fallbackMediaNameFetcher = jest.fn().mockResolvedValue('fallback.pdf');
		const { onClick } = renderCard({ ssrItemDetails, fallbackMediaNameFetcher });
		await waitFor(() =>
			expect(screen.getByTestId('title-box-header')).toHaveTextContent('fallback.pdf'),
		);
		expect(await clickMetadata(onClick)).toMatchObject({ name: 'fallback.pdf' });
		await userEvent.click(screen.getByRole('button', { name: /Download$/ }));
		await waitFor(() =>
			expect(mediaClient.file.downloadBinary).toHaveBeenCalledWith(
				identifier.id,
				'fallback.pdf',
				identifier.collectionName,
				expect.any(Object),
			),
		);
	});
});
