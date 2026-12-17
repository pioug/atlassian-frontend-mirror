import React from 'react';

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { IntlProvider, createIntl } from 'react-intl';

import EditorPanelIcon from '@atlaskit/icon/core/status-information';
import { MockedMediaClientProvider } from '@atlaskit/media-client-react/mocked-media-client-provider';
import type { Identifier } from '@atlaskit/media-client/identifier';
import { createMockedMediaApi } from '@atlaskit/media-client/test-helpers/mocked-media-api';
import { generateSampleFileItem } from '@atlaskit/media-test-data/sample-file-items';
import { fakeIntl } from '@atlaskit/media-test-helpers/fakeI18n';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { Header, type Props as HeaderProps } from '../../../header';
import { InsetViewerProvider } from '../../../insetViewerContext';
import { Header as HeaderWrapper } from '../../../styleWrappers';
import { ViewerIconButton } from '../../../viewer-icon-button';

jest.mock('../../../styleWrappers', () => {
	const original = jest.requireActual('../../../styleWrappers');
	return {
		...original,
		Header: jest.fn(original.Header),
	};
});
jest.mock('../../../viewer-icon-button', () => {
	const original = jest.requireActual('../../../viewer-icon-button');
	return { ...original, ViewerIconButton: jest.fn(original.ViewerIconButton) };
});

const externalIdentifierWithName: Identifier = {
	dataURI: 'some-external-src',
	name: 'some-name',
	mediaItemType: 'external-image',
};
const externalIdentifier: Identifier = {
	dataURI: 'some-external-src',
	mediaItemType: 'external-image',
};

const traceContext = { traceId: 'some-trace-id' };

