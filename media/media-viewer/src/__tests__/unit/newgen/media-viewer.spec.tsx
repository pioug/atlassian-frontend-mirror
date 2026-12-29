import React from 'react';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import EditorPanelIcon from '@atlaskit/icon/core/status-information';
import { MockedMediaClientProvider } from '@atlaskit/media-client-react/mocked-media-client-provider';
import { getFileStreamsCache } from '@atlaskit/media-client/file-streams-cache';
import type { Identifier } from '@atlaskit/media-client/identifier';
import { createServerUnauthorizedError } from '@atlaskit/media-client/test-helpers';
import { createMockedMediaApi } from '@atlaskit/media-client/test-helpers/mocked-media-api';
import * as downloadUrlModule from '@atlaskit/media-common/downloadUrl';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { generateSampleFileItem } from '@atlaskit/media-test-data/sample-file-items';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { MediaViewer } from '../../../';
import * as fireAnalyticsModule from '../../../analytics/fireAnalytics';
import * as ufoWrapper from '../../../analytics/ufoExperiences';
import { loadMediaViewerChunk } from '../../../chunkLoaders';
import {
	type MediaViewerExtensions,
	type MediaViewerNavigationDirection,
} from '../../../components/types';
import { DownloadButton } from '../../../DownloadButton';
import { InsetSidebarHeader } from '../../../inset-sidebar-header';
import { InsetViewerProvider } from '../../../insetViewerContext';
import { List } from '../../../list';
import { nextNavButtonId, prevNavButtonId } from '../../../navigation';
import { shouldUseInsetViewer } from '../../../shouldUseInsetViewer';
import {
	BlanketCloseButton,
	ContentWrapper,
	InsetViewerLayout,
	MediaColumn,
	MediaFooterBar,
	MediaStage,
	SidebarColumn,
} from '../../../styleWrappers';
import { InsetViewerShell } from '../../../viewerFrame';
import { createMockedMediaClientProvider } from './utils/mockedMediaClientProvider/_MockedMediaClientProvider';

jest.mock('../../../list', () => {
	const original = jest.requireActual('../../../list');
	return { ...original, List: jest.fn(original.List) };
});
jest.mock('../../../DownloadButton', () => {
	const original = jest.requireActual('../../../DownloadButton');
	return { ...original, DownloadButton: jest.fn(original.DownloadButton) };
});
jest.mock('../../../insetViewerContext', () => {
	const original = jest.requireActual('../../../insetViewerContext');
	return { ...original, InsetViewerProvider: jest.fn(original.InsetViewerProvider) };
});
jest.mock('../../../inset-sidebar-header', () => {
	const original = jest.requireActual('../../../inset-sidebar-header');
	return { ...original, InsetSidebarHeader: jest.fn(original.InsetSidebarHeader) };
});
jest.mock('../../../viewerFrame', () => {
	const original = jest.requireActual('../../../viewerFrame');
	return { ...original, InsetViewerShell: jest.fn(original.InsetViewerShell) };
});
jest.mock('../../../styleWrappers', () => {
	const original = jest.requireActual('../../../styleWrappers');
	return {
		...original,
		BlanketCloseButton: jest.fn(original.BlanketCloseButton),
		ContentWrapper: jest.fn(original.ContentWrapper),
		InsetViewerLayout: jest.fn(original.InsetViewerLayout),
		MediaColumn: jest.fn(original.MediaColumn),
		MediaFooterBar: jest.fn(original.MediaFooterBar),
		MediaStage: jest.fn(original.MediaStage),
		SidebarColumn: jest.fn(original.SidebarColumn),
	};
});
jest.mock('../../../shouldUseInsetViewer', () => ({ shouldUseInsetViewer: jest.fn() }));

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failDataURIConversionOnce } from '@atlaskit/media-svg/mock-file-reader';

const fakeMediaClientConfig = {} as MediaClientConfig;