describe('<Header />', () => {
	it('onSetArchiveSideBarVisible to be called with true if media type is archive', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingArchive();
		const { mediaApi } = createMockedMediaApi(fileItem);
		const onSetArchiveSideBarVisible = jest.fn();
		render(
			<IntlProvider locale="en">
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<Header
						intl={fakeIntl}
						identifier={identifier}
						onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
						traceContext={traceContext}
					/>
				</MockedMediaClientProvider>
			</IntlProvider>,
		);
		await waitFor(() => {
			expect(onSetArchiveSideBarVisible).toHaveBeenCalledWith(true);
		});

		await expect(document.body).toBeAccessible();
	});
	it('onSetArchiveSideBarVisible to be called with false if media type is not archive', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
		const { mediaApi } = createMockedMediaApi(fileItem);
		const onSetArchiveSideBarVisible = jest.fn();
		render(
			<IntlProvider locale="en">
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<Header
						intl={fakeIntl}
						identifier={identifier}
						onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
						traceContext={traceContext}
					/>
				</MockedMediaClientProvider>
			</IntlProvider>,
		);
		await waitFor(() => {
			expect(onSetArchiveSideBarVisible).toHaveBeenCalledWith(false);
		});

		await expect(document.body).toBeAccessible();
	});

	describe('archive sidebar visibility for non-ZIP archives (BMPT-7978)', () => {
		const renderHeaderForNonZipArchive = (onSetArchiveSideBarVisible: jest.Mock) => {
			// An archive whose mime type is NOT a ZIP family type (e.g. 7z).
			const [fileItem, identifier] = generateSampleFileItem.workingArchive({
				details: { mimeType: 'application/x-7z-compressed' },
			});
			const { mediaApi } = createMockedMediaApi(fileItem);
			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header
							intl={fakeIntl}
							identifier={identifier}
							onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
							traceContext={traceContext}
						/>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);
		};

		describe('platform_media_archive_zip_guard is on when the zip guard is enabled', () => {
			it('does NOT reserve the sidebar (avoids empty 300px gap) for a non-ZIP archive', async () => {
				passGate('platform_media_archive_zip_guard');

				const onSetArchiveSideBarVisible = jest.fn();
				renderHeaderForNonZipArchive(onSetArchiveSideBarVisible);
				await waitFor(() => {
					expect(onSetArchiveSideBarVisible).toHaveBeenCalledWith(false);
				});
			});
		});

		describe('platform_media_archive_zip_guard is off when the zip guard is disabled', () => {
			it('still reserves the sidebar for a non-ZIP archive (legacy behaviour)', async () => {
				failGate('platform_media_archive_zip_guard');

				const onSetArchiveSideBarVisible = jest.fn();
				renderHeaderForNonZipArchive(onSetArchiveSideBarVisible);
				await waitFor(() => {
					expect(onSetArchiveSideBarVisible).toHaveBeenCalledWith(true);
				});
			});
		});
	});

	it('shows the download button while loading', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
		const { mediaApi } = createMockedMediaApi(fileItem);
		const onSetArchiveSideBarVisible = jest.fn();
		render(
			<IntlProvider locale="en">
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<Header
						intl={fakeIntl}
						identifier={identifier}
						onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
						traceContext={traceContext}
					/>
				</MockedMediaClientProvider>
			</IntlProvider>,
		);
		await waitFor(() => {
			expect(screen.getByLabelText('Download')).toBeInTheDocument();
		});

		await expect(document.body).toBeAccessible();
	});

	describe('Metadata', () => {
		describe('decorative file type icon', () => {
			const renderWithFile = (name: string, mimeType: string) => {
				const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview({
					details: { name, mimeType },
				});
				const { mediaApi } = createMockedMediaApi(fileItem);
				render(
					<IntlProvider locale="en">
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<Header intl={fakeIntl} identifier={identifier} traceContext={traceContext} />
						</MockedMediaClientProvider>
					</IntlProvider>,
				);
			};

			it.each([
				{ name: 'attachment.png', mimeType: 'image/png', iconLabel: 'media-type' },
				{ name: 'attachment.gif', mimeType: 'image/gif', iconLabel: 'giphy' },
			])(
				'hides the $mimeType icon from assistive technology',
				async ({ name, mimeType, iconLabel }) => {
					passGate('platform_media_a11y_header_decorative_icon');
					renderWithFile(name, mimeType);

					expect(await screen.findByRole('heading', { name })).toBeVisible();
					expect(screen.getByTestId('media-viewer-file-type-icon')).toBeVisible();
					expect(screen.queryByRole('img', { name: iconLabel })).not.toBeInTheDocument();
				},
			);

			it('preserves the accessible icon label while the gate is off', async () => {
				failGate('platform_media_a11y_header_decorative_icon');
				renderWithFile('attachment.png', 'image/png');

				expect(await screen.findByRole('img', { name: 'media-type' })).toBeVisible();
			});
		});

		it('should work with external image identifier', async () => {
			const [fileItem] = generateSampleFileItem.workingImgWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const onSetArchiveSideBarVisible = jest.fn();
			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header
							intl={fakeIntl}
							identifier={externalIdentifierWithName}
							onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
							traceContext={traceContext}
						/>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			await waitFor(() => {
				expect(screen.getByText('some-name')).toBeInTheDocument();
			});

			await expect(document.body).toBeAccessible();
		});

		it('should default to dataURI as name when no name is passed in a external image identifier', async () => {
			const [fileItem] = generateSampleFileItem.workingImgWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const onSetArchiveSideBarVisible = jest.fn();
			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header
							intl={fakeIntl}
							identifier={externalIdentifier}
							onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
							traceContext={traceContext}
						/>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			await waitFor(() => {
				expect(screen.getByText('some-external-src')).toBeInTheDocument();
			});

			await expect(document.body).toBeAccessible();
		});

		it('should render file name as a heading level 1', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header intl={fakeIntl} identifier={identifier} traceContext={traceContext} />
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			const heading = await screen.findByRole('heading', { level: 1 });
			expect(heading).toBeVisible();
			expect(heading).toHaveTextContent('img.png');
			expect(heading).toHaveAttribute('id', 'media.media-viewer.file.name');

			await expect(document.body).toBeAccessible();
		});

		describe('File collectionName', () => {
			it('shows the title when loaded', async () => {
				const [fileItem, identifier] =
					generateSampleFileItem.workingImgWithRemotePreviewInRecentsCollection();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const onSetArchiveSideBarVisible = jest.fn();
				render(
					<IntlProvider locale="en">
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<Header
								intl={fakeIntl}
								identifier={identifier}
								onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
								traceContext={traceContext}
							/>
						</MockedMediaClientProvider>
					</IntlProvider>,
				);
				await waitFor(() => {
					expect(screen.getByText('img.png')).toBeInTheDocument();
				});

				await expect(document.body).toBeAccessible();
			});
		});

		describe('File metadata', () => {
			it('should render media type text and file size', async () => {
				const [fileItem, identifier] =
					generateSampleFileItem.workingImgWithRemotePreviewInRecentsCollection();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const onSetArchiveSideBarVisible = jest.fn();
				render(
					<IntlProvider locale="en">
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<Header
								intl={fakeIntl}
								identifier={identifier}
								onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
								traceContext={traceContext}
							/>
						</MockedMediaClientProvider>
					</IntlProvider>,
				);
				await waitFor(() => {
					expect(screen.getByText('img.png')).toBeInTheDocument();
				});
				expect(screen.getByTestId('media-viewer-file-metadata-text').textContent).toBe(
					'image · 41 KB',
				);

				await expect(document.body).toBeAccessible();
			});

			it('should not render file size if unavailable', async () => {
				const [fileItem] = generateSampleFileItem.workingImgWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const onSetArchiveSideBarVisible = jest.fn();
				render(
					<IntlProvider locale="en">
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<Header
								intl={fakeIntl}
								identifier={externalIdentifierWithName}
								onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
								traceContext={traceContext}
							/>
						</MockedMediaClientProvider>
					</IntlProvider>,
				);

				await waitFor(() => {
					expect(screen.getByText('some-name')).toBeInTheDocument();
				});
				expect(screen.getByTestId('media-viewer-file-metadata-text').textContent).toBe('image');

				await expect(document.body).toBeAccessible();
			});

			it('should render unknown type', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingUnknown();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const onSetArchiveSideBarVisible = jest.fn();
				render(
					<IntlProvider locale="en">
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<Header
								intl={fakeIntl}
								identifier={identifier}
								onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
								traceContext={traceContext}
							/>
						</MockedMediaClientProvider>
					</IntlProvider>,
				);
				await waitFor(() => {
					expect(screen.getByText('unknown.mp3')).toBeInTheDocument();
				});
				expect(screen.getByTestId('media-viewer-file-metadata-text').textContent).toBe(
					'unknown · 9.3 MB',
				);

				await expect(document.body).toBeAccessible();
			});
		});

		describe('Sidebar button', () => {
			it('should render sidebar button if sidebar component is present', async () => {
				const [fileItem, identifier] =
					generateSampleFileItem.workingImgWithRemotePreviewInRecentsCollection();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const onSetArchiveSideBarVisible = jest.fn();
				render(
					<IntlProvider locale="en">
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<Header
								intl={fakeIntl}
								identifier={identifier}
								onSetArchiveSideBarVisible={onSetArchiveSideBarVisible}
								extensions={{
									sidebar: {
										icon: (
											<EditorPanelIcon color="currentColor" spacing="spacious" label="sidebar" />
										),
										renderer: () => <div />,
									},
								}}
								traceContext={traceContext}
							/>
						</MockedMediaClientProvider>
					</IntlProvider>,
				);

				await waitFor(() => {
					expect(screen.getByText('img.png')).toBeInTheDocument();
				});

				expect(screen.getByLabelText('sidebar')).toBeInTheDocument();

				await expect(document.body).toBeAccessible();
			});
		});

		describe('Header actions', () => {
			// Shared file item used across all header action tests
			const [fileItem, identifier] =
				generateSampleFileItem.workingImgWithRemotePreviewInRecentsCollection();

			// Helper: build a single header action entry
			const makeAction = (
				overrides: Partial<
					NonNullable<
						NonNullable<React.ComponentProps<typeof Header>['extensions']>['headerActions']
					>[number]
				> = {},
			) => ({
				icon: <EditorPanelIcon color="currentColor" spacing="spacious" label="Comment" />,
				label: 'View comments',
				onClick: jest.fn(),
				...overrides,
			});

			// Helper: render a Header with the given extensions and optional extra props
			const renderHeaderWithActions = (
				extensions: React.ComponentProps<typeof Header>['extensions'],
				extraProps: Partial<React.ComponentProps<typeof Header>> = {},
			) => {
				const { mediaApi } = createMockedMediaApi(fileItem);
				return render(
					<IntlProvider locale="en">
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<Header
								intl={fakeIntl}
								identifier={identifier}
								onSetArchiveSideBarVisible={jest.fn()}
								extensions={extensions}
								traceContext={traceContext}
								{...extraProps}
							/>
						</MockedMediaClientProvider>
					</IntlProvider>,
				);
			};

			it('should render a button with the correct testId and aria-label when headerActions is provided', async () => {
				renderHeaderWithActions({ headerActions: [makeAction()] });

				await waitFor(() => {
					expect(screen.getByTestId('media-viewer-header-action-0')).toBeInTheDocument();
				});

				expect(screen.getByLabelText('View comments')).toBeInTheDocument();
				await expect(document.body).toBeAccessible();
			});

			it('should not render action buttons when headerActions is not provided', async () => {
				renderHeaderWithActions(undefined);

				// Wait for the header to render (download button is always present)
				await screen.findByLabelText('Download');

				expect(screen.queryByTestId('media-viewer-header-action-0')).not.toBeInTheDocument();
			});

			it('should call onClick with the identifier and a close action when clicked', async () => {
				const onClick = jest.fn();
				const onClose = jest.fn();
				renderHeaderWithActions({ headerActions: [makeAction({ onClick })] }, { onClose });

				await screen.findByTestId('media-viewer-header-action-0');

				fireEvent.click(screen.getByTestId('media-viewer-header-action-0'));

				expect(onClick).toHaveBeenCalledTimes(1);
				expect(onClick).toHaveBeenCalledWith(
					identifier,
					expect.objectContaining({ close: expect.any(Function) }),
				);
				await expect(document.body).toBeAccessible();
			});

			it('should invoke onClose when actions.close() is called from onClick', async () => {
				const onClose = jest.fn();
				renderHeaderWithActions(
					{ headerActions: [makeAction({ onClick: (_id, actions) => actions.close() })] },
					{ onClose },
				);

				await screen.findByTestId('media-viewer-header-action-0');

				fireEvent.click(screen.getByTestId('media-viewer-header-action-0'));

				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should hide the button when isVisible returns false', async () => {
				renderHeaderWithActions({
					headerActions: [makeAction({ isVisible: () => false })],
				});

				await screen.findByLabelText('Download');
				expect(screen.queryByTestId('media-viewer-header-action-0')).not.toBeInTheDocument();
			});

			it('should show the button when isVisible returns true', async () => {
				renderHeaderWithActions({
					headerActions: [makeAction({ isVisible: () => true })],
				});

				const button = await screen.findByTestId('media-viewer-header-action-0');
				expect(button).toBeInTheDocument();
			});

			it('should pass the identifier to the isVisible callback', async () => {
				const isVisible = jest.fn().mockReturnValue(true);
				renderHeaderWithActions({ headerActions: [makeAction({ isVisible })] });

				await waitFor(() => expect(isVisible).toHaveBeenCalledWith(identifier));
			});

			it('should render multiple buttons with correct testIds when multiple actions provided', async () => {
				renderHeaderWithActions({
					headerActions: [makeAction({ label: 'Action one' }), makeAction({ label: 'Action two' })],
				});

				await screen.findByTestId('media-viewer-header-action-0');

				expect(screen.getByTestId('media-viewer-header-action-0')).toHaveAttribute(
					'aria-label',
					'Action one',
				);
				expect(screen.getByTestId('media-viewer-header-action-1')).toHaveAttribute(
					'aria-label',
					'Action two',
				);
				await expect(document.body).toBeAccessible();
			});

			it('should render action buttons alongside sidebar button when both are provided', async () => {
				renderHeaderWithActions({
					sidebar: {
						icon: <EditorPanelIcon color="currentColor" spacing="spacious" label="sidebar" />,
						renderer: () => <div />,
					},
					headerActions: [makeAction()],
				});

				await screen.findByTestId('media-viewer-header-action-0');

				expect(screen.getByLabelText('sidebar')).toBeInTheDocument();
				expect(screen.getByLabelText('View comments')).toBeInTheDocument();
				await expect(document.body).toBeAccessible();
			});
		});
	});

	describe('fallback media name in header when media service name is missing (HOT-301450)', () => {
		it('should display fallback name when file has no name and fallbackMediaNameFetcher resolves', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithNoName();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const fetchedName = 'fallback-file-name.jpg';
			const fallbackMediaNameFetcher = jest.fn().mockResolvedValue(fetchedName);

			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header
							intl={fakeIntl}
							identifier={identifier}
							traceContext={traceContext}
							fallbackMediaNameFetcher={fallbackMediaNameFetcher}
						/>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			const fileName = await screen.findByTestId('media-viewer-file-name');
			await waitFor(() => expect(fileName).toHaveTextContent(fetchedName));
			expect(fallbackMediaNameFetcher).toHaveBeenCalledWith(fileItem.id);
		});

		it('should prefer file state name over fallback when file already has a name', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const fallbackMediaNameFetcher = jest.fn().mockResolvedValue('should-not-be-used.jpg');

			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header
							intl={fakeIntl}
							identifier={identifier}
							traceContext={traceContext}
							fallbackMediaNameFetcher={fallbackMediaNameFetcher}
						/>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			const fileName = await screen.findByTestId('media-viewer-file-name');
			await waitFor(() => expect(fileName).toHaveTextContent(fileItem.details.name));
			expect(fallbackMediaNameFetcher).not.toHaveBeenCalled();
		});

		it('should show "Unknown" when fallbackMediaNameFetcher rejects', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithNoName();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const fallbackMediaNameFetcher = jest.fn().mockRejectedValue(new Error('fetch failed'));

			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header
							intl={fakeIntl}
							identifier={identifier}
							traceContext={traceContext}
							fallbackMediaNameFetcher={fallbackMediaNameFetcher}
						/>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			const fileName = await screen.findByTestId('media-viewer-file-name');
			await waitFor(() => expect(fileName).toHaveTextContent('unknown'));
		});

		it('passes fallbackMediaName to ToolbarDownloadButton when file has no name', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithNoName();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const fetchedName = 'fallback-download-name.jpg';
			const fallbackMediaNameFetcher = jest.fn().mockResolvedValue(fetchedName);

			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<Header
							intl={fakeIntl}
							identifier={identifier}
							traceContext={traceContext}
							fallbackMediaNameFetcher={fallbackMediaNameFetcher}
						/>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			await waitFor(() => expect(fallbackMediaNameFetcher).toHaveBeenCalledWith(fileItem.id));

			const downloadButton = await screen.findByTestId('media-viewer-download-button');
			expect(downloadButton).toBeInTheDocument();
		});
	});

	describe('in inset mode', () => {
		const intl = createIntl({ locale: 'en' });
		const sidebar = {
			icon: <EditorPanelIcon label="sidebar" />,
			renderer: () => null,
		};

		beforeEach(() => {
			jest.mocked(HeaderWrapper).mockClear();
			jest.mocked(ViewerIconButton).mockClear();
		});

		const renderInsetHeader = (
			props: Partial<HeaderProps> = {},
			[fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview(),
		) => {
			const { mediaApi } = createMockedMediaApi(fileItem);
			render(
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<InsetViewerProvider isInsetViewer>
							<Header
								intl={intl}
								identifier={identifier}
								traceContext={traceContext}
								extensions={{ sidebar }}
								{...props}
							/>
						</InsetViewerProvider>
					</MockedMediaClientProvider>
				</IntlProvider>,
			);
		};

		it('should show the file name and size on one line', async () => {
			renderInsetHeader();

			expect(await screen.findByTestId('media-viewer-file-name')).toHaveTextContent(
				/^img\.png · \S+/,
			);
			expect(screen.queryByTestId('media-viewer-file-metadata-text')).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should stay visible when the other controls auto-hide', async () => {
			renderInsetHeader();

			await screen.findByTestId('media-viewer-file-name');
			expect(HeaderWrapper).toHaveBeenCalledWith(
				expect.objectContaining({ className: '' }),
				expect.anything(),
			);
		});

		it('should show a fallback name and a disabled download button when the file fails to load', async () => {
			const [, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
			const [otherFileItem] = generateSampleFileItem.workingVideo();
			renderInsetHeader({}, [otherFileItem, identifier]);

			await waitFor(() =>
				expect(screen.getByTestId('media-viewer-file-name')).toHaveTextContent('unknown'),
			);
			expect(screen.getByRole('button', { name: 'Download' })).toBeDisabled();
		});

		it('should order the actions download, sidebar toggle and close', async () => {
			renderInsetHeader();

			await waitFor(() => expect(screen.getByRole('button', { name: 'Download' })).toBeEnabled());
			expect(ViewerIconButton).toHaveBeenCalledWith(
				expect.objectContaining({ testId: 'media-viewer-download-button' }),
				expect.anything(),
			);
			expect(screen.getAllByRole('button')).toEqual([
				screen.getByRole('button', { name: 'Download' }),
				screen.getByRole('button', { name: /Show sidebar/ }),
				screen.getByRole('button', { name: 'Close' }),
			]);
		});

		it('should call onSidebarButtonClick and onClose from the header actions', () => {
			const onSidebarButtonClick = jest.fn();
			const onClose = jest.fn();
			renderInsetHeader({ onSidebarButtonClick, onClose });

			fireEvent.click(screen.getByRole('button', { name: /Show sidebar/ }));
			fireEvent.click(screen.getByRole('button', { name: 'Close' }));

			expect(onSidebarButtonClick).toHaveBeenCalledTimes(1);
			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('should label the sidebar toggle and give it the viewer ref', () => {
			const sidebarToggleRef = React.createRef<HTMLButtonElement>();
			renderInsetHeader({ sidebarToggleRef });

			expect(ViewerIconButton).toHaveBeenCalledWith(
				expect.objectContaining({
					testId: 'media-viewer-sidebar-button',
					label: 'Show sidebar',
					buttonRef: sidebarToggleRef,
				}),
				expect.anything(),
			);
		});

		it('should prefer the consumer label for the sidebar toggle', () => {
			renderInsetHeader({ extensions: { sidebar: { ...sidebar, label: 'Comments' } } });

			expect(screen.getByRole('button', { name: /Comments/ })).toBeInTheDocument();
		});

		it('should render consumer header actions as inset icon buttons', () => {
			const onClick = jest.fn();
			const onClose = jest.fn();
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
			const icon = <EditorPanelIcon label="" />;
			renderInsetHeader(
				{
					onClose,
					extensions: {
						sidebar,
						headerActions: [
							{ icon, label: 'Action', onClick },
							{ icon, label: 'Hidden action', onClick: jest.fn(), isVisible: () => false },
						],
					},
				},
				[fileItem, identifier],
			);

			expect(ViewerIconButton).toHaveBeenCalledWith(
				expect.objectContaining({
					testId: 'media-viewer-header-action-0',
					label: 'Action',
					iconBefore: icon,
				}),
				expect.anything(),
			);
			expect(ViewerIconButton).not.toHaveBeenCalledWith(
				expect.objectContaining({ label: 'Hidden action' }),
				expect.anything(),
			);

			fireEvent.click(screen.getByRole('button', { name: 'Action' }));
			expect(onClick).toHaveBeenCalledWith(identifier, { close: onClose });
		});

		it('should keep only the consumer header actions while the sidebar is open', () => {
			renderInsetHeader({
				isSidebarVisible: true,
				extensions: {
					sidebar,
					headerActions: [
						{ icon: <EditorPanelIcon label="" />, label: 'Action', onClick: jest.fn() },
					],
				},
			});

			// Download, the sidebar toggle and close move into the sidebar's own header.
			expect(screen.getAllByRole('button')).toEqual([
				screen.getByRole('button', { name: 'Action' }),
			]);
		});

		it('should not render a sidebar toggle without a sidebar', () => {
			renderInsetHeader({ extensions: {} });

			expect(screen.queryByTestId('media-viewer-sidebar-button')).not.toBeInTheDocument();
		});
	});
});