describe('<MediaViewer />', () => {
	const user = userEvent.setup();
	const onEvent = jest.fn();
	let fireAnalyticsMock: jest.SpyInstance;
	let mocksucceedMediaFileUfoExperience: jest.SpyInstance;
	let mockfailMediaFileUfoExperience: jest.SpyInstance;
	let mockstartMediaFileUfoExperience: jest.SpyInstance;

	beforeEach(() => {
		getFileStreamsCache().removeAll();
		jest.clearAllMocks();
		fireAnalyticsMock = jest.spyOn(fireAnalyticsModule, 'fireAnalytics');
		mocksucceedMediaFileUfoExperience = jest.spyOn(ufoWrapper, 'succeedMediaFileUfoExperience');
		mockfailMediaFileUfoExperience = jest.spyOn(ufoWrapper, 'failMediaFileUfoExperience');
		mockstartMediaFileUfoExperience = jest.spyOn(ufoWrapper, 'startMediaFileUfoExperience');
		jest.mocked(shouldUseInsetViewer).mockReturnValue(false);
	});

	afterEach(() => {
		fireAnalyticsMock.mockRestore();
		mocksucceedMediaFileUfoExperience.mockRestore();
		mockfailMediaFileUfoExperience.mockRestore();
		mockstartMediaFileUfoExperience.mockRestore();
		onEvent.mockClear();
	});

	// We are keeping the test for this data-testid since JIRA is still using it in their codebase to perform checks. Before removing this test, we need to ensure this 'media-viewer-popup' test id is not being used anywhere else in other codebases
	// Related ticket https://product-fabric.atlassian.net/browse/MPT-15
	it('should attach data-testid to the blanket', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingVideo();
		const { mediaApi } = createMockedMediaApi(fileItem);

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<MediaViewer
					selectedItem={identifier}
					items={[identifier]}
					collectionName={identifier.collectionName || ''}
					mediaClientConfig={fakeMediaClientConfig}
				/>
			</MockedMediaClientProvider>,
		);

		await waitFor(() => {
			// the query below should return a Blanket component, there is no other sure way to query the Blanket element at the moment rather than
			const blanketComponent = document.querySelector(
				'.media-viewer-popup[data-testid="media-viewer-popup"]',
			);
			expect(blanketComponent).toBeInTheDocument();
		});
	});

	it('should have the role dialog for blanket', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingVideo();
		const { mediaApi } = createMockedMediaApi(fileItem);
		// The viewer renders behind a lazy() boundary. Load its chunk here so a cold transform does not
		// count against findByRole's timeout, rather than relying on an earlier test to have loaded it.
		await loadMediaViewerChunk();

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<MediaViewer
					selectedItem={identifier}
					items={[identifier]}
					collectionName={identifier.collectionName || ''}
					mediaClientConfig={fakeMediaClientConfig}
				/>
			</MockedMediaClientProvider>,
		);

		const blanketComponent = await screen.findByRole('dialog');
		expect(blanketComponent).toBeVisible();
		expect(blanketComponent).toHaveAttribute('aria-modal', 'true');
		expect(blanketComponent).toHaveAttribute('aria-labelledby', 'media.media-viewer.file.name');

		// eslint-disable-next-line @atlassian/a11y/no-violation-count
		await expect(document.body).toBeAccessible({ violationCount: 1 });
	});

	describe('Closing Media Viewer', () => {
		it("should trigger onClose function Media Viewer on 'Escape' key press", async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const { unmount } = render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[]}
						onClose={() => unmountFunction()}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);
			const unmountFunction = unmount;

			// The presence of closeButton means that the mediaViewer opened
			const closeButton = screen.getByLabelText('Close');
			expect(closeButton).toBeInTheDocument();
			await user.keyboard('{Escape}');
			expect(closeButton).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should not trigger onClose function Media Viewer when clicking on other button on Header', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const { unmount } = render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[]}
						onClose={() => unmountFunction()}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);
			const unmountFunction = unmount;

			const downloadButton = screen.getByRole('button', {
				name: /download/i,
			});

			// The presence of closeButton means that the mediaViewer opened
			const closeButton = screen.getByLabelText('Close');
			expect(closeButton).toBeInTheDocument();
			fireEvent.click(downloadButton); // since default state of headerWrapperStyles is pointerEvents: 'none', we need to use fireEvent.click instead of user.click
			expect(closeButton).toBeInTheDocument();

			// eslint-disable-next-line @atlassian/a11y/no-violation-count
			await expect(document.body).toBeAccessible({ violationCount: 1 });
		});

		it('should trigger onClose function the Media Viewer when clicking on the Close button', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const { unmount } = render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						onClose={() => unmountFunction()}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);
			const unmountFunction = unmount;

			// The presence of closeButton means that the mediaViewer opened
			const closeButton = screen.getByLabelText('Close');
			expect(closeButton).toBeInTheDocument();
			fireEvent.click(closeButton);
			expect(closeButton).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		describe('focus return (platform_media_a11y_viewer_return_focus)', () => {
			const renderWithTrigger = () => {
				const [fileItem, identifier] = generateSampleFileItem.workingVideo();
				const { mediaApi } = createMockedMediaApi(fileItem);

				const Harness = () => {
					const [isOpen, setIsOpen] = React.useState(false);
					return (
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<button type="button" onClick={() => setIsOpen(true)}>
								Open attachment
							</button>
							{isOpen && (
								<MediaViewer
									selectedItem={identifier}
									items={[identifier]}
									onClose={() => setIsOpen(false)}
									collectionName={identifier.collectionName || ''}
									mediaClientConfig={fakeMediaClientConfig}
								/>
							)}
						</MockedMediaClientProvider>
					);
				};

				render(<Harness />);
				return screen.getByRole('button', { name: 'Open attachment' });
			};

			it('should return focus to the trigger when closed with Escape', async () => {
				passGate('platform_media_a11y_viewer_return_focus');
				const trigger = renderWithTrigger();

				await user.click(trigger);
				const closeButton = await screen.findByLabelText('Close');
				await waitFor(() => expect(trigger).not.toHaveFocus());

				await user.keyboard('{Escape}');
				expect(closeButton).not.toBeInTheDocument();
				await waitFor(() => expect(trigger).toHaveFocus());

				await expect(document.body).toBeAccessible();
			});

			it('should return focus to the trigger when closed with the Close button', async () => {
				passGate('platform_media_a11y_viewer_return_focus');
				const trigger = renderWithTrigger();

				await user.click(trigger);
				const closeButton = await screen.findByLabelText('Close');
				await waitFor(() => expect(trigger).not.toHaveFocus());

				fireEvent.click(closeButton);
				expect(closeButton).not.toBeInTheDocument();
				await waitFor(() => expect(trigger).toHaveFocus());

				await expect(document.body).toBeAccessible();
			});

			it('should not return focus to the trigger when the gate is off', async () => {
				failGate('platform_media_a11y_viewer_return_focus');
				const trigger = renderWithTrigger();

				await user.click(trigger);
				const closeButton = await screen.findByLabelText('Close');
				await waitFor(() => expect(trigger).not.toHaveFocus());

				await user.keyboard('{Escape}');
				expect(closeButton).not.toBeInTheDocument();
				await act(async () => {
					await new Promise((resolve) => setTimeout(resolve, 0));
				});
				expect(trigger).not.toHaveFocus();
			});
		});
	});

	describe('Analytics', () => {
		it('should trigger the screen event when the component loads', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<AnalyticsListener channel="media" onEvent={onEvent}>
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>
				</AnalyticsListener>,
			);
			expect(onEvent.mock.calls[0][0].payload).toEqual({
				action: 'viewed',
				actionSubject: 'mediaViewerModal',
				eventType: 'screen',
				name: 'mediaViewerModal',
				attributes: { isInsetViewer: false },
			});

			// eslint-disable-next-line @atlassian/a11y/no-violation-count
			await expect(document.body).toBeAccessible({ violationCount: 1 });
		});

		it('should send analytics when closed with button', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<AnalyticsListener channel="media" onEvent={onEvent}>
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>
				</AnalyticsListener>,
			);

			const closeButton = screen.getByLabelText('Close');
			fireEvent.click(closeButton);
			expect(onEvent).toHaveBeenCalled();
			// Here, we check if any event has been called with the attribute input = button, not just the last call.
			// This is because the onEvent call stack can get out of order sometimes due to React 18's batched updates
			expect(
				onEvent.mock.calls.some((call) => call[0].payload.attributes?.input === 'button'),
			).toBeTruthy();
		});

		// TODO: this test is flaky on pipeline, that's why its skipped for now and needs to be unskipped in the future

		/* it('should send analytics when closed with esc key', async () => {
      render(
        <AnalyticsListener channel="media" onEvent={onEvent}>
          <MockedMediaClientProvider
            mockedMediaApi={mediaApi}

          >
            <MediaViewer
              selectedItem={workingVideoIdentifier}
              items={[workingVideoIdentifier]}
            />
          </MockedMediaClientProvider>
        </AnalyticsListener>,
      );

      await user.keyboard('[Escape]');
      expect(onEvent).toHaveBeenCalled();
      const closeEvent: any =
        onEvent.mock.calls[onEvent.mock.calls.length - 1][0];
      expect(closeEvent.payload.attributes.input).toEqual('escKey');
    
    await expect(document.body).toBeAccessible();

    
    }); */
	});

	describe('Sidebar integration', () => {
		let sidebarExtension: MediaViewerExtensions;
		let mockSidebarRenderer: jest.Mock<any, any>;

		beforeEach(() => {
			mockSidebarRenderer = jest.fn().mockImplementation(() => <div>Sidebar Content</div>);

			sidebarExtension = {
				sidebar: {
					icon: <EditorPanelIcon color="currentColor" spacing="spacious" label="sidebar" />,
					renderer: mockSidebarRenderer,
				},
			};
		});

		describe('renderer', () => {
			it('should render sidebar with default selected identifier if not set in state', async () => {
				const [fileItem1, identifier1] = generateSampleFileItem.workingVideo();
				const [fileItem2, identifier2] = generateSampleFileItem.workingGif();
				const { mediaApi } = createMockedMediaApi([fileItem1, fileItem2]);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier1}
							items={[identifier2]}
							extensions={sidebarExtension}
							collectionName={identifier1.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				const sidebarButton = screen.getByLabelText('sidebar');
				fireEvent.click(sidebarButton);
				expect(screen.queryByText('Sidebar Content')).toBeInTheDocument();
				expect(mockSidebarRenderer).toHaveBeenLastCalledWith(identifier1, {
					close: expect.any(Function),
				});

				// eslint-disable-next-line @atlassian/a11y/no-violation-count
				await expect(document.body).toBeAccessible({ violationCount: 1 });
			});

			it('should render sidebar with selected identifier in state', async () => {
				const [fileItem1, identifier1] = generateSampleFileItem.workingVideo();
				const [fileItem2, identifier2] = generateSampleFileItem.workingGif();
				const { mediaApi } = createMockedMediaApi([fileItem1, fileItem2]);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier1}
							items={[identifier1, identifier2]}
							extensions={sidebarExtension}
							collectionName={identifier1.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				const sidebarButton = screen.getByLabelText('sidebar');

				fireEvent.click(sidebarButton);
				expect(screen.queryByText('Sidebar Content')).toBeInTheDocument();
				expect(mockSidebarRenderer).toHaveBeenLastCalledWith(identifier1, {
					close: expect.any(Function),
				});

				await user.keyboard('[ArrowRight]');
				expect(mockSidebarRenderer).toHaveBeenLastCalledWith(identifier2, {
					close: expect.any(Function),
				});

				await user.keyboard('[ArrowLeft]');
				expect(mockSidebarRenderer).toHaveBeenLastCalledWith(identifier1, {
					close: expect.any(Function),
				});

				await expect(document.body).toBeAccessible();
			});

			it("should not show sidebar if extensions is not defined or sidebar's renderer is not defined", async () => {
				const [fileItem1, identifier1] = generateSampleFileItem.workingVideo();
				const [fileItem2, identifier2] = generateSampleFileItem.workingGif();
				const { mediaApi } = createMockedMediaApi([fileItem1, fileItem2]);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier1}
							items={[identifier1]}
							collectionName={identifier1.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				const sidebarButton = screen.queryByLabelText('sidebar');
				expect(sidebarButton).not.toBeInTheDocument();

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier1}
							items={[identifier1, identifier2]}
							extensions={{}}
							collectionName={identifier1.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);
				expect(sidebarButton).not.toBeInTheDocument();

				// eslint-disable-next-line @atlassian/a11y/no-violation-count
				await expect(document.body).toBeAccessible({ violationCount: 1 });
			});
		});

		it('should toggle visibility of sidebar correctly', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						extensions={sidebarExtension}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);
			const sidebarButton = screen.getByLabelText('sidebar');
			fireEvent.click(sidebarButton);
			expect(screen.queryByText('Sidebar Content')).toBeInTheDocument();
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'opened',
					actionSubject: 'mediaViewerSidebar',
					attributes: { isInsetViewer: false },
				}),
				expect.anything(),
			);
			fireEvent.click(sidebarButton);
			expect(screen.queryByText('Sidebar Content')).not.toBeInTheDocument();
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'closed',
					actionSubject: 'mediaViewerSidebar',
					attributes: { isInsetViewer: false },
				}),
				expect.anything(),
			);

			// eslint-disable-next-line @atlassian/a11y/no-violation-count
			await expect(document.body).toBeAccessible({ violationCount: 1 });
		});
	});

	describe('Inset viewer', () => {
		const insetOnlyComponents = [
			BlanketCloseButton,
			InsetViewerLayout,
			InsetViewerShell,
			MediaColumn,
			MediaStage,
		];

		beforeEach(() => {
			[...insetOnlyComponents, InsetViewerProvider].forEach((component) =>
				jest.mocked(component).mockClear(),
			);
		});

		const renderViewer = (
			extensions?: MediaViewerExtensions,
			onClose?: () => void,
			generateItem: () => [any, any] = generateSampleFileItem.workingVideo,
		) => {
			const [fileItem, identifier] = generateItem();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						extensions={extensions}
						onClose={onClose}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);
		};

		it.each([false, true])(
			'should render the inset presentation: %s when shouldUseInsetViewer returns it',
			async (isInsetViewer) => {
				jest.mocked(shouldUseInsetViewer).mockReturnValue(isInsetViewer);
				const extensions: MediaViewerExtensions = { useInsetViewer: true };
				renderViewer(extensions);

				expect(shouldUseInsetViewer).toHaveBeenCalledWith(extensions);
				expect(InsetViewerProvider).toHaveBeenLastCalledWith(
					expect.objectContaining({ isInsetViewer }),
					expect.anything(),
				);
				insetOnlyComponents.forEach((component) =>
					expect(jest.mocked(component).mock.calls.length > 0).toBe(isInsetViewer),
				);

				// eslint-disable-next-line @atlassian/a11y/no-violation-count
				await expect(document.body).toBeAccessible({ violationCount: 1 });
			},
		);

		it.each([
			{ presentation: 'overlay', isInset: false, variant: 'default' },
			{ presentation: 'inset', isInset: true, variant: 'insetText' },
		])(
			'should render the error view download button with the $variant variant in the $presentation presentation',
			async ({ isInset, variant }) => {
				jest.mocked(shouldUseInsetViewer).mockReturnValue(isInset);
				renderViewer({}, undefined, generateSampleFileItem.failedVideo);

				await screen.findByTestId('media-viewer-error-download-button');
				expect(DownloadButton).toHaveBeenCalledWith(
					expect.objectContaining({ testId: 'media-viewer-error-download-button', variant }),
					expect.anything(),
				);
			},
		);

		it('should close and fire a blanket close event from the blanket close button', () => {
			jest.mocked(shouldUseInsetViewer).mockReturnValue(true);
			const onClose = jest.fn();
			renderViewer({}, onClose);

			act(() => jest.mocked(BlanketCloseButton).mock.lastCall?.[0].onClick());

			expect(onClose).toHaveBeenCalledTimes(1);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'closed',
					actionSubject: 'mediaViewer',
					attributes: expect.objectContaining({ input: 'blanket', isInsetViewer: true }),
				}),
				expect.anything(),
			);
		});

		it.each([
			{ presentation: 'overlay', isInset: false, closes: true },
			{ presentation: 'inset', isInset: true, closes: false },
		])(
			'should close on an SVG surface click in the $presentation presentation: $closes',
			async ({ isInset, closes }) => {
				jest.mocked(shouldUseInsetViewer).mockReturnValue(isInset);
				const onClose = jest.fn();
				renderViewer({}, onClose, generateSampleFileItem.svg);

				fireEvent.load(await screen.findByTestId('media-viewer-svg'));
				fireEvent.click(screen.getByTestId('media-viewer-svg-wrapper'));

				expect(onClose.mock.calls.length > 0).toBe(closes);
			},
		);
	});

	describe('Inset viewer header, footer and sidebar column', () => {
		beforeEach(() => {
			[List, MediaFooterBar, SidebarColumn, InsetSidebarHeader].forEach((component) =>
				jest.mocked(component).mockClear(),
			);
		});

		const renderViewer = (extensions: MediaViewerExtensions, onClose?: () => void) => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						extensions={{
							sidebar: {
								icon: <EditorPanelIcon label="sidebar" />,
								renderer: () => <div>Sidebar Content</div>,
							},
							...extensions,
						}}
						onClose={onClose}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);
			return { identifier };
		};

		it('should give List the inset header handlers and render the footer and a closed sidebar column', () => {
			jest.mocked(shouldUseInsetViewer).mockReturnValue(true);
			renderViewer({});

			expect(List).toHaveBeenLastCalledWith(
				expect.objectContaining({
					isSidebarVisible: false,
					onHeaderClose: expect.any(Function),
					sidebarToggleRef: expect.any(Object),
				}),
				expect.anything(),
			);
			expect(MediaFooterBar).toHaveBeenCalled();
			expect(SidebarColumn).toHaveBeenLastCalledWith(
				expect.objectContaining({ isOpen: false }),
				expect.anything(),
			);
		});

		it('should keep the overlay layout when shouldUseInsetViewer returns false', () => {
			renderViewer({});

			expect(List).toHaveBeenLastCalledWith(
				expect.objectContaining({ onHeaderClose: undefined, sidebarToggleRef: undefined }),
				expect.anything(),
			);
			expect(MediaFooterBar).not.toHaveBeenCalled();
			expect(SidebarColumn).not.toHaveBeenCalled();
		});

		it('should close and fire a button close event from the inset header', () => {
			jest.mocked(shouldUseInsetViewer).mockReturnValue(true);
			const onClose = jest.fn();
			renderViewer({}, onClose);

			act(() => jest.mocked(List).mock.lastCall?.[0].onHeaderClose?.());

			expect(onClose).toHaveBeenCalledTimes(1);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'closed',
					actionSubject: 'mediaViewer',
					attributes: expect.objectContaining({ input: 'button', isInsetViewer: true }),
				}),
				expect.anything(),
			);
		});

		it('should open and close the sidebar column from the inset header toggle', () => {
			jest.mocked(shouldUseInsetViewer).mockReturnValue(true);
			renderViewer({});

			act(() => jest.mocked(List).mock.lastCall?.[0].onSidebarButtonClick?.());

			expect(List).toHaveBeenLastCalledWith(
				expect.objectContaining({ isSidebarVisible: true }),
				expect.anything(),
			);
			expect(SidebarColumn).toHaveBeenLastCalledWith(
				expect.objectContaining({ isOpen: true }),
				expect.anything(),
			);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'opened',
					actionSubject: 'mediaViewerSidebar',
					attributes: { isInsetViewer: true },
				}),
				expect.anything(),
			);

			act(() => jest.mocked(List).mock.lastCall?.[0].onSidebarButtonClick?.());

			expect(SidebarColumn).toHaveBeenLastCalledWith(
				expect.objectContaining({ isOpen: false }),
				expect.anything(),
			);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'closed',
					actionSubject: 'mediaViewerSidebar',
					attributes: { isInsetViewer: true },
				}),
				expect.anything(),
			);
		});

		it('should expose the open sidebar column', async () => {
			jest.mocked(shouldUseInsetViewer).mockReturnValue(true);
			renderViewer({});
			act(() => jest.mocked(List).mock.lastCall?.[0].onSidebarButtonClick?.());

			expect(SidebarColumn).toHaveBeenLastCalledWith(
				expect.objectContaining({ isOpen: true }),
				expect.anything(),
			);
			expect(screen.getByText('Sidebar Content')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should give the open sidebar column its own header', () => {
			jest.mocked(shouldUseInsetViewer).mockReturnValue(true);
			const onClose = jest.fn();
			const { identifier } = renderViewer(
				{
					sidebar: {
						icon: <EditorPanelIcon label="" />,
						title: 'Comments',
						renderer: () => <div>Sidebar Content</div>,
					},
				},
				onClose,
			);
			act(() => jest.mocked(List).mock.lastCall?.[0].onSidebarButtonClick?.());

			expect(InsetSidebarHeader).toHaveBeenLastCalledWith(
				expect.objectContaining({ identifier, title: 'Comments' }),
				expect.anything(),
			);

			act(() => jest.mocked(InsetSidebarHeader).mock.lastCall?.[0].onClose());
			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('should keep focus on the sidebar toggle as it moves between the headers', async () => {
			jest.mocked(shouldUseInsetViewer).mockReturnValue(true);
			renderViewer({});

			fireEvent.click(await screen.findByRole('button', { name: /Show sidebar/ }));
			await waitFor(() =>
				expect(screen.getByRole('button', { name: /Hide sidebar/ })).toHaveFocus(),
			);

			fireEvent.click(screen.getByRole('button', { name: /Hide sidebar/ }));
			await waitFor(() =>
				expect(screen.getByRole('button', { name: /Show sidebar/ })).toHaveFocus(),
			);
		});
	});

	describe('sidebar behaviour when extensions.sidebar is undefined', () => {
		beforeEach(() => {
			[ContentWrapper, List, SidebarColumn].forEach((component) =>
				jest.mocked(component).mockClear(),
			);
		});

		it.each([
			{ presentation: 'inset', isInset: true },
			{ presentation: 'overlay', isInset: false },
		])(
			'should hide the open sidebar while extensions.sidebar is undefined and show it again once it is defined, in the $presentation presentation',
			async ({ isInset }) => {
				jest.mocked(shouldUseInsetViewer).mockReturnValue(isInset);
				// onSelectedItemChange is only honoured with the experiment on
				mockExpEnabled('cc_comments_media_viewer_sidebar');
				const [fileItem1, identifier1] = generateSampleFileItem.workingVideo();
				const [fileItem2, identifier2] = generateSampleFileItem.workingGif();
				const { mediaApi } = createMockedMediaApi([fileItem1, fileItem2]);
				// Only the first item has a sidebar, as a consumer's getter would return.
				let currentId = identifier1.id;
				const renderer = jest.fn(() => <div>Sidebar Content</div>);
				const extensions: MediaViewerExtensions = {
					onSelectedItemChange: (identifier) => {
						currentId = identifier && 'id' in identifier ? identifier.id : '';
					},
					get sidebar() {
						return currentId === identifier1.id
							? {
									icon: <EditorPanelIcon label="sidebar" />,
									renderer,
								}
							: undefined;
					},
				};
				const expectSidebarShown = (isShown: boolean) => {
					[ContentWrapper, List].forEach((component) =>
						expect(component).toHaveBeenLastCalledWith(
							expect.objectContaining({ isSidebarVisible: isShown }),
							expect.anything(),
						),
					);
					if (isInset) {
						expect(SidebarColumn).toHaveBeenLastCalledWith(
							expect.objectContaining({ isOpen: isShown }),
							expect.anything(),
						);
					} else {
						expect(SidebarColumn).not.toHaveBeenCalled();
					}
					// The inset column keeps the old content mounted while it exits, so check the renderer
					expect(renderer.mock.calls.length > 0).toBe(isShown);
					renderer.mockClear();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier1}
							items={[identifier1, identifier2]}
							extensions={extensions}
							collectionName={identifier1.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				// The sidebar starts closed on the first item
				expectSidebarShown(false);

				// Open the sidebar on the first item, which has one
				act(() => jest.mocked(List).mock.lastCall?.[0].onSidebarButtonClick?.());
				expectSidebarShown(true);

				// Navigate to the second item, which has no sidebar: it is hidden
				fireEvent.click(await screen.findByTestId(nextNavButtonId));
				expectSidebarShown(false);

				// Navigate back to the first item: the kept open state shows the sidebar again
				fireEvent.click(await screen.findByTestId(prevNavButtonId));
				expectSidebarShown(true);
			},
		);

		it.each([
			{ presentation: 'inset', isInset: true },
			{ presentation: 'overlay', isInset: false },
		])(
			'should ignore that extensions.sidebar is undefined when the experiment is disabled, in the $presentation presentation',
			({ isInset }) => {
				jest.mocked(shouldUseInsetViewer).mockReturnValue(isInset);
				mockExpDisabled('cc_comments_media_viewer_sidebar');
				const [fileItem, identifier] = generateSampleFileItem.workingVideo();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const expectSidebarVisible = (isVisible: boolean) => {
					[ContentWrapper, List].forEach((component) =>
						expect(component).toHaveBeenLastCalledWith(
							expect.objectContaining({ isSidebarVisible: isVisible }),
							expect.anything(),
						),
					);
					if (isInset) {
						expect(SidebarColumn).toHaveBeenLastCalledWith(
							expect.objectContaining({ isOpen: isVisible }),
							expect.anything(),
						);
					} else {
						expect(SidebarColumn).not.toHaveBeenCalled();
					}
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							extensions={{}}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				// The sidebar starts closed
				expectSidebarVisible(false);

				// Open the sidebar: it is visible even though extensions.sidebar is undefined
				act(() => jest.mocked(List).mock.lastCall?.[0].onSidebarButtonClick?.());
				expectSidebarVisible(true);
			},
		);
	});

	describe('SVG Native Rendering', () => {
		describe('Media Viewer ', () => {
			it('should render SVG natively', async () => {
				const [fileItem, identifier] = generateSampleFileItem.svg();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				const elem = await screen.findByTestId('media-viewer-svg');
				expect(elem).toBeDefined();
				expect((elem as unknown as HTMLElement).nodeName.toLowerCase()).toBe('img');
				const imgElement = elem as unknown as HTMLImageElement;
				fireEvent.load(imgElement);

				const fileAttributes = {
					fileId: identifier.id,
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileSize: fileItem.details.size,
				};

				expect(fireAnalyticsMock).toHaveBeenLastCalledWith(
					expect.objectContaining({
						action: 'loadSucceeded',
						actionSubject: 'mediaFile',
						attributes: {
							fileAttributes,
							fileMediatype: 'image',
							fileMimetype: fileAttributes.fileMimetype,
							status: 'success',
							traceContext: { traceId: expect.any(String) },
							featureFlags: {
								media_document_viewer: false,
							},
						},
						eventType: 'operational',
					}),
					expect.anything(),
				);

				expect(mockstartMediaFileUfoExperience).toHaveBeenCalledTimes(1);
				expect(mocksucceedMediaFileUfoExperience).toHaveBeenCalledWith(
					expect.objectContaining({
						fileAttributes,
						fileStateFlags: { wasStatusProcessing: false, wasStatusUploading: false },
					}),
				);

				// eslint-disable-next-line @atlassian/a11y/no-violation-count
				await expect(document.body).toBeAccessible({ violationCount: 1 });
			});

			it('should render error screen when SVG binary fails to load', async () => {
				const [fileItem, identifier] = generateSampleFileItem.svg();
				const { mediaApi } = createMockedMediaApi(fileItem);

				// simulate error
				jest.spyOn(mediaApi, 'getFileBinary').mockRejectedValue(createServerUnauthorizedError());

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
						,
					</MockedMediaClientProvider>,
				);

				const errorIcon = await screen.findByAltText(/error loading file/i);
				expect(errorIcon).toBeInTheDocument();

				expect(screen.getByText(/something went wrong\./i)).toBeInTheDocument();

				const fileAttributes = {
					fileId: identifier.id,
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileSize: fileItem.details.size,
				};

				expect(fireAnalyticsMock).toHaveBeenLastCalledWith(
					{
						eventType: 'operational',
						action: 'loadFailed',
						actionSubject: 'mediaFile',
						attributes: {
							error: 'serverUnauthorized',
							errorDetail: 'inner error message',
							failReason: 'svg-binary-fetch',
							fileMimetype: fileAttributes.fileMimetype,
							fileAttributes,
							request: {
								attempts: 5,
								clientExhaustedRetries: true,
								mediaEnv: 'test-media-env',
								mediaRegion: 'test-media-region',
								statusCode: 403,
								traceContext: {
									spanId: 'some-span',
									traceId: 'some-trace',
								},
							},
							status: 'fail',
							statusCode: 403,
							traceContext: {
								traceId: expect.any(String),
							},
						},
					},
					expect.anything(),
				);

				expect(mockstartMediaFileUfoExperience).toHaveBeenCalledTimes(1);
				expect(mockfailMediaFileUfoExperience).toHaveBeenCalledWith(
					expect.objectContaining({
						error: 'serverUnauthorized',
						errorDetail: 'inner error message',
						failReason: 'svg-binary-fetch',
						fileAttributes,
						fileStateFlags: {
							wasStatusProcessing: false,
							wasStatusUploading: false,
						},
						request: {
							attempts: 5,
							clientExhaustedRetries: true,
							mediaEnv: 'test-media-env',
							mediaRegion: 'test-media-region',
							statusCode: 403,
							traceContext: { spanId: 'some-span', traceId: 'some-trace' },
						},
						traceContext: {
							traceId: expect.any(String),
						},
					}),
				);

				await expect(document.body).toBeAccessible();
			});

			it('should render error screen when SVG binary fails to convert to DataURI', async () => {
				const [fileItem, identifier] = generateSampleFileItem.svg();
				const { mediaApi } = createMockedMediaApi(fileItem);

				// Simulate error on SVG Blob to DataURI conversion
				const conversionError = new Error('failed to convert Blob');
				failDataURIConversionOnce(conversionError);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
						,
					</MockedMediaClientProvider>,
				);

				const errorIcon = await screen.findByAltText(/error loading file/i);
				expect(errorIcon).toBeInTheDocument();

				expect(screen.getByText(/something went wrong\./i)).toBeInTheDocument();

				const fileAttributes = {
					fileId: identifier.id,
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileSize: fileItem.details.size,
				};

				expect(fireAnalyticsMock).toHaveBeenLastCalledWith(
					{
						eventType: 'operational',
						action: 'loadFailed',
						actionSubject: 'mediaFile',
						attributes: {
							failReason: 'svg-blob-to-datauri',
							error: 'nativeError',
							errorDetail: 'failed to convert Blob',
							fileMimetype: fileAttributes.fileMimetype,
							fileAttributes,
							request: undefined,
							traceContext: {
								traceId: expect.any(String),
							},
							status: 'fail',
						},
					},
					expect.anything(),
				);

				expect(mockstartMediaFileUfoExperience).toHaveBeenCalledTimes(1);
				expect(mockfailMediaFileUfoExperience).toHaveBeenCalledWith(
					expect.objectContaining({
						error: 'nativeError',
						errorDetail: 'failed to convert Blob',
						failReason: 'svg-blob-to-datauri',
						fileAttributes,
						fileStateFlags: {
							wasStatusProcessing: false,
							wasStatusUploading: false,
						},
						request: undefined,
						traceContext: {
							traceId: expect.any(String),
						},
					}),
				);

				await expect(document.body).toBeAccessible();
			});

			it('should render error screen when image tag fails to render the file', async () => {
				const [fileItem, identifier] = generateSampleFileItem.svg();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
						,
					</MockedMediaClientProvider>,
				);

				const elem = await screen.findByTestId('media-viewer-svg');
				expect(elem).toBeDefined();
				expect((elem as unknown as HTMLElement).nodeName.toLowerCase()).toBe('img');
				const imgElement = elem as unknown as HTMLImageElement;
				fireEvent.error(imgElement);

				const errorIcon = await screen.findByAltText(/error loading file/i);
				expect(errorIcon).toBeInTheDocument();

				expect(screen.getByText(/something went wrong\./i)).toBeInTheDocument();

				const fileAttributes = {
					fileId: identifier.id,
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileSize: fileItem.details.size,
				};

				expect(fireAnalyticsMock).toHaveBeenLastCalledWith(
					{
						eventType: 'operational',
						action: 'loadFailed',
						actionSubject: 'mediaFile',
						attributes: {
							error: 'unknown',
							errorDetail: 'unknown',
							failReason: 'svg-img-error',
							fileMimetype: fileAttributes.fileMimetype,
							fileAttributes,
							request: undefined,
							status: 'fail',
							traceContext: {
								traceId: expect.any(String),
							},
						},
					},
					expect.anything(),
				);

				expect(mockstartMediaFileUfoExperience).toHaveBeenCalledTimes(1);
				expect(mockfailMediaFileUfoExperience).toHaveBeenCalledWith(
					expect.objectContaining({
						error: 'unknown',
						errorDetail: 'unknown',
						failReason: 'svg-img-error',
						fileAttributes,
						fileStateFlags: {
							wasStatusProcessing: false,
							wasStatusUploading: false,
						},
						request: undefined,
						traceContext: {
							traceId: expect.any(String),
						},
					}),
				);

				await expect(document.body).toBeAccessible();
			});
		});
	});

	describe('Download Button', () => {
		let downloadUrlSpy: jest.SpyInstance;

		beforeEach(() => {
			downloadUrlSpy = jest.spyOn(downloadUrlModule, 'downloadUrl');
		});

		afterEach(() => {
			downloadUrlSpy.mockRestore();
		});

		it('should download the binary when clicking download button', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-download-button');
			expect(downloadButton).toBeInTheDocument();

			fireEvent.click(downloadButton);

			expect(getFileBinaryURL).toHaveBeenCalledWith(
				fileItem.id,
				fileItem.collection,
				undefined,
				fileItem.details.name,
			);
			await waitFor(() => {
				expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
					traceContext: { traceId: expect.any(String) },
				});
			});

			expect(downloadUrlSpy).toHaveBeenCalledWith(expect.any(String), {
				name: fileItem.details.name,
			});

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
			};

			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'downloadButton',
					attributes: {
						fileAttributes,
						fileProcessingStatus: 'processed',
					},
				},
				expect.anything(),
			);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'operational',
					actionSubject: 'mediaFile',
					action: 'downloadSucceeded',
					attributes: {
						status: 'success',
						fileMediatype: fileItem.details.mediaType,
						fileMimetype: fileItem.details.mimeType,
						fileAttributes,
						traceContext: {
							traceId: expect.any(String),
						},
					},
				},
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should block downloads when DSP is enabled', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { MockedMediaClientProvider, mediaApi } = createMockedMediaClientProvider({
				initialItems: fileItem,
				mediaClientConfig: { enforceDataSecurityPolicy: true },
			});

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-download-button');
			expect(downloadButton).toBeInTheDocument();

			fireEvent.click(downloadButton);

			expect(getFileBinaryURL).not.toHaveBeenCalled();
			expect(testUrl).not.toHaveBeenCalled();

			expect(downloadUrlSpy).not.toHaveBeenCalled();

			expect(fireAnalyticsMock).not.toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'downloadSucceeded',
					attributes: expect.objectContaining({
						status: 'success',
					}),
				}),
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should download the binary when clicking download button on error view', async () => {
			const [fileItem, identifier] = generateSampleFileItem.failedVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-error-download-button');

			expect(downloadButton).toBeInTheDocument();
			fireEvent.click(downloadButton);

			expect(getFileBinaryURL).toHaveBeenCalledWith(
				fileItem.id,
				fileItem.collection,
				undefined,
				fileItem.details.name,
			);
			await waitFor(() => {
				expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
					traceContext: { traceId: expect.any(String) },
				});
			});

			expect(downloadUrlSpy).toHaveBeenCalledWith(expect.any(String), {
				name: fileItem.details.name,
			});

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
			};

			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'failedPreviewDownloadButton',
					attributes: {
						failReason: 'itemviewer-file-failed-processing-status',
						fileAttributes,
						fileProcessingStatus: 'failed-processing',
					},
				},
				expect.anything(),
			);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'operational',
					actionSubject: 'mediaFile',
					action: 'downloadSucceeded',
					attributes: {
						status: 'success',
						fileMediatype: fileItem.details.mediaType,
						fileMimetype: fileItem.details.mimeType,
						fileAttributes,
						traceContext: {
							traceId: expect.any(String),
						},
					},
				},
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should block downloads when DSP is enabled on error view', async () => {
			const [fileItem, identifier] = generateSampleFileItem.failedVideo();
			const { MockedMediaClientProvider, mediaApi } = createMockedMediaClientProvider({
				initialItems: fileItem,
				mediaClientConfig: { enforceDataSecurityPolicy: true },
			});

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-error-download-button');
			expect(downloadButton).toBeInTheDocument();

			fireEvent.click(downloadButton);

			expect(getFileBinaryURL).not.toHaveBeenCalled();
			expect(testUrl).not.toHaveBeenCalled();

			expect(downloadUrlSpy).not.toHaveBeenCalled();

			expect(fireAnalyticsMock).not.toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'downloadSucceeded',
					attributes: expect.objectContaining({
						status: 'success',
					}),
				}),
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should display a warning message when the downloading file is marked as abusive', async () => {
			const [fileItem, identifier] = generateSampleFileItem.abuseImage();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-download-button');
			expect(downloadButton).toBeInTheDocument();

			fireEvent.click(downloadButton);

			const warningMsg = await screen.findByTestId('mediaAbuseModal');
			expect(warningMsg).toBeInTheDocument();

			const proceed = await screen.findByText('Proceed with download');
			await user.click(proceed);

			expect(getFileBinaryURL).toHaveBeenCalledWith(
				fileItem.id,
				fileItem.collection,
				undefined,
				fileItem.details.name,
			);
			await waitFor(() => {
				expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
					traceContext: { traceId: expect.any(String) },
				});
			});

			expect(downloadUrlSpy).toHaveBeenCalledWith(expect.any(String), {
				name: fileItem.details.name,
			});

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
			};

			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'downloadButton',
					attributes: {
						fileAttributes,
						fileProcessingStatus: 'processed',
					},
				},
				expect.anything(),
			);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'operational',
					actionSubject: 'mediaFile',
					action: 'downloadSucceeded',
					attributes: {
						status: 'success',
						fileMediatype: fileItem.details.mediaType,
						fileMimetype: fileItem.details.mimeType,
						fileAttributes,
						traceContext: {
							traceId: expect.any(String),
						},
					},
				},
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should not download when cancelling from the abuse warning message', async () => {
			const [fileItem, identifier] = generateSampleFileItem.abuseImage();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-download-button');
			expect(downloadButton).toBeInTheDocument();

			fireEvent.click(downloadButton);

			const warningMsg = await screen.findByTestId('mediaAbuseModal');
			expect(warningMsg).toBeInTheDocument();

			const cancel = await screen.findByText('Cancel');
			await user.click(cancel);

			expect(getFileBinaryURL).toHaveBeenCalledTimes(1); // one call from image viewer
			expect(testUrl).not.toHaveBeenCalled();

			expect(downloadUrlSpy).not.toHaveBeenCalled();

			expect(fireAnalyticsMock).not.toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'downloadSucceeded',
					attributes: expect.objectContaining({
						status: 'success',
					}),
				}),
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should display a warning message when the downloading file is marked as abusive on error view', async () => {
			const [fileItem, identifier] = generateSampleFileItem.abuseFailedVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-error-download-button');
			expect(downloadButton).toBeInTheDocument();

			fireEvent.click(downloadButton);

			const warningMsg = await screen.findByTestId('mediaAbuseModal');
			expect(warningMsg).toBeInTheDocument();

			const proceed = await screen.findByText('Proceed with download');
			await user.click(proceed);

			expect(getFileBinaryURL).toHaveBeenCalledWith(
				fileItem.id,
				fileItem.collection,
				undefined,
				fileItem.details.name,
			);
			await waitFor(() => {
				expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
					traceContext: { traceId: expect.any(String) },
				});
			});

			expect(downloadUrlSpy).toHaveBeenCalledWith(expect.any(String), {
				name: fileItem.details.name,
			});

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
			};

			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'failedPreviewDownloadButton',
					attributes: {
						failReason: 'itemviewer-file-failed-processing-status',
						fileAttributes,
						fileProcessingStatus: 'failed-processing',
					},
				},
				expect.anything(),
			);
			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'operational',
					actionSubject: 'mediaFile',
					action: 'downloadSucceeded',
					attributes: {
						status: 'success',
						fileMediatype: fileItem.details.mediaType,
						fileMimetype: fileItem.details.mimeType,
						fileAttributes,
						traceContext: {
							traceId: expect.any(String),
						},
					},
				},
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should not download when cancelling from the abuse warning message on error view', async () => {
			const [fileItem, identifier] = generateSampleFileItem.abuseFailedVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest.spyOn(mediaApi, 'testUrl');

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-error-download-button');
			expect(downloadButton).toBeInTheDocument();

			fireEvent.click(downloadButton);

			const warningMsg = await screen.findByTestId('mediaAbuseModal');
			expect(warningMsg).toBeInTheDocument();

			const cancel = await screen.findByText('Cancel');
			await user.click(cancel);

			expect(getFileBinaryURL).not.toHaveBeenCalled();
			expect(testUrl).not.toHaveBeenCalled();

			expect(downloadUrlSpy).not.toHaveBeenCalled();

			expect(fireAnalyticsMock).not.toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'downloadSucceeded',
					attributes: expect.objectContaining({
						status: 'success',
					}),
				}),
				expect.anything(),
			);

			await expect(document.body).toBeAccessible();
		});

		it('should log failed event when download fails', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest
				.spyOn(mediaApi, 'testUrl')
				.mockRejectedValue(createServerUnauthorizedError());

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-download-button');
			expect(downloadButton).toBeInTheDocument();

			// Clearing Media Viewer reliability calls for easier debugging
			fireAnalyticsMock.mockClear();

			fireEvent.click(downloadButton);

			expect(getFileBinaryURL).toHaveBeenCalledWith(
				fileItem.id,
				fileItem.collection,
				undefined,
				fileItem.details.name,
			);
			await waitFor(() => {
				expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
					traceContext: { traceId: expect.any(String) },
				});
			});

			expect(downloadUrlSpy).toHaveBeenCalledWith(expect.any(String), {
				name: fileItem.details.name,
			});

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
			};

			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'downloadButton',
					attributes: {
						fileAttributes,
						fileProcessingStatus: 'processed',
					},
				},
				expect.anything(),
			);
			await waitFor(() => {
				expect(fireAnalyticsMock).toHaveBeenCalledWith(
					{
						eventType: 'operational',
						actionSubject: 'mediaFile',
						action: 'downloadFailed',
						attributes: {
							error: 'serverUnauthorized',
							errorDetail: 'inner error message',
							failReason: 'download',
							status: 'fail',
							statusCode: 403,
							fileMediatype: fileItem.details.mediaType,
							fileMimetype: fileItem.details.mimeType,
							fileAttributes,
							traceContext: {
								traceId: expect.any(String),
							},
							request: {
								attempts: 5,
								clientExhaustedRetries: true,
								mediaEnv: 'test-media-env',
								mediaRegion: 'test-media-region',
								statusCode: 403,
								traceContext: {
									traceId: expect.any(String),
									spanId: expect.any(String),
								},
							},
						},
					},
					expect.anything(),
				);
			});

			await expect(document.body).toBeAccessible();
		});

		it('should log failed event when download fails on error view', async () => {
			const [fileItem, identifier] = generateSampleFileItem.failedVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const binaryUrl = 'binary-url';
			const getFileBinaryURL = jest
				.spyOn(mediaApi, 'getFileBinaryURL')
				.mockResolvedValue(binaryUrl);
			const testUrl = jest
				.spyOn(mediaApi, 'testUrl')
				.mockRejectedValue(createServerUnauthorizedError());

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
					,
				</MockedMediaClientProvider>,
			);

			const downloadButton = await screen.findByTestId('media-viewer-error-download-button');

			expect(downloadButton).toBeInTheDocument();
			fireEvent.click(downloadButton);

			expect(getFileBinaryURL).toHaveBeenCalledWith(
				fileItem.id,
				fileItem.collection,
				undefined,
				fileItem.details.name,
			);
			await waitFor(() => {
				expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
					traceContext: { traceId: expect.any(String) },
				});
			});

			expect(downloadUrlSpy).toHaveBeenCalledWith(expect.any(String), {
				name: fileItem.details.name,
			});

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
			};

			expect(fireAnalyticsMock).toHaveBeenCalledWith(
				{
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'failedPreviewDownloadButton',
					attributes: {
						failReason: 'itemviewer-file-failed-processing-status',
						fileAttributes,
						fileProcessingStatus: 'failed-processing',
					},
				},
				expect.anything(),
			);
			await waitFor(() => {
				expect(fireAnalyticsMock).toHaveBeenCalledWith(
					{
						eventType: 'operational',
						actionSubject: 'mediaFile',
						action: 'downloadFailed',
						attributes: {
							error: 'serverUnauthorized',
							errorDetail: 'inner error message',
							failReason: 'download',
							status: 'fail',
							statusCode: 403,
							fileMediatype: fileItem.details.mediaType,
							fileMimetype: fileItem.details.mimeType,
							fileAttributes,
							traceContext: {
								traceId: expect.any(String),
							},
							request: {
								attempts: 5,
								clientExhaustedRetries: true,
								mediaEnv: 'test-media-env',
								mediaRegion: 'test-media-region',
								statusCode: 403,
								traceContext: {
									traceId: expect.any(String),
									spanId: expect.any(String),
								},
							},
						},
					},
					expect.anything(),
				);
			});

			await expect(document.body).toBeAccessible();
		});
	});

	describe('Consumer extensions', () => {
		const experimentName = 'cc_comments_media_viewer_sidebar';

		const sidebarIcon = <EditorPanelIcon color="currentColor" spacing="spacious" label="sidebar" />;

		const renderSidebarBody = (identifier: Identifier) => (
			<div data-testid="sidebar-body">{'id' in identifier ? identifier.id : ''}</div>
		);

		const sidebarExtension = (
			overrides: Partial<MediaViewerExtensions> = {},
		): MediaViewerExtensions => ({
			sidebar: { icon: sidebarIcon, renderer: renderSidebarBody },
			...overrides,
		});

		const renderSingleItemViewer = (
			extensions: MediaViewerExtensions | undefined,
			onClose: () => void,
		) => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier}
						items={[identifier]}
						onClose={onClose}
						extensions={extensions}
						collectionName={identifier.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);

			return identifier;
		};

		const renderTwoItemViewer = (extensions: MediaViewerExtensions | undefined) => {
			const [fileItem1, identifier1] = generateSampleFileItem.workingVideo();
			const [fileItem2, identifier2] = generateSampleFileItem.workingGif();
			const { mediaApi } = createMockedMediaApi([fileItem1, fileItem2]);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<MediaViewer
						selectedItem={identifier1}
						items={[identifier1, identifier2]}
						extensions={extensions}
						collectionName={identifier1.collectionName || ''}
						mediaClientConfig={fakeMediaClientConfig}
					/>
				</MockedMediaClientProvider>,
			);

			return { identifier1, identifier2 };
		};

		describe('onPreviewClose', () => {
			it('should not close on the close button until proceed is called', async () => {
				mockExpEnabled(experimentName);
				const onClose = jest.fn();
				const onPreviewClose = jest.fn();

				renderSingleItemViewer({ onPreviewClose }, onClose);

				fireEvent.click(await screen.findByLabelText('Close'));

				expect(onPreviewClose).toHaveBeenCalledTimes(1);
				expect(onClose).not.toHaveBeenCalled();

				onPreviewClose.mock.calls[0][0]();

				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should close immediately on the close button when no interceptor is supplied', async () => {
				mockExpEnabled(experimentName);
				const onClose = jest.fn();

				renderSingleItemViewer({}, onClose);

				fireEvent.click(await screen.findByLabelText('Close'));

				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should not close on Escape until proceed is called', async () => {
				mockExpEnabled(experimentName);
				const onClose = jest.fn();
				const onPreviewClose = jest.fn();

				renderSingleItemViewer({ onPreviewClose }, onClose);

				await user.keyboard('{Escape}');

				expect(onPreviewClose).toHaveBeenCalledTimes(1);
				expect(onClose).not.toHaveBeenCalled();

				onPreviewClose.mock.calls[0][0]();

				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should close immediately on Escape when no interceptor is supplied', async () => {
				mockExpEnabled(experimentName);
				const onClose = jest.fn();

				renderSingleItemViewer(undefined, onClose);

				await user.keyboard('{Escape}');

				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should not close on a direct media click until proceed is called', async () => {
				mockExpEnabled(experimentName);
				const onClose = jest.fn();
				const onPreviewClose = jest.fn();
				const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={identifier}
							items={[identifier]}
							onClose={onClose}
							extensions={{ onPreviewClose }}
							collectionName={identifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				// `closeOnDirectClick` only fires for a click landing on the wrapper
				// itself, not on the image inside it.
				const imageWrapper = await screen.findByTestId('media-viewer-image-content');
				fireEvent.click(imageWrapper);

				expect(onPreviewClose).toHaveBeenCalledTimes(1);
				expect(onClose).not.toHaveBeenCalled();

				onPreviewClose.mock.calls[0][0]();

				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should not report a close analytics event while the close is swallowed', async () => {
				mockExpEnabled(experimentName);
				const onPreviewClose = jest.fn();
				const [fileItem, identifier] = generateSampleFileItem.workingVideo();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<AnalyticsListener channel="media" onEvent={onEvent}>
						<MockedMediaClientProvider mockedMediaApi={mediaApi}>
							<MediaViewer
								selectedItem={identifier}
								items={[identifier]}
								extensions={{ onPreviewClose }}
								collectionName={identifier.collectionName || ''}
								mediaClientConfig={fakeMediaClientConfig}
							/>
						</MockedMediaClientProvider>
					</AnalyticsListener>,
				);

				fireEvent.click(await screen.findByLabelText('Close'));

				const hasCloseEvent = () =>
					onEvent.mock.calls.some((call) => call[0].payload.attributes?.input === 'button');

				expect(hasCloseEvent()).toBe(false);

				onPreviewClose.mock.calls[0][0]();

				expect(hasCloseEvent()).toBe(true);
			});
		});

		describe('onSidebarClose', () => {
			it('should not close the sidebar until proceed is called', async () => {
				mockExpEnabled(experimentName);
				const onSidebarClose = jest.fn();

				renderTwoItemViewer(sidebarExtension({ onSidebarClose }));

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(await screen.findByTestId('sidebar-body')).toBeInTheDocument();

				fireEvent.click(await screen.findByLabelText('sidebar'));

				expect(onSidebarClose).toHaveBeenCalledTimes(1);
				expect(await screen.findByTestId('sidebar-body')).toBeInTheDocument();
				expect(fireAnalyticsMock).not.toHaveBeenCalledWith(
					expect.objectContaining({ action: 'closed', actionSubject: 'mediaViewerSidebar' }),
					expect.anything(),
				);

				act(() => onSidebarClose.mock.calls[0][0]());

				expect(screen.queryByTestId('sidebar-body')).not.toBeInTheDocument();
				expect(fireAnalyticsMock).toHaveBeenCalledWith(
					expect.objectContaining({ action: 'closed', actionSubject: 'mediaViewerSidebar' }),
					expect.anything(),
				);

				// eslint-disable-next-line @atlassian/a11y/no-violation-count
				await expect(document.body).toBeAccessible({ violationCount: 1 });
			});

			it('should close the sidebar immediately when no interceptor is supplied', async () => {
				mockExpEnabled(experimentName);
				renderTwoItemViewer(sidebarExtension());

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(await screen.findByTestId('sidebar-body')).toBeInTheDocument();

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(screen.queryByTestId('sidebar-body')).not.toBeInTheDocument();
			});

			it('should not intercept opening the sidebar', async () => {
				mockExpEnabled(experimentName);
				const onSidebarClose = jest.fn();

				renderTwoItemViewer(sidebarExtension({ onSidebarClose }));

				fireEvent.click(await screen.findByLabelText('sidebar'));

				expect(onSidebarClose).not.toHaveBeenCalled();
				expect(await screen.findByTestId('sidebar-body')).toBeInTheDocument();
			});

			it("should route the sidebar renderer's own close action through the interceptor", async () => {
				mockExpEnabled(experimentName);
				const onSidebarClose = jest.fn();
				const rendererWithCloseButton: MediaViewerExtensions['sidebar'] = {
					icon: sidebarIcon,
					renderer: (_identifier, actions) => (
						<button type="button" onClick={actions.close}>
							Dismiss sidebar
						</button>
					),
				};

				renderTwoItemViewer({ sidebar: rendererWithCloseButton, onSidebarClose });

				fireEvent.click(await screen.findByLabelText('sidebar'));
				fireEvent.click(screen.getByRole('button', { name: 'Dismiss sidebar' }));

				expect(onSidebarClose).toHaveBeenCalledTimes(1);
				expect(screen.getByRole('button', { name: 'Dismiss sidebar' })).toBeInTheDocument();

				act(() => onSidebarClose.mock.calls[0][0]());

				expect(screen.queryByRole('button', { name: 'Dismiss sidebar' })).not.toBeInTheDocument();
				expect(fireAnalyticsMock).toHaveBeenCalledWith(
					expect.objectContaining({ action: 'closed', actionSubject: 'mediaViewerSidebar' }),
					expect.anything(),
				);
			});
		});

		describe('onNavigation', () => {
			it('should not change the displayed item until proceed is called', async () => {
				mockExpEnabled(experimentName);
				const onNavigation = jest.fn();
				const { identifier1, identifier2 } = renderTwoItemViewer(
					sidebarExtension({ onNavigation }),
				);

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier1.id);

				fireEvent.click(await screen.findByTestId(nextNavButtonId));

				expect(onNavigation).toHaveBeenCalledTimes(1);
				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier1.id);

				act(() => onNavigation.mock.calls[0][1]());

				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier2.id);
			});

			it('should change the displayed item immediately when no interceptor is supplied', async () => {
				mockExpEnabled(experimentName);
				const { identifier1, identifier2 } = renderTwoItemViewer(sidebarExtension());

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier1.id);

				fireEvent.click(await screen.findByTestId(nextNavButtonId));

				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier2.id);
			});

			it("should report a direction of 'next' when moving forward", async () => {
				mockExpEnabled(experimentName);
				const onNavigation = jest.fn(
					(_direction: MediaViewerNavigationDirection, proceed: () => void) => proceed(),
				);

				renderTwoItemViewer(sidebarExtension({ onNavigation }));

				fireEvent.click(await screen.findByTestId(nextNavButtonId));

				expect(onNavigation).toHaveBeenLastCalledWith('next', expect.any(Function));
			});

			it("should report a direction of 'prev' when moving backward", async () => {
				mockExpEnabled(experimentName);
				const onNavigation = jest.fn(
					(_direction: MediaViewerNavigationDirection, proceed: () => void) => proceed(),
				);

				renderTwoItemViewer(sidebarExtension({ onNavigation }));

				fireEvent.click(await screen.findByTestId(nextNavButtonId));
				expect(onNavigation).toHaveBeenLastCalledWith('next', expect.any(Function));

				fireEvent.click(await screen.findByTestId(prevNavButtonId));

				expect(onNavigation).toHaveBeenLastCalledWith('prev', expect.any(Function));
			});

			it("should fall back to a direction of 'next' when the current item has no file id", async () => {
				mockExpEnabled(experimentName);
				const onNavigation = jest.fn(
					(_direction: MediaViewerNavigationDirection, proceed: () => void) => proceed(),
				);
				const [fileItem, fileIdentifier] = generateSampleFileItem.workingVideo();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const externalIdentifier: Identifier = {
					mediaItemType: 'external-image',
					dataURI: 'https://example.com/image.png',
				};

				// The current item is an external image, so it has no `id` to compare
				// indexes with and the direction falls back to 'next' even though the
				// user pressed previous.
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<MediaViewer
							selectedItem={externalIdentifier}
							items={[fileIdentifier, externalIdentifier]}
							extensions={{ onNavigation }}
							collectionName={fileIdentifier.collectionName || ''}
							mediaClientConfig={fakeMediaClientConfig}
						/>
					</MockedMediaClientProvider>,
				);

				fireEvent.click(await screen.findByTestId(prevNavButtonId));

				expect(onNavigation).toHaveBeenLastCalledWith('next', expect.any(Function));
			});
		});

		describe('sidebar visibility persistence', () => {
			it('should seed the initial sidebar state from defaultSidebarVisible', async () => {
				mockExpEnabled(experimentName);
				renderTwoItemViewer(sidebarExtension({ defaultSidebarVisible: true }));

				expect(await screen.findByTestId('sidebar-body')).toBeInTheDocument();
			});

			it('should keep the sidebar closed when defaultSidebarVisible is not supplied', async () => {
				mockExpEnabled(experimentName);
				renderTwoItemViewer(sidebarExtension());

				expect(screen.queryByTestId('sidebar-body')).not.toBeInTheDocument();
			});

			it('should fire onSidebarVisibilityChange on each toggle', async () => {
				mockExpEnabled(experimentName);
				const onSidebarVisibilityChange = jest.fn();

				renderTwoItemViewer(sidebarExtension({ onSidebarVisibilityChange }));

				expect(onSidebarVisibilityChange).not.toHaveBeenCalled();

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(onSidebarVisibilityChange).toHaveBeenNthCalledWith(1, true);

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(onSidebarVisibilityChange).toHaveBeenNthCalledWith(2, false);

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(onSidebarVisibilityChange).toHaveBeenNthCalledWith(3, true);
			});
		});

		describe('onSelectedItemChange', () => {
			it('should report the new identifier once navigation commits', async () => {
				mockExpEnabled(experimentName);
				const onSelectedItemChange = jest.fn();

				const { identifier2 } = renderTwoItemViewer(sidebarExtension({ onSelectedItemChange }));

				fireEvent.click(await screen.findByTestId(nextNavButtonId));

				await waitFor(() => expect(onSelectedItemChange).toHaveBeenCalledWith(identifier2));
			});

			it('should not report a new identifier while navigation is swallowed', async () => {
				mockExpEnabled(experimentName);
				const onSelectedItemChange = jest.fn();
				const onNavigation = jest.fn();

				renderTwoItemViewer(sidebarExtension({ onNavigation, onSelectedItemChange }));

				fireEvent.click(await screen.findByTestId(nextNavButtonId));

				expect(onNavigation).toHaveBeenCalledTimes(1);
				expect(onSelectedItemChange).not.toHaveBeenCalled();
			});
		});

		// With `cc_comments_media_viewer_sidebar` off, every one of the six gated
		// fields must be inert and the viewer must behave exactly as it did before
		// this change. The pre-existing `sidebar` / `headerActions` fields are
		// deliberately *not* gated and must keep working.
		describe('with the experiment disabled', () => {
			it('should close on the close button without consulting onPreviewClose', async () => {
				mockExpDisabled(experimentName);
				const onClose = jest.fn();
				const onPreviewClose = jest.fn();

				renderSingleItemViewer({ onPreviewClose }, onClose);

				fireEvent.click(await screen.findByLabelText('Close'));

				expect(onPreviewClose).not.toHaveBeenCalled();
				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should close on Escape without consulting onPreviewClose', async () => {
				mockExpDisabled(experimentName);
				const onClose = jest.fn();
				const onPreviewClose = jest.fn();

				renderSingleItemViewer({ onPreviewClose }, onClose);

				await user.keyboard('{Escape}');

				expect(onPreviewClose).not.toHaveBeenCalled();
				expect(onClose).toHaveBeenCalledTimes(1);
			});

			it('should close the sidebar without consulting onSidebarClose', async () => {
				mockExpDisabled(experimentName);
				const onSidebarClose = jest.fn();

				renderTwoItemViewer(sidebarExtension({ onSidebarClose }));

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(await screen.findByTestId('sidebar-body')).toBeInTheDocument();

				fireEvent.click(await screen.findByLabelText('sidebar'));

				expect(onSidebarClose).not.toHaveBeenCalled();
				expect(screen.queryByTestId('sidebar-body')).not.toBeInTheDocument();
			});

			it('should navigate without consulting onNavigation', async () => {
				mockExpDisabled(experimentName);
				const onNavigation = jest.fn();
				const { identifier1, identifier2 } = renderTwoItemViewer(
					sidebarExtension({ onNavigation }),
				);

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier1.id);

				fireEvent.click(await screen.findByTestId(nextNavButtonId));

				expect(onNavigation).not.toHaveBeenCalled();
				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier2.id);
			});

			it('should ignore defaultSidebarVisible and start with the sidebar closed', async () => {
				mockExpDisabled(experimentName);
				renderTwoItemViewer(sidebarExtension({ defaultSidebarVisible: true }));

				await screen.findByLabelText('sidebar');
				expect(screen.queryByTestId('sidebar-body')).not.toBeInTheDocument();
			});

			it('should not fire onSidebarVisibilityChange on toggle', async () => {
				mockExpDisabled(experimentName);
				const onSidebarVisibilityChange = jest.fn();

				renderTwoItemViewer(sidebarExtension({ onSidebarVisibilityChange }));

				fireEvent.click(await screen.findByLabelText('sidebar'));
				expect(await screen.findByTestId('sidebar-body')).toBeInTheDocument();

				fireEvent.click(await screen.findByLabelText('sidebar'));

				expect(onSidebarVisibilityChange).not.toHaveBeenCalled();
			});

			it('should not fire onSelectedItemChange on navigation', async () => {
				mockExpDisabled(experimentName);
				const onSelectedItemChange = jest.fn();

				const { identifier2 } = renderTwoItemViewer(sidebarExtension({ onSelectedItemChange }));

				fireEvent.click(await screen.findByLabelText('sidebar'));
				fireEvent.click(await screen.findByTestId(nextNavButtonId));

				expect(screen.getByTestId('sidebar-body')).toHaveTextContent(identifier2.id);
				expect(onSelectedItemChange).not.toHaveBeenCalled();
			});

			it('should still render the ungated sidebar extension', async () => {
				mockExpDisabled(experimentName);
				const { identifier1 } = renderTwoItemViewer(sidebarExtension());

				fireEvent.click(await screen.findByLabelText('sidebar'));

				expect(await screen.findByTestId('sidebar-body')).toHaveTextContent(identifier1.id);
			});
		});
	});
});
