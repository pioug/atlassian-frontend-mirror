jest.mock('@atlaskit/analytics-next/useAnalyticsEvents', () => ({
	...jest.requireActual('@atlaskit/analytics-next/useAnalyticsEvents'),
	__esModule: true,
	useAnalyticsEvents: jest.fn(),
}));

// UFO mock functions - exposed for test assertions
// We use a getter pattern to access the mocked module's internals
let mockUfoSuccess: jest.Mock;
let mockUfoFailure: jest.Mock;
let mockUfoAbort: jest.Mock;

jest.mock('@atlaskit/ufo/experience', () => {
	const start = jest.fn();
	const success = jest.fn();
	const failure = jest.fn();
	const abort = jest.fn();
	const mark = jest.fn();
	const addMetadata = jest.fn();
	const transition = jest.fn();
	(global as any).__ufoMocks = { start, success, failure, abort, mark, addMetadata, transition };
	return {
		...jest.requireActual('@atlaskit/ufo/experience'),
		__esModule: true,
		UFOExperience: jest.fn().mockImplementation(() => ({
			start,
			success,
			failure,
			abort,
			mark,
			addMetadata,
			transition,
		})),
	};
});

// Get references to the mock functions after the mock is set up
let mockUfoTransition: jest.Mock;
let mockAddMetadata: jest.Mock;
beforeAll(() => {
	const mocks = (global as any).__ufoMocks;
	mockUfoSuccess = mocks.success;
	mockUfoFailure = mocks.failure;
	mockUfoAbort = mocks.abort;
	mockUfoTransition = mocks.transition;
	mockAddMetadata = mocks.addMetadata;
});

jest.mock('../utils/ufoExperiences', () => {
	const actualModule = jest.requireActual('../utils/ufoExperiences');
	return {
		__esModule: true,
		...actualModule,
		shouldPerformanceBeSampled: jest.fn(actualModule.shouldPerformanceBeSampled),
	};
});

jest.mock('@atlaskit/media-viewer/media-viewer-loader', () => {
	const actual = jest.requireActual('@atlaskit/media-viewer/media-viewer-loader');
	return { __esModule: true, default: jest.fn(actual.default) };
});

jest.mock('@atlaskit/react-ufo/get-active-trace', () => ({
	...jest.requireActual('@atlaskit/react-ufo/get-active-trace'),
	getActiveTrace: jest.fn(() => {
		return { traceId: 'traceid', spanId: 'spanid' };
	}),
}));

import React from 'react';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import { MockedMediaClientProvider } from '@atlaskit/media-client-react/mocked-media-client-provider';
import { getFileStreamsCache } from '@atlaskit/media-client/file-streams-cache';
import { globalMediaEventEmitter } from '@atlaskit/media-client/global-media-event-emitter';
import type { ImageResizeMode } from '@atlaskit/media-client/image-resize-mode-to-file-image-mode';
import {
	createServerUnauthorizedError,
	createRateLimitedError,
	createPollingMaxAttemptsError,
} from '@atlaskit/media-client/test-helpers';
import { createMockedMediaApi } from '@atlaskit/media-client/test-helpers/mocked-media-api';
import { ANALYTICS_MEDIA_CHANNEL } from '@atlaskit/media-common/constants';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { failDataURIConversionOnce } from '@atlaskit/media-svg/mock-file-reader';
import { sampleBinaries } from '@atlaskit/media-test-data/sample-binaries';
import { generateSampleFileItem } from '@atlaskit/media-test-data/sample-file-items';
import { asMockFunction } from '@atlaskit/media-test-helpers/jestHelpers';
import { sleep } from '@atlaskit/media-test-helpers/nextTick';
import { tallImage } from '@atlaskit/media-test-helpers/tallImageURI';
import MediaViewer from '@atlaskit/media-viewer/media-viewer-loader';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import {
	imgTestId,
	spinnerTestId,
	cardTestId,
	mediaViewerTestId,
	titleBoxTestId,
} from '../__tests__/utils/_testIDs';
import { DateOverrideContext } from '../dateOverrideContext';
import { createMockedMediaClientProvider } from '../utils/__tests__/utils/mockedMediaClientProvider/_MockedMediaClientProvider';
import { MockIntersectionObserver } from '../utils/mockIntersectionObserver';
import { shouldPerformanceBeSampled } from '../utils/ufoExperiences';
import CardLoader from './cardLoader';
import * as performanceModule from './performance';
import * as svgHelpersModule from './svgView/helpers';
import * as imageRendererHelpersModule from './ui/imageRenderer/calculateDimensions';
import { LOCAL_HEIGHT_VARIABLE, LOCAL_WIDTH_VARIABLE } from './ui/wrapper/wrapper-compiled';

const event = {
	fire: jest.fn(),
	clone: jest.fn().mockReturnThis(),
	update: jest.fn().mockReturnThis(),
	context: [],
};
const mockCreateAnalyticsEvent = jest.fn(() => event) as unknown as CreateUIAnalyticsEvent;

asMockFunction(useAnalyticsEvents).mockReturnValue({
	createAnalyticsEvent: mockCreateAnalyticsEvent,
});

const calculateDimensionsOriginal = imageRendererHelpersModule.calculateDimensions;

const dummyMediaClientConfig = {} as MediaClientConfig;

const GLOBAL_MEDIA_CARD_SSR = 'mediaCardSsr';
const GLOBAL_MEDIA_NAMESPACE = '__MEDIA_INTERNAL';
const PERFORMANCE_NOW = 1000;

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

const setGlobalSSRData = (id: string, data: any) => {
	// @ts-ignore
	window[GLOBAL_MEDIA_NAMESPACE] = { [GLOBAL_MEDIA_CARD_SSR]: { [id]: data } };
};

const HTMLMediaElement_play = HTMLMediaElement.prototype.play;
const HTMLMediaElement_pause = HTMLMediaElement.prototype.pause;

// The card's loading bar is also a `progressbar`, so match the upload bar by its accessible
// name to avoid picking up whichever one happens to be mounted.
const UPLOAD_PROGRESS_LABEL = 'Loading progress';

describe('Card ', () => {
	let currentObserver: any;
	let calculateSvgDimensionsMock: jest.SpyInstance;
	let calculateDimensionsMock: jest.SpyInstance;
	const intersectionObserver = new MockIntersectionObserver();

	const makeVisible = () => {
		act(() => {
			intersectionObserver.triggerIntersect({
				target: currentObserver,
				isIntersecting: true,
			});
		});
	};

	// TODO: Remove this workaround that avoids a race condition between two functions that set card status
	// Tracked by + explained in more detail in https://product-fabric.atlassian.net/browse/CXP-3751
	const simulateImageLoadDelay = async () => {
		await sleep(100);
	};

	beforeEach(() => {
		jest.clearAllMocks();
		calculateSvgDimensionsMock = jest.spyOn(svgHelpersModule, 'calculateSvgDimensions');
		calculateDimensionsMock = jest.spyOn(imageRendererHelpersModule, 'calculateDimensions');

		jest.spyOn(globalMediaEventEmitter, 'emit');
		/*
	  NOTE: This test case's speed can be improved by implementing jest.useFakeTimers({doNotFake: ['performance']}) after adopting jest version 28.x and above, see https://jest-archive-august-2023.netlify.app/docs/28.x/jest-object#jestusefaketimersfaketimersconfig for more detail.
	*/
		jest.spyOn(performanceModule, 'performanceNow').mockReturnValue(PERFORMANCE_NOW);

		(shouldPerformanceBeSampled as jest.Mock).mockReturnValue(true);

		intersectionObserver.setup({
			observe: (elem?: any) => {
				currentObserver = elem;
			},
			disconnect: () => {},
		});

		// @ts-ignore
		delete window[GLOBAL_MEDIA_NAMESPACE];
	});

	afterEach(() => {
		calculateSvgDimensionsMock.mockRestore();
		calculateDimensionsMock.mockRestore();
		// clear file streams cache so that the state
		// that is not managed by media-state will be reset
		getFileStreamsCache().removeAll();

		intersectionObserver.cleanup();
		// @ts-ignore
		document.fullscreenElement = undefined;
	});

	describe('should manage lazy loading', () => {
		it('should capture and report a11y violations', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const { container } = render(
				// `CardLoader` renders the loading bar while the async import resolves, and the
				// loading bar localises its aria-label via `useIntl`.
				<IntlProvider locale="en">
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader mediaClientConfig={dummyMediaClientConfig} identifier={identifier} />
					</MockedMediaClientProvider>
				</IntlProvider>,
			);

			await expect(container).toBeAccessible();
		});

		it('should lazy load by default', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader mediaClientConfig={dummyMediaClientConfig} identifier={identifier} />
				</MockedMediaClientProvider>,
			);
			// should always render image
			expect(await screen.findByTestId(imgTestId)).toBeInTheDocument();

			// should not render title box details
			expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
			expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
			expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

			// should not render a file type icon
			expect(screen.queryByLabelText('pdf')).not.toBeInTheDocument();

			// should render a spinner icon
			expect(screen.getByTestId(spinnerTestId)).toBeInTheDocument();
		});

		it('should load image when card comes into view', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader mediaClientConfig={dummyMediaClientConfig} identifier={identifier} />
				</MockedMediaClientProvider>,
			);

			// wait for ViewportDetector to be mounted before turning the card visible
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'loading',
				),
			);
			makeVisible();

			const img = await screen.findByTestId(imgTestId);
			expect(img).toBeInTheDocument();
			// Should not native lazy load when becomes visible
			expect(img.getAttribute('loading')).toBeNull();
		});

		it('should render immediately when not set to lazy load', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);
		});

		it('should enable native lazy loading when the preview is from global scope and card is out of the viewport', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const { id, collectionName } = identifier;
			const expectedPreview = { dataURI: tallImage, source: 'ssr-data' };

			// Key format: ${id}-${collectionName}-${resizeMode} (default resizeMode is 'crop')
			setGlobalSSRData(`${id}-${collectionName}-crop`, expectedPreview);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={true}
						ssr="client"
					/>
				</MockedMediaClientProvider>,
			);

			expect(screen.getByTestId(spinnerTestId)).toBeInTheDocument();
			const img = await screen.findByTestId(imgTestId);
			expect(img.getAttribute('loading')).toEqual('lazy');
		});

		it.each(['server', 'client'] as const)(
			`should enable native lazy load if preview is SSR and card is out of the viewport (preview source: %s)`,
			async (ssr) => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const dimensions = { width: 100, height: 100 };

				const { mediaApi } = createMockedMediaApi([fileItem]);

				const { id, collectionName } = identifier;
				// For ssr='client', we need to set up global SSR data
				// For ssr='server', getSSRPreview is called directly without needing global data
				if (ssr === 'client') {
					setGlobalSSRData(`${id}-${collectionName}-crop`, {
						dataURI: 'data:image/png;base64,test',
						source: 'ssr-data',
						dimensions,
					});
				}

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy
							dimensions={dimensions}
							ssr={ssr}
						/>
					</MockedMediaClientProvider>,
				);

				expect(screen.getByTestId(spinnerTestId)).toBeInTheDocument();
				const img = await screen.findByTestId(imgTestId);
				expect(img.getAttribute('loading')).toBe('lazy');
			},
		);
	});

	describe('should trigger callbacks', () => {
		it('for onClick when the card is clicked upon', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();
			const onClick = jest.fn();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						onClick={onClick}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);
			await user.click(card);
			expect(onClick).toHaveBeenCalledTimes(1);
		});

		it('for onMouseEnter when the mouse enters the card', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();
			const onMouseEnter = jest.fn();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						onMouseEnter={onMouseEnter}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);
			await user.hover(card);
			expect(onMouseEnter).toHaveBeenCalledTimes(1);
		});

		it('for onFocus when keyboard focus enters the card from outside', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const onFocus = jest.fn();
			const user = userEvent.setup();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						onFocus={onFocus}
						actions={[{ label: 'Download', handler: jest.fn() }]}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			// The card exposes a focusable action button, so tabbing moves real keyboard focus into the
			// card and the resulting focus event bubbles up to the wrapper.
			await screen.findByTestId('media-card-primary-action');
			await user.tab();

			expect(onFocus).toHaveBeenCalledTimes(1);
			expect(onFocus).toHaveBeenCalledWith(
				expect.objectContaining({
					event: expect.anything(),
					mediaItemDetails: expect.objectContaining({ id: identifier.id }),
				}),
			);
		});

		it('not for onFocus when focus moves between elements inside the card', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const onFocus = jest.fn();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						onFocus={onFocus}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);
			// Focus events bubble, so a descendant gaining focus re-fires onFocus on the card. When the
			// element losing focus is also inside the card, focus never left and should be ignored.
			fireEvent.focusIn(card, { relatedTarget: img });

			expect(onFocus).not.toHaveBeenCalled();
		});

		it('not for onFocus when focus is caused by a pointer interaction', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const onFocus = jest.fn();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						onFocus={onFocus}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);

			// Clicking an interactive element inside the card focuses it, which bubbles up as a focus
			// event. jsdom resolves `:focus-visible` for any focused element, so stub it to report what
			// a browser reports for pointer-initiated focus.
			const originalMatches = Element.prototype.matches;
			const matchesSpy = jest.spyOn(Element.prototype, 'matches').mockImplementation(function (
				this: Element,
				selector: string,
			) {
				return selector === ':focus-visible' ? false : originalMatches.call(this, selector);
			});

			try {
				fireEvent.focusIn(card, { relatedTarget: null });
				expect(onFocus).not.toHaveBeenCalled();
			} finally {
				matchesSpy.mockRestore();
			}
		});

		// TODO - missing onFullscreenChange callback
	});

	describe('should render an accessible preview (i.e. <img>)', () => {
		it('should render preview with name as the alternative text by default', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect((img as HTMLImageElement).alt).toBe('name.pdf');
		});

		it('should render preview without the alternative text if an empty string is provided', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						alt=""
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect((img as HTMLImageElement).alt).toBe('');
		});

		it('should render preview with alternative text when "alt" is provided', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						alt="alt text"
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect((img as HTMLImageElement).alt).toBe('alt text');
		});

		it('should render preview with mediaBlobUrlAttrs attached', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						contextId={'some-context'}
						alt={'alt text'}
						dimensions={{ width: 100, height: 100 }}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect((img as HTMLImageElement).src).toContain(
				`#media-blob-url=true&id=${identifier.id}&collection=${identifier.collectionName}&contextId=some-context&width=100&height=100&alt=alt%20text`,
			);
		});
	});

	describe('should manage its resize mode', () => {
		it('should render "crop" resize mode by default', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const style = window.getComputedStyle(img);
			expect(style.maxWidth).toBe('100%');
			expect(style.maxHeight).toBe('');
		});

		// TODO - investigate if "fit" and "full-fit" are redundantly identical
		it('should render "fit" resize mode correctly', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						resizeMode="fit"
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const style = window.getComputedStyle(img);
			expect(style.maxWidth).toBe('100%');
			expect(style.maxHeight).toBe('100%');
		});

		it('should render "full-fit" resize mode correctly', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						resizeMode="full-fit"
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const style = window.getComputedStyle(img);
			expect(style.maxWidth).toBe('100%');
			expect(style.maxHeight).toBe('100%');
		});

		it('should render "stretchy-fit" resize mode correctly', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						resizeMode="stretchy-fit"
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const style = window.getComputedStyle(img);
			expect(style.maxWidth).toBe('');
			expect(style.maxHeight).toBe('');
			expect(style.height).toBe('100%');
		});
	});

	describe('should manage its dimensions', () => {
		it('should use default dimensions for the default "image" appearance', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			const card = await screen.findByTestId(cardTestId);
			const style = window.getComputedStyle(card);
			// Retrieve the value of the CSS variable
			const width = style.getPropertyValue(LOCAL_WIDTH_VARIABLE);
			const height = style.getPropertyValue(LOCAL_HEIGHT_VARIABLE);
			expect(height).toBe('125px');
			expect(width).toBe('156px');
		});

		it('should use default dimensions for a "square" appearance', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						appearance="square"
					/>
				</MockedMediaClientProvider>,
			);

			const card = await screen.findByTestId(cardTestId);
			const style = window.getComputedStyle(card);
			// Retrieve the value of the CSS variable
			const width = style.getPropertyValue(LOCAL_WIDTH_VARIABLE);
			const height = style.getPropertyValue(LOCAL_HEIGHT_VARIABLE);
			expect(height).toBe('300px');
			expect(width).toBe('300px');
		});

		it('should use default dimensions for a "horizontal" appearance', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						appearance="horizontal"
					/>
				</MockedMediaClientProvider>,
			);

			const card = await screen.findByTestId(cardTestId);
			const style = window.getComputedStyle(card);
			// Retrieve the value of the CSS variable
			const width = style.getPropertyValue(LOCAL_WIDTH_VARIABLE);
			const height = style.getPropertyValue(LOCAL_HEIGHT_VARIABLE);
			expect(height).toBe('125px');
			expect(width).toBe('435px');
		});

		it('should update with new dimensions', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const { rerender } = render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						dimensions={{ width: 100, height: 500 }}
					/>
				</MockedMediaClientProvider>,
			);

			expect(await screen.findByTestId(cardTestId)).toBeInTheDocument();

			rerender(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						dimensions={{ width: 400, height: 400 }}
					/>
				</MockedMediaClientProvider>,
			);

			const card = await screen.findByTestId(cardTestId);
			const style = window.getComputedStyle(card);
			// Retrieve the value of the CSS variable
			const width = style.getPropertyValue(LOCAL_WIDTH_VARIABLE);
			const height = style.getPropertyValue(LOCAL_HEIGHT_VARIABLE);
			expect(height).toBe('400px');
			expect(width).toBe('400px');
		});

		it('should set custom dimensions', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						appearance="square"
						dimensions={{ width: 100, height: 500 }}
					/>
				</MockedMediaClientProvider>,
			);

			const card = await screen.findByTestId(cardTestId);
			const style = window.getComputedStyle(card);
			// Retrieve the value of the CSS variable
			const width = style.getPropertyValue(LOCAL_WIDTH_VARIABLE);
			const height = style.getPropertyValue(LOCAL_HEIGHT_VARIABLE);
			expect(height).toBe('500px');
			expect(width).toBe('100px');
		});

		it('should set custom percentage dimensions', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						appearance="square"
						dimensions={{ width: '20%', height: '20%' }}
					/>
				</MockedMediaClientProvider>,
			);

			const card = await screen.findByTestId(cardTestId);
			const style = window.getComputedStyle(card);
			// Retrieve the value of the CSS variable
			const width = style.getPropertyValue(LOCAL_WIDTH_VARIABLE);
			const height = style.getPropertyValue(LOCAL_HEIGHT_VARIABLE);
			expect(height).toBe('20%');
			expect(width).toBe('20%');
		});

		// TODO - this actually successfully renders but has bad behaviour: it renders to be 100% width and 0 height (i.e. you can't see it)
		it.skip('should ignore invalid custom dimensions', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						appearance="square"
						dimensions={{ width: 'invalid', height: 'invalid' }}
					/>
				</MockedMediaClientProvider>,
			);

			const card = await screen.findByTestId(cardTestId);
			const style = window.getComputedStyle(card);
			// Retrieve the value of the CSS variable
			const width = style.getPropertyValue(LOCAL_WIDTH_VARIABLE);
			const height = style.getPropertyValue(LOCAL_HEIGHT_VARIABLE);
			expect(height).toBe('300px');
			expect(width).toBe('300px');
		});
	});

	describe('should manage its orientation', () => {
		it('should not rotate the preview by default (i.e. preview has an orientation of 1)', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);
			const style = window.getComputedStyle(img);
			expect(style.transform).not.toContain('rotate');
		});

		const rotated = sampleBinaries.jpgRotated();
		type BinaryKey = keyof Awaited<typeof rotated>;
		type TestArgs = { binaryKey: BinaryKey; result: string };

		it.each`
			binaryKey       | rotation | result
			${'landscape2'} | ${2}     | ${'rotateY(180deg)'}
			${'landscape3'} | ${3}     | ${'rotate(180deg)'}
			${'landscape4'} | ${4}     | ${'rotateY(180deg)'}
			${'landscape5'} | ${5}     | ${'rotateY(180deg)'}
			${'landscape6'} | ${6}     | ${'rotate(90deg)'}
			${'landscape7'} | ${7}     | ${'rotateY(180deg)'}
			${'landscape8'} | ${8}     | ${'rotate(270deg)'}
		`(
			'should rotate the preview if it has an orientation equal to $rotation',
			async ({ binaryKey, result }: TestArgs) => {
				const binary = (await rotated)[binaryKey];

				const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				// We only rotate local preview
				uploadItem(fileItem, 0.5, binary);

				const dimensions = { width: 100, height: 100 };

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							dimensions={dimensions}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				const style = window.getComputedStyle(img);
				expect(style.transform).toContain(result);
			},
		);
	});

	// TODO - should demonstrate its selection by its role
	describe('should manage its selection', () => {
		it('should render as not selected by default', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			// should not be selected
			expect(await screen.findByTestId('media-file-card-view')).not.toHaveAttribute(
				'data-test-selected',
			);
		});

		it('should render as selected', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						selected
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			// should be selected
			expect(document.querySelector('[data-test-selected="true"]')).toBeInTheDocument();
		});
	});

	describe('should render a tick box appropriately', () => {
		it('should not render a tick box by default', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect(screen.queryByLabelText('tick')).not.toBeInTheDocument();
		});

		it('should render a tick box when the card is "selectable"', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						selectable
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect(screen.getByLabelText('tick')).toBeInTheDocument();
		});
	});

	describe('should render card correctly', () => {
		describe('when "disableOverlay" is false by default', () => {
			it('when there is no remote preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithoutRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				// should render an image
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when fetching the remote preview errors out (RemotePreviewError: remote-preview-fetch)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);
				mediaApi.getImage = async () => {
					throw new Error('remote-preview-fetch');
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render a preview img
				expect(screen.queryByTestId(imgTestId)).not.toBeInTheDocument();

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when loading the remote preview errors out (ImageLoadError: remote-uri)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getImage = async () => new Blob(); // empty blob will cause an error

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should be attempting to load the preview
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'loading-preview',
					),
				);

				// simulate that the file was unsuccessfully loaded in the browser
				const img = await screen.findByTestId(imgTestId);
				fireEvent.error(img);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when a serverRateLimited error occurs (RequestError: serverRateLimited)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createRateLimitedError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Failed to load')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when a pollingMaxAttemptsExceeded error occurs (PollingError: pollingMaxAttemptsExceeded)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createPollingMaxAttemptsError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Failed to load')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when there is an empty items error (emptyItems, metadata-fetch)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(); // Intentionally skipping fileItem

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Failed to load')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when file id is invalid (invalidFileId, metadata-fetch)', async () => {
				const [fileItem, baseIdentifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const identifier = { ...baseIdentifier, id: 'INVALID ID' };

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Failed to load')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when backend fails to process the file (status: failed-processing) ', async () => {
				const [fileItem, identifier] = generateSampleFileItem.failedPdf();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'failed-processing',
					),
				);

				// should provide a download action
				expect(
					screen.queryByRole('button', { name: `${fileItem.details.name} — Download` }),
				).toBeInTheDocument();

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when loading', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader mediaClientConfig={dummyMediaClientConfig} identifier={identifier} />
					</MockedMediaClientProvider>,
				);

				// should not render title box contents
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render a file type icon
				expect(screen.queryByLabelText('pdf')).not.toBeInTheDocument();

				// should render a spinner
				expect(screen.queryByTestId(spinnerTestId)).toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when backend is processing the file (status: processing)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.processingPdf();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should be processing
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'processing',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should render message correctly
				expect(screen.queryByText('Creating preview...')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when uploading with a progress of 0', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should be uploading
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				// should render an image
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).toBeInTheDocument();
				expect(document.querySelector('[aria-valuenow="0"]')).toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="0"]')).toBeInTheDocument();
			});

			it('when uploading with a progress of 0.5', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should be uploading
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				// should render an image
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).toBeInTheDocument();
				expect(document.querySelector('[aria-valuenow="50"]')).toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="0.5"]')).toBeInTheDocument();
			});

			it('when successfully being processed after uploading without a local preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem, processItem } =
					createMockedMediaClientProvider({
						initialItems: fileItem,
					});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should be attempting in uploading status
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				uploadItem(fileItem, 1);
				processItem(fileItem, 1);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId, undefined);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy(), { timeout: 1500 });
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should be fully processed
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should not render file type icon
				expect(screen.queryByLabelText('pdf')).not.toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="1"]')).toBeInTheDocument();
			});

			it('when uploading with a local preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0.8);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// should render a preview img
				await screen.findByTestId(imgTestId);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				// expect(screen.queryByLabelText('png')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).toBeInTheDocument();
				expect(document.querySelector('[aria-valuenow="80"]')).toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="0.8"]')).toBeInTheDocument();
			});

			it('when successfully being processed after uploading with a local preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem, processItem } =
					createMockedMediaClientProvider({
						initialItems: fileItem,
					});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				uploadItem(fileItem, 1);
				processItem(fileItem, 1);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				// should render a preview img
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				// expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="1"]')).toBeInTheDocument();
			});

			it('when the card is never loaded', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				// Skipping the file item intentionally
				const { mediaApi } = createMockedMediaApi();

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader mediaClientConfig={dummyMediaClientConfig} identifier={identifier} />
					</MockedMediaClientProvider>,
				);

				// should always render image
				expect(await screen.findByTestId(imgTestId)).toBeInTheDocument();

				// should not render title box contents
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should not render a file type icon
				expect(screen.queryByLabelText('pdf')).not.toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should render a spinner
				expect(screen.queryByTestId(spinnerTestId)).toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when there is an upload error', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				uploadItem(fileItem, 'error');

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).toBeInTheDocument();
				expect(screen.queryByText('Failed to upload')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when an error occurs after the card is complete', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				// Main endpoints will fail from now
				mediaApi.getImage = async () => {
					throw new Error('random error after card is complete');
				};
				mediaApi.getItems = async () => {
					throw new Error('random error after card is complete');
				};

				// card should ignore the error
				await expect(
					waitFor(() =>
						expect(document.querySelector('[data-test-status="error"]')).toBeInTheDocument(),
					),
				).rejects.toThrow();

				// should render title box correctly
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render an error message
				expect(screen.queryByText('Failed to load')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when DateOverride is provided', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithoutRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				const overridenDates = {
					[identifier.id]: 1717372607454,
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<DateOverrideContext.Provider value={overridenDates}>
							<CardLoader
								mediaClientConfig={dummyMediaClientConfig}
								identifier={identifier}
								isLazy={false}
							/>
						</DateOverrideContext.Provider>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				// should render the updated date
				expect(screen.queryByText('02 Jun 2024, 11:56 PM')).toBeInTheDocument();
			});
		});

		describe('when "disableOverlay" is true', () => {
			it('when there is no remote preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithoutRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				// should render an image
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when fetching the remote preview errors out (RemotePreviewError: remote-preview-fetch)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getImage = async () => {
					throw new Error('remote-preview-fetch');
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render an image
				expect(screen.queryByTestId(imgTestId)).not.toBeInTheDocument();

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when loading the remote preview errors out (ImageLoadError: remote-uri)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);
				mediaApi.getImage = async () => new Blob();

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should be attempting to load the preview
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'loading-preview',
					),
				);

				// simulate that the file was unsuccessfully loaded in the browser
				const img = await screen.findByTestId(imgTestId);
				fireEvent.error(img);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when a serverRateLimited error occurs (RequestError: serverRateLimited)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createRateLimitedError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render error message
				expect(screen.queryByText('Failed to load')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when a pollingMaxAttemptsExceeded error occurs (PollingError: pollingMaxAttemptsExceeded)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createPollingMaxAttemptsError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render error message
				expect(screen.queryByText('Failed to load')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when there is an empty items error (emptyItems, metadata-fetch)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(); // Intentionally skipping fileItem

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render error message
				expect(screen.queryByText('Failed to load')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when file id is invalid (invalidFileId, metadata-fetch)', async () => {
				const [fileItem, baseIdentifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const identifier = { ...baseIdentifier, id: 'INVALID ID' };

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render error message
				expect(screen.queryByText('Failed to load')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('media-type')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when backend fails to process the file (status: failed-processing) ', async () => {
				const [fileItem, identifier] = generateSampleFileItem.failedPdf();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'failed-processing',
					),
				);

				// should not provide a download action
				expect(
					screen.queryByRole('button', { name: `${fileItem.details.name} — Download` }),
				).not.toBeInTheDocument();

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should render error message correctly
				expect(screen.queryByText('Preview unavailable')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when loading', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// should not render a title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render a file type icon
				expect(screen.queryByLabelText('pdf')).not.toBeInTheDocument();

				// should render a spinner
				expect(screen.queryByTestId(spinnerTestId)).toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when backend is processing the file (status: processing)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.processingPdf();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should be processing
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'processing',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should render message correctly
				expect(screen.queryByText('Creating preview...')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when uploading with a progress of 0', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should be uploading
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				// should render an image
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).toBeInTheDocument();
				expect(document.querySelector('[aria-valuenow="0"]')).toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="0"]')).toBeInTheDocument();
			});

			it('when uploading with a progress of 0.5', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should be uploading
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				// should render an image
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).toBeInTheDocument();
				expect(document.querySelector('[aria-valuenow="50"]')).toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="0.5"]')).toBeInTheDocument();
			});

			it('when successfully being processed after uploading without a local preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem, processItem } =
					createMockedMediaClientProvider({
						initialItems: fileItem,
					});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// card should be attempting in uploading status
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				uploadItem(fileItem, 1);
				processItem(fileItem, 1);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should not render file type icon
				expect(screen.queryByLabelText('pdf')).not.toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="1"]')).toBeInTheDocument();
			});

			it('when uploading with a local preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0.8);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// should render a preview img
				await screen.findByTestId(imgTestId);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				// expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).toBeInTheDocument();
				expect(document.querySelector('[aria-valuenow="80"]')).toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="0.8"]')).toBeInTheDocument();
			});

			it('when successfully being processed after uploading with a local preview', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem, processItem } =
					createMockedMediaClientProvider({
						initialItems: fileItem,
					});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				uploadItem(fileItem, 1);
				processItem(fileItem, 1);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(
					() => expect(document.querySelector('[data-test-status="complete"]')).toBeInTheDocument(),
					{ timeout: 10000 },
				);

				// should render a preview img
				expect(screen.queryByTestId(imgTestId)).toBeInTheDocument();

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should render file type icon correctly
				// expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar correctly
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
				expect(document.querySelector('[data-test-progress="1"]')).toBeInTheDocument();
			});

			it('when the card is never loaded', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				// Skipping the file item intentionally
				const { mediaApi } = createMockedMediaApi();

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// should always render image
				expect(await screen.findByTestId(imgTestId)).toBeInTheDocument();

				// should not render a title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('24 Aug 2023, 05:11 AM')).not.toBeInTheDocument();

				// should not render a file type icon
				expect(screen.queryByLabelText('pdf')).not.toBeInTheDocument();

				// should not render a creating preview message
				expect(screen.queryByText('Creating preview...')).not.toBeInTheDocument();

				// should render a spinner
				expect(screen.queryByTestId(spinnerTestId)).toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			it('when there is an upload error', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, uploadItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				uploadItem(fileItem, 0.5);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				uploadItem(fileItem, 'error');

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).not.toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();

				expect(screen.queryByText('Failed to upload')).toBeInTheDocument();

				// should render file type icon correctly
				expect(screen.queryByLabelText('pdf')).toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});

			// TODO: Fix when the Mocked Media API is updated from https://product-fabric.atlassian.net/browse/MEX-2642
			// TODO: This case is not techinally feasible
			it.skip('when an error occurs after the card is complete', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);

				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				//act(() => {
				// TODO: Fix when the Mocked Media API is updated from https://product-fabric.atlassian.net/browse/MEX-2642
				// mediaClient.__DO_NOT_USE__getMediaStore().setState((state) => {
				//   state.files[fileItem.id] = {
				//     status: 'error',
				//     id: fileItem.id,
				//     reason: 'some error reason',
				//     details: {},
				//   };
				// });
				// });

				// card should ignore the error
				expect(await screen.findByTestId('media-file-card-view')).not.toHaveAttribute(
					'data-test-status',
					'error',
				);

				// should not render title box
				expect(screen.queryByTestId(titleBoxTestId)).toBeInTheDocument();
				expect(screen.queryByText(fileItem.details.name)).not.toBeInTheDocument();
				expect(screen.queryByText('04 Aug 2023, 01:40 AM')).not.toBeInTheDocument();
				expect(screen.queryByLabelText('Warning')).not.toBeInTheDocument();

				// should not render an error message
				expect(screen.queryByText('Failed to load')).not.toBeInTheDocument();

				// should not render a spinner
				expect(screen.queryByTestId(spinnerTestId)).not.toBeInTheDocument();

				// should not render a progress bar
				expect(
					screen.queryByRole('progressbar', { name: UPLOAD_PROGRESS_LABEL }),
				).not.toBeInTheDocument();
			});
		});
	});

	describe('should manage inline player', () => {
		it('should render a video player when a video is clicked upon', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();
			const onClick = jest.fn();
			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						onClick={onClick}
						useInlinePlayer
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const playBtn = screen.getByLabelText('play');
			await user.click(playBtn);
			await waitFor(() => expect(document.querySelector('video')).toBeInTheDocument());
		});

		it('should not render an inline video when an error occurs', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			mediaApi.getFileBinaryURL = async () => {
				throw new Error();
			};
			mediaApi.getArtifactURL = async () => {
				throw new Error();
			};

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						useInlinePlayer
						disableOverlay
					/>
				</MockedMediaClientProvider>,
			);

			// card should completely process the error
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'error',
				),
			);

			expect(screen.queryByLabelText('play')).not.toBeInTheDocument();
			expect(screen.queryByRole('video')).not.toBeInTheDocument();
		});

		it('should render preview unavailable when video is failed processing and inline player enabled', async () => {
			const [fileItem, identifier] = generateSampleFileItem.failedVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const original = mediaApi.getItems;

			let resolveItems = () => {};

			mediaApi.getItems = jest.fn(async (...args) => {
				await new Promise<void>((res) => {
					resolveItems = res;
				});
				return original(...args);
			});

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						disableOverlay
						useInlinePlayer
						appearance="auto"
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			await waitFor(() => {
				expect(mediaApi.getItems).toHaveBeenCalled();
			});

			act(() => {
				resolveItems();
			});

			// simulate that the file has been fully loaded by the browser
			const PreviewUnavailable = await screen.findByText('Preview unavailable', undefined);
			expect(PreviewUnavailable).toBeInTheDocument();

			expect(screen.queryByTestId(spinnerTestId, undefined)).not.toBeInTheDocument();
		});
	});

	describe('should update when a new identifier is provided', () => {
		it('for a new file identifier', async () => {
			global.URL.createObjectURL = () => 'create-object-url-1';

			const [fileItem1, identifier1] = generateSampleFileItem.workingPdfWithRemotePreview();
			const [fileItem2, identifier2] = generateSampleFileItem.workingJpegWithRemotePreview();
			const { mediaApi } = createMockedMediaApi([fileItem1, fileItem2]);

			const { rerender } = render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier1}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect((img as HTMLImageElement).src).toContain('create-object-url-1');
			expect(screen.queryByText(fileItem1.details.name)).toBeInTheDocument();
			expect(screen.queryByText('04 Aug 2023, 01:40 AM')).toBeInTheDocument();

			global.URL.createObjectURL = () => 'create-object-url-2';

			rerender(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier2}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const newImg = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(newImg.getAttribute('src')).toBeTruthy());

			fireEvent.load(newImg);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect((newImg as HTMLImageElement).src).toContain('create-object-url-2');
			expect(await screen.findByText(fileItem2.details.name)).toBeInTheDocument();
			expect(screen.queryByText('11 Jan 2017, 04:48 AM')).toBeInTheDocument();

			// reset createObjectURL
			global.URL.createObjectURL = () => 'mock result of URL.createObjectURL()';
		});

		it('for a new external image identifier', async () => {
			const { mediaApi } = createMockedMediaApi();
			const extIdentifier = {
				mediaItemType: 'external-image',
				dataURI: 'ext-uri',
				name: 'ext',
			} as const;
			const { rerender } = render(
				// Strictly speaking, the Mocked Provider is not required for this test, but we added to make sure it doesn't add noise
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={extIdentifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect(screen.getByText(extIdentifier.name)).toBeInTheDocument();
			expect((img as HTMLImageElement).src).toContain(extIdentifier.dataURI);

			const newExtIdentifier = {
				mediaItemType: 'external-image',
				dataURI: 'new-ext-uri',
				name: 'nExt',
			} as const;

			rerender(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={newExtIdentifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const newImg = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(newImg.getAttribute('src')).toBeTruthy());

			fireEvent.load(newImg);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect(screen.getByText(newExtIdentifier.name)).toBeInTheDocument();
			expect((newImg as HTMLImageElement).src).toContain(newExtIdentifier.dataURI);
		});
	});

	it('should trigger download action successfully when clicked', async () => {
		const [fileItem, identifier] = generateSampleFileItem.failedPdf();
		const { mediaApi } = createMockedMediaApi(fileItem);

		const binaryUrl = 'binary-url';
		const getFileBinaryURL = jest.spyOn(mediaApi, 'getFileBinaryURL').mockResolvedValue(binaryUrl);
		const testUrl = jest.spyOn(mediaApi, 'testUrl');

		const user = userEvent.setup();

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					isLazy={false}
				/>
			</MockedMediaClientProvider>,
		);

		// card should completely process the error
		await waitFor(async () =>
			expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
				'data-test-status',
				'failed-processing',
			),
		);

		const btn = screen.getByRole('button', { name: `${fileItem.details.name} — Download` });
		await user.click(btn);

		expect(getFileBinaryURL).toHaveBeenCalledWith(
			fileItem.id,
			fileItem.collection,
			undefined,
			fileItem.details.name,
		);
		expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
			traceContext: expect.objectContaining({ traceId: expect.any(String) }),
		});

		expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
		expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
			fileId: fileItem.id,
			isUserCollection: false,
			viewingLevel: 'download',
		});

		expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'mediaCardDownload',
			attributes: {
				fileMimetype: fileItem.details.mimeType,
				status: 'success',
				fileAttributes: {
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileId: fileItem.id,
					fileSize: fileItem.details.size,
					fileStatus: 'failed-processing',
				},
				metadataTraceContext: {
					spanId: expect.any(String),
					traceId: expect.any(String),
				},
				traceContext: expect.objectContaining({
					traceId: expect.any(String),
				}),
			},
		});
	});

	it('should attach download action when shouldEnableDownloadButton is passed', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
		const { mediaApi } = createMockedMediaApi(fileItem);

		const binaryUrl = 'binary-url';
		const getFileBinaryURL = jest.spyOn(mediaApi, 'getFileBinaryURL').mockResolvedValue(binaryUrl);
		const testUrl = jest.spyOn(mediaApi, 'testUrl');

		const user = userEvent.setup();

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					isLazy={false}
					shouldEnableDownloadButton
				/>
			</MockedMediaClientProvider>,
		);

		const btn = await screen.findByRole('button', { name: `${fileItem.details.name} — Download` });
		await user.click(btn);

		expect(getFileBinaryURL).toHaveBeenCalledWith(
			fileItem.id,
			fileItem.collection,
			undefined,
			fileItem.details.name,
		);
		expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
			traceContext: expect.objectContaining({ traceId: expect.any(String) }),
		});

		expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
		expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
			fileId: fileItem.id,
			isUserCollection: false,
			viewingLevel: 'download',
		});

		expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'mediaCardDownload',
			attributes: {
				fileMimetype: fileItem.details.mimeType,
				status: 'success',
				fileAttributes: {
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileId: fileItem.id,
					fileSize: fileItem.details.size,
					fileStatus: 'processed',
				},
				metadataTraceContext: {
					spanId: expect.any(String),
					traceId: expect.any(String),
				},
				traceContext: expect.objectContaining({
					traceId: expect.any(String),
				}),
			},
		});
	});

	it('should block downloads when DSP is enabled', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
		const { MockedMediaClientProvider, mediaApi } = createMockedMediaClientProvider({
			initialItems: fileItem,
			mediaClientConfig: { enforceDataSecurityPolicy: true },
		});

		const binaryUrl = 'binary-url';
		const getFileBinaryURL = jest.spyOn(mediaApi, 'getFileBinaryURL').mockResolvedValue(binaryUrl);
		const testUrl = jest.spyOn(mediaApi, 'testUrl');

		const user = userEvent.setup();

		render(
			<MockedMediaClientProvider>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					isLazy={false}
					shouldEnableDownloadButton
				/>
			</MockedMediaClientProvider>,
		);

		const btn = await screen.findByRole('button', {
			name: `${fileItem.details.name} — Download Disabled`,
		});
		expect(btn).toBeDisabled();
		await user.click(btn);

		expect(getFileBinaryURL).not.toHaveBeenCalled();
		expect(testUrl).not.toHaveBeenCalled();
		expect(globalMediaEventEmitter.emit).not.toHaveBeenCalled();

		expect(mockCreateAnalyticsEvent).not.toHaveBeenCalledWith(
			expect.objectContaining({
				actionSubject: 'mediaCardDownload',
				attributes: expect.objectContaining({ status: 'success' }),
			}),
		);
	});

	it('should log failed download action', async () => {
		const [fileItem, identifier] = generateSampleFileItem.failedPdf();
		const { mediaApi } = createMockedMediaApi(fileItem);

		const binaryUrl = 'binary-url';
		const getFileBinaryURL = jest.spyOn(mediaApi, 'getFileBinaryURL').mockResolvedValue(binaryUrl);
		const testUrl = jest
			.spyOn(mediaApi, 'testUrl')
			.mockRejectedValue(createServerUnauthorizedError());

		const user = userEvent.setup();

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					isLazy={false}
				/>
			</MockedMediaClientProvider>,
		);

		// card should completely process the error
		await waitFor(async () =>
			expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
				'data-test-status',
				'failed-processing',
			),
		);

		const btn = screen.getByRole('button', { name: `${fileItem.details.name} — Download` });
		await user.click(btn);

		expect(getFileBinaryURL).toHaveBeenCalledWith(
			fileItem.id,
			fileItem.collection,
			undefined,
			fileItem.details.name,
		);
		expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
			traceContext: expect.objectContaining({ traceId: expect.any(String) }),
		});

		expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'mediaCardDownload',
			attributes: {
				error: 'serverUnauthorized',
				errorDetail: 'inner error message',
				failReason: 'download',
				fileMimetype: fileItem.details.mimeType,
				status: 'fail',
				statusCode: 403,
				fileAttributes: {
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileId: fileItem.id,
					fileSize: fileItem.details.size,
					fileStatus: 'failed-processing',
				},
				metadataTraceContext: {
					spanId: expect.any(String),
					traceId: expect.any(String),
				},
				traceContext: expect.objectContaining({
					traceId: expect.any(String),
				}),
				request: {
					attempts: 5,
					clientExhaustedRetries: true,
					mediaEnv: 'test-media-env',
					mediaRegion: 'test-media-region',
					statusCode: 403,
					traceContext: {
						spanId: expect.any(String),
						traceId: expect.any(String),
					},
				},
			},
		});
	});

	it('should display a warning message when the downloading file is marked as abusive', async () => {
		const [fileItem, identifier] = generateSampleFileItem.abuseImage();
		const { mediaApi } = createMockedMediaApi(fileItem);

		const binaryUrl = 'binary-url';
		const getFileBinaryURL = jest.spyOn(mediaApi, 'getFileBinaryURL').mockResolvedValue(binaryUrl);
		const testUrl = jest.spyOn(mediaApi, 'testUrl');

		const user = userEvent.setup();

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					isLazy={false}
					shouldEnableDownloadButton
				/>
			</MockedMediaClientProvider>,
		);

		const btn = await screen.findByRole('button', { name: `${fileItem.details.name} — Download` });
		await user.click(btn);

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
		expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
			traceContext: expect.objectContaining({ traceId: expect.any(String) }),
		});

		expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(2);
		expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
			fileId: fileItem.id,
			isUserCollection: false,
			viewingLevel: 'minimal',
		});
		expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
			fileId: fileItem.id,
			isUserCollection: false,
			viewingLevel: 'download',
		});

		expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'mediaCardDownload',
			attributes: {
				fileMimetype: fileItem.details.mimeType,
				status: 'success',
				fileAttributes: {
					fileMediatype: fileItem.details.mediaType,
					fileMimetype: fileItem.details.mimeType,
					fileId: fileItem.id,
					fileSize: fileItem.details.size,
					fileStatus: 'processed',
				},
				metadataTraceContext: {
					spanId: expect.any(String),
					traceId: expect.any(String),
				},
				traceContext: expect.objectContaining({
					traceId: expect.any(String),
				}),
			},
		});
	});

	it('should not download when cancelling from the abuse warning message', async () => {
		const [fileItem, identifier] = generateSampleFileItem.abuseSvg();
		const { mediaApi } = createMockedMediaApi(fileItem);

		const binaryUrl = 'binary-url';
		const getFileBinaryURL = jest.spyOn(mediaApi, 'getFileBinaryURL').mockResolvedValue(binaryUrl);
		const testUrl = jest.spyOn(mediaApi, 'testUrl');

		const user = userEvent.setup();

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					isLazy={false}
					shouldEnableDownloadButton
				/>
			</MockedMediaClientProvider>,
		);

		const btn = await screen.findByRole('button', { name: `${fileItem.details.name} — Download` });
		await user.click(btn);

		const warningMsg = await screen.findByTestId('mediaAbuseModal');
		expect(warningMsg).toBeInTheDocument();

		const cancel = await screen.findByText('Cancel');
		await user.click(cancel);

		expect(getFileBinaryURL).not.toHaveBeenCalled();
		expect(testUrl).not.toHaveBeenCalled();
		expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
		expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
			fileId: fileItem.id,
			isUserCollection: false,
			viewingLevel: 'minimal',
		});

		expect(mockCreateAnalyticsEvent).not.toHaveBeenCalledWith(
			expect.objectContaining({
				actionSubject: 'mediaCardDownload',
				attributes: expect.objectContaining({ status: 'success' }),
			}),
		);
	});

	describe('should manage MediaViewer integration', () => {
		it('should render Media Viewer when clicked when "shouldOpenMediaViewer" is true', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						shouldOpenMediaViewer
					/>
				</MockedMediaClientProvider>,
			);

			// card should be attempting to load the preview
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'loading-preview',
				),
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);
			await user.click(card);
			expect(await screen.findByTestId(mediaViewerTestId)).toBeInTheDocument();
		});

		it('should not render Media Viewer when clicked when "shouldOpenMediaViewer" is false by default', async () => {
			const user = userEvent.setup();
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);
			await user.click(card);
			await expect(screen.findByTestId(mediaViewerTestId)).rejects.toThrow();
		});

		it('should render Media Viewer with an item', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						shouldOpenMediaViewer
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);
			await user.click(card);

			const mediaViewer = await screen.findByTestId(mediaViewerTestId);
			expect(mediaViewer).toBeInTheDocument();

			expect(await within(mediaViewer).findByText(fileItem.details.name)).toBeInTheDocument();
		});

		it('should open the media viewer when button is clicked and focus button when closed', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						shouldOpenMediaViewer
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const openButton = screen.getByText('Open name.pdf');
			await user.tab();
			expect(openButton).toHaveFocus();
			await user.keyboard('{Enter}');

			const mediaViewer = await screen.findByTestId(mediaViewerTestId);
			expect(mediaViewer).toBeInTheDocument();
			expect(openButton).not.toHaveFocus();

			const closeButton = screen.getByLabelText('Close');
			expect(closeButton).toBeInTheDocument();
			await user.click(closeButton);

			expect(mediaViewer).not.toBeInTheDocument();
			expect(openButton).toHaveFocus();
		});

		it('should not render Media Viewer for a video when "useInlinePlayer" is true', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();
			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						shouldOpenMediaViewer
						useInlinePlayer
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const card = screen.getByTestId(cardTestId);
			await user.click(card);
			await expect(screen.findByTestId(mediaViewerTestId)).rejects.toThrow();
		});

		describe('reporting the Media Viewer item for an external image', () => {
			const experimentName = 'cc_comments_media_viewer_sidebar';
			const extIdentifier = {
				mediaItemType: 'external-image',
				dataURI: 'ext-uri',
				name: 'ext',
			} as const;
			const onSelectedItemChange = jest.fn();
			const mediaViewerExtensions = { onSelectedItemChange };
			const getMediaViewerPosition = jest.fn();

			const openMediaViewer = async (user: ReturnType<typeof userEvent.setup>) => {
				const { mediaApi } = createMockedMediaApi();
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
							shouldOpenMediaViewer
							mediaViewerExtensions={mediaViewerExtensions}
							getMediaViewerPosition={getMediaViewerPosition}
						/>
					</MockedMediaClientProvider>,
				);

				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				await user.click(screen.getByTestId(cardTestId));
				expect(await screen.findByTestId(mediaViewerTestId)).toBeInTheDocument();
			};

			it('should pass its extensions to Media Viewer and report its item and position getter on open and null on close', async () => {
				const user = userEvent.setup();
				mockExpEnabled(experimentName);

				// Opening the viewer hands it this card's extensions and reports this card's item.
				await openMediaViewer(user);
				expect(jest.mocked(MediaViewer).mock.lastCall?.[0].extensions).toBe(mediaViewerExtensions);
				expect(onSelectedItemChange).toHaveBeenLastCalledWith(
					extIdentifier,
					getMediaViewerPosition,
				);

				// Closing it reports null.
				await user.click(await screen.findByTestId('media-viewer-close-button'));
				expect(onSelectedItemChange).toHaveBeenLastCalledWith(null, undefined);
			});

			it('should pass no extensions to Media Viewer when the experiment is off', async () => {
				const user = userEvent.setup();
				mockExpDisabled(experimentName);

				await openMediaViewer(user);

				// Without the experiment, the viewer gets no extensions and nothing is reported.
				expect(jest.mocked(MediaViewer).mock.lastCall?.[0].extensions).toBeUndefined();
				expect(onSelectedItemChange).not.toHaveBeenCalled();
			});
		});

		describe('restoring the Media Viewer for an external image on mount', () => {
			const experimentName = 'cc_comments_media_viewer_sidebar';
			const extIdentifier = {
				mediaItemType: 'external-image',
				dataURI: 'ext-uri',
				name: 'ext',
			} as const;

			const getMediaViewerPosition = jest.fn();

			it('should open Media Viewer on mount with the item returned by getMediaViewerSelectedItem, passing the position getter', async () => {
				mockExpEnabled(experimentName);
				const getMediaViewerSelectedItem = jest.fn().mockReturnValue(extIdentifier);
				const { mediaApi } = createMockedMediaApi();

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
							shouldOpenMediaViewer
							mediaViewerExtensions={{ getMediaViewerSelectedItem }}
							getMediaViewerPosition={getMediaViewerPosition}
						/>
					</MockedMediaClientProvider>,
				);

				const mediaViewer = await screen.findByTestId(mediaViewerTestId);
				expect(await within(mediaViewer).findByText(extIdentifier.name)).toBeInTheDocument();
				expect(getMediaViewerSelectedItem).toHaveBeenCalledWith(
					extIdentifier,
					getMediaViewerPosition,
				);
			});

			it('should not open Media Viewer on mount when getMediaViewerSelectedItem returns null', async () => {
				mockExpEnabled(experimentName);
				const getMediaViewerSelectedItem = jest.fn().mockReturnValue(null);
				const { mediaApi } = createMockedMediaApi();

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
							shouldOpenMediaViewer
							mediaViewerExtensions={{ getMediaViewerSelectedItem }}
							getMediaViewerPosition={getMediaViewerPosition}
						/>
					</MockedMediaClientProvider>,
				);

				await screen.findByTestId(imgTestId);
				await expect(screen.findByTestId(mediaViewerTestId)).rejects.toThrow();
				expect(getMediaViewerSelectedItem).toHaveBeenCalledWith(
					extIdentifier,
					getMediaViewerPosition,
				);
			});

			it('should not call getMediaViewerSelectedItem or open Media Viewer on mount when the experiment is off', async () => {
				mockExpDisabled(experimentName);
				const getMediaViewerSelectedItem = jest.fn().mockReturnValue(extIdentifier);
				const { mediaApi } = createMockedMediaApi();

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
							shouldOpenMediaViewer
							mediaViewerExtensions={{ getMediaViewerSelectedItem }}
						/>
					</MockedMediaClientProvider>,
				);

				await screen.findByTestId(imgTestId);
				await expect(screen.findByTestId(mediaViewerTestId)).rejects.toThrow();
				expect(getMediaViewerSelectedItem).not.toHaveBeenCalled();
			});
		});
	});

	it('should render correctly with an external image identifier', async () => {
		const { mediaApi } = createMockedMediaApi();
		const extIdentifier = {
			mediaItemType: 'external-image',
			dataURI: 'ext-uri',
			name: 'ext',
		} as const;

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={extIdentifier}
					isLazy={false}
				/>
			</MockedMediaClientProvider>,
		);

		// simulate that the file has been fully loaded by the browser
		const img = await screen.findByTestId(imgTestId);
		await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

		await simulateImageLoadDelay();
		fireEvent.load(img);

		// card should completely process the file
		await waitFor(async () =>
			expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
				'data-test-status',
				'complete',
			),
		);

		expect(screen.getByText(extIdentifier.name)).toBeInTheDocument();
		expect((img as HTMLImageElement).src).toContain(extIdentifier.dataURI);
	});

	describe('should trigger events from globalMediaEventEmitter', () => {
		it('when rendering an image not from the recents collection, it should emit a "media-viewed" event', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
			expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
				fileId: fileItem.id,
				isUserCollection: false,
				viewingLevel: 'minimal',
			});
		});

		it('when rendering an image from the recents collection, it should emit a "media-viewed" event', async () => {
			const [fileItem, identifier] =
				generateSampleFileItem.workingImgWithRemotePreviewInRecentsCollection();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
			expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
				fileId: fileItem.id,
				isUserCollection: true,
				viewingLevel: 'minimal',
			});
		});

		it('when rendering an external image, it should emit a "media-viewed" event', async () => {
			const { mediaApi } = createMockedMediaApi();
			const identifier = {
				mediaItemType: 'external-image',
				dataURI: 'ext-uri',
				name: 'ext',
			} as const;
			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
			expect(globalMediaEventEmitter.emit).toHaveBeenCalledWith('media-viewed', {
				fileId: identifier.dataURI,
				isUserCollection: false,
				viewingLevel: 'minimal',
			});
		});
	});

	it('should internationalise messages with the provided IntlProvider', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
		const { mediaApi } = createMockedMediaApi(fileItem);

		mediaApi.getImage = async () => {
			throw new Error('remote-preview-fetch');
		};

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<IntlProvider
					locale="en"
					messages={{
						'fabric.media.preview_unavailable': 'an internationalised message',
					}}
				>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
					/>
				</IntlProvider>
			</MockedMediaClientProvider>,
		);

		// card should completely process the error
		await waitFor(async () =>
			expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
				'data-test-status',
				'error',
			),
		);

		expect(screen.getByText('an internationalised message')).toBeInTheDocument();
	});

	it('should forward includeHashForDuplicateFiles to getItems when provided', async () => {
		const [fileItem, identifier] = generateSampleFileItem.failedVideo();
		const { mediaApi } = createMockedMediaApi(fileItem);

		const original = mediaApi.getItems;

		mediaApi.getItems = jest.fn(async (...args) => {
			return original(...args);
		});

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					disableOverlay
					useInlinePlayer
					appearance="auto"
					isLazy={false}
					includeHashForDuplicateFiles
				/>
			</MockedMediaClientProvider>,
		);

		await waitFor(() => {
			expect(mediaApi.getItems).toHaveBeenCalled();
		});

		expect(mediaApi.getItems).toHaveBeenCalledWith(
			[identifier.id],
			identifier.collectionName,
			{
				spanId: expect.anything(),
				traceId: expect.anything(),
			},
			true,
		);
	});

	describe('platform_media_cross_client_copy is on copy intent', () => {
		it('should call copy intent', async () => {
			passGate('platform_media_cross_client_copy');

			const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			const user = userEvent.setup();

			mediaApi.registerCopyIntents = jest.fn(async () => {});

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<div>from here</div>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						appearance="auto"
						isLazy={false}
					/>
					<div>to here</div>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
				'data-test-status',
				'complete',
			);

			await user.pointer({
				keys: '[MouseLeft][MouseLeft>]',
				target: screen.getByText('from here'),
				offset: 0,
			});

			await user.pointer({
				target: screen.getByText('to here'),
			});

			await user.copy();

			expect(mediaApi.registerCopyIntents).toHaveBeenCalledTimes(1);
			expect(mediaApi.registerCopyIntents).toHaveBeenCalledWith(
				[{ id: identifier.id, collection: identifier.collectionName }],
				{ spanId: expect.any(String), traceId: expect.any(String) },
				expect.any(Object),
			);
		});
	});

	describe('should manage analytics appropriately', () => {
		describe('should pass the Analytics Event fired', () => {
			it('from CardView to the provided onClick callback', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				const user = userEvent.setup();
				const onClick = jest.fn();
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							onClick={onClick}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				);

				const card = screen.getByTestId(cardTestId);
				await user.click(card);
				expect(onClick.mock.calls[0][1]).toBeDefined();
			});

			it('from InlinePlayerLazy to the provided onClick callback', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingVideo();
				const { mediaApi } = createMockedMediaApi(fileItem);

				const user = userEvent.setup();
				const onClick = jest.fn();
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							onClick={onClick}
							useInlinePlayer
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(() =>
					expect(screen.getByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				const card = screen.getByTestId(cardTestId);
				await user.click(card);
				expect(onClick.mock.calls[0][1]).toBeDefined();
			});
		});

		describe('should attach the correct file status flags when completing the UFO experience', () => {
			it('should capture and report a11y violations', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { uploadItem, MockedMediaClientProvider } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});
				uploadItem(fileItem, 0);
				const { container } = render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				await expect(container).toBeAccessible();
			});

			it('should attach an uploading file status flag with value as true', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { uploadItem, processItem, MockedMediaClientProvider } =
					createMockedMediaClientProvider({
						initialItems: fileItem,
					});

				uploadItem(fileItem, 0);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'uploading',
					),
				);

				uploadItem(fileItem, 1);
				processItem(fileItem, 1);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId, undefined);
				await waitFor(async () => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				expect(mockUfoTransition).toHaveBeenCalledTimes(1);
				expect(mockAddMetadata).toHaveBeenLastCalledWith(
					expect.objectContaining({
						fileStateFlags: { wasStatusUploading: true, wasStatusProcessing: true },
					}),
				);
			});

			it('should attach a processing file status flag with value as true', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { processItem, MockedMediaClientProvider } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				processItem(fileItem, 0);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				await waitFor(() => expect(() => screen.getByTestId('media-card-loading')).toThrow());

				// card should be attempting to loading the file state
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'processing',
					),
				);

				processItem(fileItem, 1);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId, undefined);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy(), { timeout: 5_000 });
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(
					async () =>
						expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
							'data-test-status',
							'complete',
						),
					{ timeout: 5_000 },
				);

				expect(mockUfoTransition).toHaveBeenCalledTimes(1);
				expect(mockAddMetadata).toHaveBeenLastCalledWith(
					expect.objectContaining({
						fileStateFlags: { wasStatusUploading: false, wasStatusProcessing: true },
					}),
				);
			});

			it('should attach uploading and processing file status flags with values as false', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);
				expect(mockUfoTransition).toHaveBeenCalledTimes(1);
				expect(mockAddMetadata).toHaveBeenLastCalledWith(
					expect.objectContaining({
						fileStateFlags: { wasStatusUploading: false, wasStatusProcessing: false },
					}),
				);
			});

			it('should attach uploading and processing file status flags with values as false for external image identifiers', async () => {
				const { mediaApi } = createMockedMediaApi();
				const extIdentifier = {
					mediaItemType: 'external-image',
					dataURI: 'ext-uri',
					name: 'ext',
				} as const;
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(async () => expect(img.getAttribute('src')).toBeTruthy());

				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);
				expect(mockUfoTransition).toHaveBeenCalledTimes(1);
				expect(mockAddMetadata).toHaveBeenLastCalledWith(
					expect.objectContaining({
						fileStateFlags: { wasStatusUploading: false, wasStatusProcessing: false },
					}),
				);
			});
		});

		describe('should complete the UFO experience correctly when experiencing errors', () => {
			it('when a serverRateLimited error occurs (RequestError: serverRateLimited)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createRateLimitedError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				await waitFor(() => {
					expect(mockUfoFailure).toHaveBeenCalledTimes(1);
				});

				expect(mockUfoFailure).toHaveBeenLastCalledWith({
					metadata: expect.objectContaining({
						fileAttributes: expect.objectContaining({
							fileId: fileItem.id,
						}),
						fileStateFlags: { wasStatusUploading: false, wasStatusProcessing: false },
						failReason: 'metadata-fetch',
					}),
				});
			});

			it('when a pollingMaxAttemptsExceeded error occurs (PollingError: pollingMaxAttemptsExceeded)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createPollingMaxAttemptsError(2);
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				await waitFor(() => {
					expect(mockUfoFailure).toHaveBeenCalledTimes(1);
				});

				expect(mockUfoFailure).toHaveBeenLastCalledWith({
					metadata: expect.objectContaining({
						fileAttributes: expect.objectContaining({
							fileId: fileItem.id,
						}),
						fileStateFlags: { wasStatusUploading: false, wasStatusProcessing: false },
						failReason: 'metadata-fetch',
					}),
				});
			});
		});

		describe('should not fire UFO events', () => {
			beforeEach(() => {
				(shouldPerformanceBeSampled as jest.Mock).mockReturnValue(false);
			});

			it('when the event should have been completed but has not been sampled', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());

				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);
				// UFO experience should not have been created or completed
				expect(mockUfoSuccess).not.toHaveBeenCalled();
				expect(mockUfoFailure).not.toHaveBeenCalled();
			});

			it('when the event should have been aborted but has not been sampled', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				const { unmount } = render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				unmount();
				// UFO experience should not have been aborted
				expect(mockUfoAbort).not.toHaveBeenCalled();
			});

			it('when an external image is loaded but the event has not been sampled', async () => {
				const { mediaApi } = createMockedMediaApi();
				const extIdentifier = {
					mediaItemType: 'external-image',
					dataURI: 'ext-uri',
					name: 'ext',
				} as const;
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(async () => expect(img.getAttribute('src')).toBeTruthy());

				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);
				// UFO experience should not have been created or completed
				expect(mockUfoSuccess).not.toHaveBeenCalled();
				expect(mockUfoFailure).not.toHaveBeenCalled();
			});

			it('when the component is unmounted (external image identifier) but event has not been sampled', async () => {
				const { mediaApi } = createMockedMediaApi();
				const extIdentifier = {
					mediaItemType: 'external-image',
					dataURI: 'ext-uri',
					name: 'ext',
				} as const;

				const { unmount } = render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				unmount();
				// UFO experience should not have been aborted
				expect(mockUfoAbort).not.toHaveBeenCalled();
			});
		});

		describe('should fire an operational event', () => {
			beforeEach(() => {
				// Feature flag defaults to false (disabled), so all events fire
				// Mock Math.random to always return a value < 0.1 (within sample rate)
				// This ensures success events always fire in tests, preventing flakiness
				jest.spyOn(Math, 'random').mockReturnValue(0.05);
			});

			it('when the card status changes (file identifier)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { MockedMediaClientProvider, processItem } = createMockedMediaClientProvider({
					initialItems: fileItem,
				});

				processItem(fileItem, 0);

				render(
					<MockedMediaClientProvider>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'processing',
					),
				);

				processItem(fileItem, 1);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId, undefined);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy(), { timeout: 5_000 });
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(
					async () =>
						expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
							'data-test-status',
							'complete',
						),
					{ timeout: 5_000 },
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'succeeded',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: fileItem.details.mimeType,
							fileAttributes: {
								fileMediatype: fileItem.details.mediaType,
								fileMimetype: fileItem.details.mimeType,
								fileId: fileItem.id,
								fileSize: fileItem.details.size,
								fileStatus: 'processed',
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'success',
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: expect.objectContaining({ traceId: expect.any(String) }),
							metadataTraceContext: { traceId: expect.any(String), spanId: expect.any(String) },
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});

			it('when the card status changes (external image identifier)', async () => {
				const { mediaApi } = createMockedMediaApi();
				const extIdentifier = {
					mediaItemType: 'external-image',
					dataURI: 'ext-uri',
					name: 'ext',
				} as const;
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'succeeded',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: undefined,
							fileAttributes: {
								fileMediatype: 'image',
								fileId: extIdentifier.mediaItemType,
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'success',
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: { traceId: expect.any(String) },
							metadataTraceContext: undefined,
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});

			it('when a serverRateLimited error occurs (RequestError: serverRateLimited)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createRateLimitedError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'failed',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: undefined,
							fileAttributes: {
								fileMediatype: undefined,
								fileMimetype: undefined,
								fileId: fileItem.id,
								fileSize: undefined,
								fileStatus: undefined,
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'fail',
							statusCode: 429,
							failReason: 'metadata-fetch',
							error: 'serverRateLimited',
							errorDetail: 'serverRateLimited',
							request: {
								traceContext: { traceId: expect.any(String), spanId: expect.any(String) },
								statusCode: 429,
								attempts: 5,
								clientExhaustedRetries: true,
								mediaEnv: 'test-media-env',
								mediaRegion: 'test-media-region',
							},
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: expect.objectContaining({ traceId: expect.any(String) }),
							metadataTraceContext: { traceId: expect.any(String), spanId: expect.any(String) },
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});

			it('when a pollingMaxAttemptsExceeded error occurs (PollingError: pollingMaxAttemptsExceeded)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createPollingMaxAttemptsError(2);
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'failed',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: undefined,
							fileAttributes: {
								fileMediatype: undefined,
								fileMimetype: undefined,
								fileId: fileItem.id,
								fileSize: undefined,
								fileStatus: undefined,
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'fail',
							failReason: 'metadata-fetch',
							error: 'pollingMaxAttemptsExceeded',
							errorDetail: 'pollingMaxAttemptsExceeded',
							request: { attempts: 2 },
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: expect.objectContaining({ traceId: expect.any(String) }),
							metadataTraceContext: undefined,
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});

			it('if status is failed-processing', async () => {
				const [fileItem, identifier] = generateSampleFileItem.failedPdf();
				const { mediaApi } = createMockedMediaApi(fileItem);

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'failed-processing',
					),
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'failed',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: fileItem.details.mimeType,
							fileAttributes: {
								fileMediatype: fileItem.details.mediaType,
								fileMimetype: fileItem.details.mimeType,
								fileId: fileItem.id,
								fileSize: fileItem.details.size,
								fileStatus: 'failed-processing',
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'fail',
							failReason: 'failed-processing',
							processingFailReason: 'not-available',
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: expect.objectContaining({ traceId: expect.any(String) }),
							metadataTraceContext: { traceId: expect.any(String), spanId: expect.any(String) },
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});

			it('when a serverUnauthorized error occurs on the /image endpoint', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getImage = () => {
					throw createServerUnauthorizedError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'failed',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: fileItem.details.mimeType,
							fileAttributes: {
								fileMediatype: fileItem.details.mediaType,
								fileMimetype: fileItem.details.mimeType,
								fileId: fileItem.id,
								fileSize: fileItem.details.size,
								fileStatus: 'processed',
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'fail',
							statusCode: 403,
							failReason: 'remote-preview-fetch',
							error: 'serverUnauthorized',
							errorDetail: 'inner error message',
							request: {
								attempts: 5,
								clientExhaustedRetries: true,
								mediaRegion: 'test-media-region',
								mediaEnv: 'test-media-env',
								statusCode: 403,
								traceContext: { traceId: expect.any(String), spanId: expect.any(String) },
							},
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: expect.objectContaining({ traceId: expect.any(String) }),
							metadataTraceContext: { traceId: expect.any(String), spanId: expect.any(String) },
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});

			it('when a serverUnauthorized error occurs on the /items endpoint', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				mediaApi.getItems = () => {
					throw createServerUnauthorizedError();
				};

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'failed',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: undefined,
							fileAttributes: {
								fileMediatype: undefined,
								fileMimetype: undefined,
								fileId: fileItem.id,
								fileSize: undefined,
								fileStatus: undefined,
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'fail',
							statusCode: 403,
							failReason: 'metadata-fetch',
							error: 'serverUnauthorized',
							errorDetail: 'inner error message',
							request: {
								attempts: 5,
								clientExhaustedRetries: true,
								mediaEnv: 'test-media-env',
								mediaRegion: 'test-media-region',
								statusCode: 403,
								traceContext: { traceId: expect.any(String), spanId: expect.any(String) },
							},
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: expect.objectContaining({ traceId: expect.any(String) }),
							metadataTraceContext: { traceId: expect.any(String), spanId: expect.any(String) },
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});

			it('when no items are returned from the /items endpoint', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(); // Intentionally skipping fileItem

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// card should completely process the error
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'error',
					),
				);

				await waitFor(() => {
					expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
						eventType: 'operational',
						action: 'failed',
						actionSubject: 'mediaCardRender',
						attributes: {
							fileMimetype: undefined,
							fileAttributes: {
								fileMediatype: undefined,
								fileMimetype: undefined,
								fileId: fileItem.id,
								fileSize: undefined,
								fileStatus: undefined,
							},
							performanceAttributes: {
								overall: {
									durationSinceCommenced: 0,
									durationSincePageStart: PERFORMANCE_NOW,
								},
							},
							status: 'fail',
							failReason: 'metadata-fetch',
							error: 'emptyItems',
							errorDetail: 'emptyItems',
							request: {
								id: fileItem.id,
								collectionName: 'MediaServicesSample',
								occurrenceKey: undefined,
								traceContext: { traceId: expect.any(String), spanId: expect.any(String) },
							},
							ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
							traceContext: expect.objectContaining({ traceId: expect.any(String) }),
							metadataTraceContext: { traceId: expect.any(String), spanId: expect.any(String) },
						},
					});
				});

				expect(event.fire).toHaveBeenCalledTimes(1);
				expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);
			});
		});

		it('should fire a non-critical error event if an error occurs when refetching a preview with bigger dimensions', async () => {
			const [fileItem, identifier] = generateSampleFileItem.workingImgWithRemotePreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			mediaApi.getImage = async () => {
				throw new Error('mediaApi.getImage: remote-preview-fetch');
			};

			const expectedPreview = {
				dataURI: 'global-scope-datauri',
				source: 'ssr-data',
				dimensions: { width: 100, height: 100 },
			};

			const { id, collectionName } = identifier;
			setGlobalSSRData(`${id}-${collectionName}-crop`, expectedPreview);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						dimensions={{ width: 500, height: 500 }}
						ssr="client"
					/>
				</MockedMediaClientProvider>,
			);

			// wait for ViewportDetector to be mounted before turning the card visible
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'loading',
				),
			);
			makeVisible();

			await waitFor(() => expect(event.fire).toHaveBeenCalledTimes(1));

			expect(mockCreateAnalyticsEvent).toHaveBeenNthCalledWith(1, {
				eventType: 'operational',
				action: 'nonCriticalFail',
				actionSubject: 'mediaCardRender',
				attributes: {
					fileAttributes: {
						fileMediatype: fileItem.details.mediaType,
						fileMimetype: fileItem.details.mimeType,
						fileId: fileItem.id,
						fileSize: fileItem.details.size,
						fileStatus: 'processed',
					},
					status: 'fail',
					failReason: 'remote-preview-fetch',
					error: 'nativeError',
					errorDetail: 'mediaApi.getImage: remote-preview-fetch',
					request: undefined,
					ssrReliability: { server: { status: 'unknown' }, client: { status: 'unknown' } },
					traceContext: expect.objectContaining({ traceId: expect.any(String) }),
					metadataTraceContext: { traceId: expect.any(String), spanId: expect.any(String) },
					cardStatus: 'loading-preview',
				},
			});

			expect(event.fire).toHaveBeenCalledWith(ANALYTICS_MEDIA_CHANNEL);

			const img: HTMLImageElement = await screen.findByTestId(imgTestId);
			expect(img).toBeInTheDocument();
			expect(img.src).toContain('global-scope-datauri');
		});

		describe('should abort the experience', () => {
			it('when the component is unmounted (file identifier)', async () => {
				const [fileItem, identifier] = generateSampleFileItem.workingPdfWithRemotePreview();
				const { mediaApi } = createMockedMediaApi(fileItem);

				const { unmount } = render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				unmount();
				expect(mockUfoAbort).toHaveBeenCalledTimes(1);
				expect(mockUfoAbort).toHaveBeenCalledWith({
					metadata: expect.objectContaining({
						fileAttributes: expect.objectContaining({
							fileId: fileItem.id,
						}),
						fileStateFlags: {
							wasStatusProcessing: false,
							wasStatusUploading: false,
						},
					}),
				});
			});

			it('when the component is unmounted (external image identifier)', async () => {
				const { mediaApi } = createMockedMediaApi();
				const extIdentifier = {
					mediaItemType: 'external-image',
					dataURI: 'ext-uri',
					name: 'ext',
				} as const;

				const { unmount } = render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={extIdentifier}
							isLazy={false}
						/>
					</MockedMediaClientProvider>,
				);

				// simulate that the file has been fully loaded by the browser
				const img = await screen.findByTestId(imgTestId);
				await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
				await simulateImageLoadDelay();
				fireEvent.load(img);

				// card should completely process the file
				await waitFor(async () =>
					expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
						'data-test-status',
						'complete',
					),
				);

				unmount();
				expect(mockUfoAbort).toHaveBeenCalledTimes(1);
				expect(mockUfoAbort).toHaveBeenCalledWith({
					metadata: expect.objectContaining({
						fileAttributes: expect.objectContaining({
							fileId: extIdentifier.mediaItemType,
						}),
						fileStateFlags: {
							wasStatusProcessing: false,
							wasStatusUploading: false,
						},
					}),
				});
			});
		});
	});

	describe.each([true, false])('SVG (disableOverlay: %p )', (disableOverlay) => {
		beforeEach(() => {
			// Feature flag defaults to false (disabled), so all events fire
			// Mock Math.random to always return a value < 0.1 (within sample rate)
			// This ensures success events always fire in tests, preventing flakiness
			jest.spyOn(Math, 'random').mockReturnValue(0.05);
		});

		it('should render SVG natively', async () => {
			const [fileItem, identifier] = generateSampleFileItem.svg();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						disableOverlay={disableOverlay}
					/>
				</MockedMediaClientProvider>,
			);

			const elem = await screen.findAllByTestId('media-card-svg');
			expect(elem[0]).toBeDefined();
			const imgElement = elem[0];
			// @ts-expect-error - TS18048 - 'imgElement' is possibly 'undefined'.
			expect(imgElement.nodeName.toLowerCase()).toBe('img');

			// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
			fireEvent.load(imgElement);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
				fileStatus: 'processed',
			};

			expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
				action: 'succeeded',
				actionSubject: 'mediaCardRender',
				attributes: {
					fileAttributes,
					fileMimetype: 'image/svg+xml',
					performanceAttributes: {
						overall: { durationSinceCommenced: 0, durationSincePageStart: 1000 },
					},
					ssrReliability: { client: { status: 'unknown' }, server: { status: 'unknown' } },
					status: 'success',
					metadataTraceContext: {
						spanId: expect.any(String),
						traceId: expect.any(String),
					},
					traceContext: expect.objectContaining({ traceId: expect.any(String) }),
				},
				eventType: 'operational',
			});
		});

		it('should not render error screen when the preview fails to load', async () => {
			const [fileItem, identifier] = generateSampleFileItem.svg();
			const { mediaApi } = createMockedMediaApi(fileItem);

			// The preview fails but the binary is OK. Card should not fail
			mediaApi.getImage = () => {
				throw createServerUnauthorizedError();
			};

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						disableOverlay={disableOverlay}
					/>
				</MockedMediaClientProvider>,
			);

			const elem = await screen.findAllByTestId('media-card-svg');
			expect(elem[0]).toBeDefined();
			const imgElement = elem[0];
			// @ts-expect-error - TS18048 - 'imgElement' is possibly 'undefined'.
			expect(imgElement.nodeName.toLowerCase()).toBe('img');

			// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
			fireEvent.load(imgElement);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
				fileStatus: 'processed',
			};

			expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
				action: 'succeeded',
				actionSubject: 'mediaCardRender',
				attributes: {
					fileAttributes,
					fileMimetype: 'image/svg+xml',
					performanceAttributes: {
						overall: { durationSinceCommenced: 0, durationSincePageStart: 1000 },
					},
					ssrReliability: { client: { status: 'unknown' }, server: { status: 'unknown' } },
					status: 'success',
					metadataTraceContext: {
						spanId: expect.any(String),
						traceId: expect.any(String),
					},
					traceContext: expect.objectContaining({ traceId: expect.any(String) }),
				},
				eventType: 'operational',
			});
		});

		it('should not render error screen when the file failed processing', async () => {
			const [fileItem, identifier] = generateSampleFileItem.svgFailedProcessing();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						disableOverlay={disableOverlay}
					/>
				</MockedMediaClientProvider>,
			);

			const elem = await screen.findAllByTestId('media-card-svg');
			expect(elem[0]).toBeDefined();
			const imgElement = elem[0];
			// @ts-expect-error - TS18048 - 'imgElement' is possibly 'undefined'.
			expect(imgElement.nodeName.toLowerCase()).toBe('img');

			// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
			fireEvent.load(imgElement);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
				fileStatus: 'failed-processing',
			};

			expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
				action: 'succeeded',
				actionSubject: 'mediaCardRender',
				attributes: {
					fileAttributes,
					fileMimetype: 'image/svg+xml',
					performanceAttributes: {
						overall: { durationSinceCommenced: 0, durationSincePageStart: 1000 },
					},
					ssrReliability: { client: { status: 'unknown' }, server: { status: 'unknown' } },
					status: 'success',
					metadataTraceContext: {
						spanId: expect.any(String),
						traceId: expect.any(String),
					},
					traceContext: expect.objectContaining({ traceId: expect.any(String) }),
				},
				eventType: 'operational',
			});
		});

		it('should not render error screen when the file has no preview', async () => {
			// The file item is "processed without preview"
			const [fileItem, identifier] = generateSampleFileItem.svgWithoutPreview();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						disableOverlay={disableOverlay}
					/>
				</MockedMediaClientProvider>,
			);

			const elem = await screen.findAllByTestId('media-card-svg');
			expect(elem[0]).toBeDefined();
			const imgElement = elem[0];
			// @ts-expect-error - TS18048 - 'imgElement' is possibly 'undefined'.
			expect(imgElement.nodeName.toLowerCase()).toBe('img');

			// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
			fireEvent.load(imgElement);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
				fileStatus: 'processed',
			};

			expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
				action: 'succeeded',
				actionSubject: 'mediaCardRender',
				attributes: {
					fileAttributes,
					fileMimetype: 'image/svg+xml',
					performanceAttributes: {
						overall: { durationSinceCommenced: 0, durationSincePageStart: 1000 },
					},
					ssrReliability: { client: { status: 'unknown' }, server: { status: 'unknown' } },
					status: 'success',
					metadataTraceContext: {
						spanId: expect.any(String),
						traceId: expect.any(String),
					},
					traceContext: expect.objectContaining({ traceId: expect.any(String) }),
				},
				eventType: 'operational',
			});
		});

		it('should render error screen when SVG binary fails to load', async () => {
			const [fileItem, identifier] = generateSampleFileItem.svg();
			const { mediaApi } = createMockedMediaApi(fileItem);

			// simulate error
			jest.spyOn(mediaApi, 'getFileBinary').mockRejectedValue(createServerUnauthorizedError());

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						disableOverlay={disableOverlay}
					/>
				</MockedMediaClientProvider>,
			);

			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'error',
				),
			);

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
				fileStatus: 'processed',
			};

			await waitFor(() => {
				expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
					action: 'failed',
					actionSubject: 'mediaCardRender',
					attributes: {
						error: 'serverUnauthorized',
						errorDetail: 'inner error message',
						failReason: 'svg-binary-fetch',
						fileAttributes,
						fileMimetype: 'image/svg+xml',
						performanceAttributes: {
							overall: { durationSinceCommenced: 0, durationSincePageStart: 1000 },
						},
						request: {
							attempts: 5,
							clientExhaustedRetries: true,
							mediaEnv: 'test-media-env',
							mediaRegion: 'test-media-region',
							statusCode: 403,
							traceContext: {
								spanId: expect.any(String),
								traceId: expect.any(String),
							},
						},
						ssrReliability: { client: { status: 'unknown' }, server: { status: 'unknown' } },
						status: 'fail',
						statusCode: 403,
						metadataTraceContext: {
							spanId: expect.any(String),
							traceId: expect.any(String),
						},
						traceContext: expect.objectContaining({ traceId: expect.any(String) }),
					},
					eventType: 'operational',
				});
			});
		});

		it('should render error screen when SVG binary fails to convert to DataURI', async () => {
			const [fileItem, identifier] = generateSampleFileItem.svg();
			const { mediaApi } = createMockedMediaApi(fileItem);

			// Simulate error on SVG Blob to DataURI conversion
			const conversionError = new Error('failed to convert Blob');
			failDataURIConversionOnce(conversionError);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						disableOverlay={disableOverlay}
					/>
				</MockedMediaClientProvider>,
			);

			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'error',
				),
			);

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
				fileStatus: 'processed',
			};

			await waitFor(() => {
				expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
					action: 'failed',
					actionSubject: 'mediaCardRender',
					attributes: {
						error: 'nativeError',
						errorDetail: conversionError.message,
						failReason: 'svg-blob-to-datauri',
						fileAttributes,
						fileMimetype: 'image/svg+xml',
						performanceAttributes: {
							overall: { durationSinceCommenced: 0, durationSincePageStart: 1000 },
						},
						ssrReliability: { client: { status: 'unknown' }, server: { status: 'unknown' } },
						status: 'fail',
						metadataTraceContext: {
							spanId: expect.any(String),
							traceId: expect.any(String),
						},
						traceContext: expect.objectContaining({ traceId: expect.any(String) }),
					},
					eventType: 'operational',
				});
			});
		});

		it('should render error screen when image tag fails to render the file', async () => {
			const [fileItem, identifier] = generateSampleFileItem.svg();
			const { mediaApi } = createMockedMediaApi(fileItem);

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						disableOverlay={disableOverlay}
					/>
				</MockedMediaClientProvider>,
			);

			const elem = await screen.findAllByTestId('media-card-svg');
			expect(elem[0]).toBeDefined();
			const imgElement = elem[0];
			// @ts-expect-error - TS18048 - 'imgElement' is possibly 'undefined'.
			expect(imgElement.nodeName.toLowerCase()).toBe('img');
			// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
			fireEvent.error(imgElement);

			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'error',
				),
			);

			const fileAttributes = {
				fileId: identifier.id,
				fileMediatype: fileItem.details.mediaType,
				fileMimetype: fileItem.details.mimeType,
				fileSize: fileItem.details.size,
				fileStatus: 'processed',
			};

			await waitFor(() => {
				expect(mockCreateAnalyticsEvent).toHaveBeenCalledWith({
					action: 'failed',
					actionSubject: 'mediaCardRender',
					attributes: {
						error: 'nativeError',
						errorDetail: 'svg-img-error',
						failReason: 'svg-img-error',
						fileAttributes,
						fileMimetype: 'image/svg+xml',
						performanceAttributes: {
							overall: { durationSinceCommenced: 0, durationSincePageStart: 1000 },
						},
						ssrReliability: { client: { status: 'unknown' }, server: { status: 'unknown' } },
						status: 'fail',
						metadataTraceContext: {
							spanId: expect.any(String),
							traceId: expect.any(String),
						},
						traceContext: expect.objectContaining({
							traceId: expect.any(String),
						}),
					},
					eventType: 'operational',
				});
			});
		});

		describe('should render SVG with correct resizing styles', () => {
			async function renderSvgCard(imgElement: HTMLImageElement, resizeMode: string) {
				const [fileItem, identifier] = generateSampleFileItem.svg();
				const { mediaApi } = createMockedMediaApi(fileItem);
				const parentElement = {
					getBoundingClientRect: () => ({ width: 1200, height: 800 }),
				} as unknown as HTMLElement; // 1.5:1 aspect ratio

				calculateSvgDimensionsMock.mockImplementationOnce(() => {
					return svgHelpersModule.calculateSvgDimensions(
						imgElement,
						parentElement,
						resizeMode as ImageResizeMode,
					);
				});

				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							disableOverlay={disableOverlay}
						/>
					</MockedMediaClientProvider>,
				);

				const elem = await screen.findAllByTestId('media-card-svg');
				return elem[0];
			}

			describe('Image is same aspect ratio or more landscape than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 1600,
					width: 1600,
					naturalHeight: 800,
					height: 800,
				} as HTMLImageElement; // 2:1 aspect ratio

				it.each([
					['fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['full-fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['crop', { height: '800px', maxHeight: '100%' }],
					['stretchy-fit', { width: '100%', maxHeight: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					const imgElem = await renderSvgCard(imgElement, resizeMode);
					// @ts-expect-error - TS18048 - 'imgElem' is possibly 'undefined'.
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
					fireEvent.load(imgElem);
					expect(imgElem).toHaveStyle(expectedStyle);
				});
			});

			describe('Image is more portrait than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 800,
					width: 800,
					naturalHeight: 1600,
					height: 1600,
				} as HTMLImageElement; // 1:2 aspect ratio

				it.each([
					['fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['full-fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['crop', { width: '800px', maxWidth: '100%' }],
					['stretchy-fit', { height: '100%', maxWidth: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					const imgElem = await renderSvgCard(imgElement, resizeMode);
					// @ts-expect-error - TS18048 - 'imgElem' is possibly 'undefined'.
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
					fireEvent.load(imgElem);
					expect(imgElem).toHaveStyle(expectedStyle);
				});
			});

			describe('Image natural dimensions are 0 and is more landscape than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 0,
					width: 1600,
					naturalHeight: 0,
					height: 800,
				} as HTMLImageElement; // 2:1 aspect ratio

				it.each([
					['fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['full-fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['crop', { height: '800px', maxHeight: '100%' }],
					['stretchy-fit', { width: '100%', maxHeight: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					const imgElem = await renderSvgCard(imgElement, resizeMode);
					// @ts-expect-error - TS18048 - 'imgElem' is possibly 'undefined'.
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
					fireEvent.load(imgElem);
					expect(imgElem).toHaveStyle(expectedStyle);
				});
			});

			describe('Image natural dimensions are 0 and is more portrait than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 0,
					width: 800,
					naturalHeight: 0,
					height: 1600,
				} as HTMLImageElement; // 1:2 aspect ratio

				it.each([
					['fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['full-fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['crop', { width: '800px', maxWidth: '100%' }],
					['stretchy-fit', { height: '100%', maxWidth: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					const imgElem = await renderSvgCard(imgElement, resizeMode);
					// @ts-expect-error - TS18048 - 'imgElem' is possibly 'undefined'.
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
					fireEvent.load(imgElem);
					expect(imgElem).toHaveStyle(expectedStyle);
				});
			});
		});
	});

	describe.each([
		['Preview', generateSampleFileItem.workingImgWithRemotePreview()],
		['SVG', generateSampleFileItem.svg()],
	])('should render with correct resizing styles for %s', (title, [fileItem, identifier]) => {
		// Remove "should render SVG with correct resizing styles" once this flag is removed
		describe('platform_media_card_image_render is on' + ' ' + `for ${title}`, () => {
			beforeEach(() => {
				passGate('platform_media_card_image_render');
			});

			afterEach(() => {
				calculateDimensionsMock.mockClear();
			});

			const selector = `[data-fileid='${identifier.id}']`;
			const parentElement = {
				getBoundingClientRect: () => ({ width: 1200, height: 800 }),
			} as unknown as HTMLElement; // 1.5:1 aspect ratio

			async function renderCard(resizeMode: string) {
				const { mediaApi } = createMockedMediaApi(fileItem);
				render(
					<MockedMediaClientProvider mockedMediaApi={mediaApi}>
						<CardLoader
							mediaClientConfig={dummyMediaClientConfig}
							identifier={identifier}
							isLazy={false}
							resizeMode={resizeMode as ImageResizeMode}
						/>
					</MockedMediaClientProvider>,
				);
			}
			function mockCalculateDimensions(imgElement: HTMLImageElement) {
				// Keep the original function implementation and resizeMode parameter. Override the other parameters
				calculateDimensionsMock.mockImplementation((_imgElement, _parentElement, resizeMode) =>
					calculateDimensionsOriginal(imgElement, parentElement, resizeMode),
				);
			}

			describe('Image is same aspect ratio or more landscape than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 1600,
					width: 1600,
					naturalHeight: 800,
					height: 800,
				} as HTMLImageElement; // 2:1 aspect ratio

				beforeEach(() => {
					mockCalculateDimensions(imgElement);
				});

				it.each([
					['fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['full-fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['crop', { height: '800px', maxHeight: '100%' }],
					['stretchy-fit', { width: '100%', maxHeight: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					await renderCard(resizeMode);
					await waitFor(() => expect(document.querySelector(selector)).toBeInTheDocument());
					const imgElem = document.querySelector(selector);
					if (!imgElem) {
						throw new Error('Image element not found');
					}
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					fireEvent.load(imgElem);
					await waitFor(() => expect(imgElem).toHaveStyle(expectedStyle));
				});
			});

			describe('Image is more portrait than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 800,
					width: 800,
					naturalHeight: 1600,
					height: 1600,
				} as HTMLImageElement; // 1:2 aspect ratio

				beforeEach(() => {
					mockCalculateDimensions(imgElement);
				});

				it.each([
					['fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['full-fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['crop', { width: '800px', maxWidth: '100%' }],
					['stretchy-fit', { height: '100%', maxWidth: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					await renderCard(resizeMode);
					await waitFor(() => expect(document.querySelector(selector)).toBeInTheDocument());
					const imgElem = document.querySelector(selector);
					if (!imgElem) {
						throw new Error('Image element not found');
					}
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					fireEvent.load(imgElem);
					expect(imgElem).toHaveStyle(expectedStyle);
				});
			});

			describe('Image natural dimensions are 0 and is more landscape than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 0,
					width: 1600,
					naturalHeight: 0,
					height: 800,
				} as HTMLImageElement; // 2:1 aspect ratio

				beforeEach(() => {
					mockCalculateDimensions(imgElement);
				});

				it.each([
					['fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['full-fit', { maxWidth: 'min(100%, 1600px)', maxHeight: 'min(100%, 800px)' }],
					['crop', { height: '800px', maxHeight: '100%' }],
					['stretchy-fit', { width: '100%', maxHeight: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					await renderCard(resizeMode);
					await waitFor(() => expect(document.querySelector(selector)).toBeInTheDocument());
					const imgElem = document.querySelector(selector);
					if (!imgElem) {
						throw new Error('Image element not found');
					}
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					fireEvent.load(imgElem);
					expect(imgElem).toHaveStyle(expectedStyle);
				});
			});

			describe('Image natural dimensions are 0 and is more portrait than parent wrapper', () => {
				const imgElement = {
					naturalWidth: 0,
					width: 800,
					naturalHeight: 0,
					height: 1600,
				} as HTMLImageElement; // 1:2 aspect ratio

				beforeEach(() => {
					mockCalculateDimensions(imgElement);
				});

				it.each([
					['fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['full-fit', { maxWidth: 'min(100%, 800px)', maxHeight: 'min(100%, 1600px)' }],
					['crop', { width: '800px', maxWidth: '100%' }],
					['stretchy-fit', { height: '100%', maxWidth: '100%' }],
				])('returns correct style for %s mode', async (resizeMode, expectedStyle) => {
					await renderCard(resizeMode);
					await waitFor(() => expect(document.querySelector(selector)).toBeInTheDocument());
					const imgElem = document.querySelector(selector);
					if (!imgElem) {
						throw new Error('Image element not found');
					}
					expect(imgElem.nodeName.toLowerCase()).toBe('img');
					fireEvent.load(imgElem);
					expect(imgElem).toHaveStyle(expectedStyle);
				});
			});
		});
	});

	it('UFO trace context should be used', async () => {
		const [fileItem, identifier] = generateSampleFileItem.failedPdf();
		const { mediaApi } = createMockedMediaApi(fileItem);
		const binaryUrl = 'binary-url';
		jest.spyOn(mediaApi, 'getFileBinaryURL').mockResolvedValue(binaryUrl);
		const testUrl = jest.spyOn(mediaApi, 'testUrl');

		const user = userEvent.setup();
		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<CardLoader
					mediaClientConfig={dummyMediaClientConfig}
					identifier={identifier}
					isLazy={false}
				/>
			</MockedMediaClientProvider>,
		);

		const btn = await screen.findByRole('button', { name: `${fileItem.details.name} — Download` });
		await user.click(btn);

		// expect(getFileBinaryURL).toHaveBeenCalledWith(fileItem.id, fileItem.collection, undefined, fileItem.details.name);
		expect(testUrl).toHaveBeenCalledWith(binaryUrl, {
			traceContext: { traceId: 'traceid', spanId: 'spanid' },
		});
	});

	describe('resuming video on token expiry', () => {
		// Media Client Mock
		beforeEach(() => {
			HTMLMediaElement.prototype.play = function () {
				fireEvent.play(this);
				return Promise.resolve();
			};
			HTMLMediaElement.prototype.pause = function () {
				fireEvent.pause(this);
				return Promise.resolve();
			};
		});

		afterEach(() => {
			HTMLMediaElement.prototype.play = HTMLMediaElement_play;
			HTMLMediaElement.prototype.pause = HTMLMediaElement_pause;
		});

		it('should use the latest cached token when resuming playback', async () => {
			let token = 'apple';
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const user = userEvent.setup();

			const getArtifactURLMock = jest.fn(
				async () => `/file/${fileItem.id}/artifact/video_1280.mp4/binary?token=${token}`,
			);
			mediaApi.getArtifactURL = getArtifactURLMock;

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						testId="media-token-test"
						shouldOpenMediaViewer
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const playBtn = screen.getByLabelText('play');
			await act(async () => user.click(playBtn));
			await waitFor(() => expect(document.querySelector('video')).toBeInTheDocument());
			const videoElement = document.querySelector('video')! as HTMLVideoElement;
			const togglePlaybackBtn = screen.getByTestId('custom-media-player-play-toggle-button');
			token = 'banana';
			await act(async () => user.click(togglePlaybackBtn));
			await waitFor(() => {
				expect(new URL(videoElement.src).searchParams.get('token')).toEqual('banana');
			});
		});

		it('should use the latest cached token when seeking', async () => {
			let token = 'apple';
			const [fileItem, identifier] = generateSampleFileItem.workingVideo();
			const { mediaApi } = createMockedMediaApi(fileItem);
			const user = userEvent.setup();

			const getArtifactURLMock = jest.fn(
				async () => `/file/${fileItem.id}/artifact/video_1280.mp4/binary?token=${token}`,
			);
			mediaApi.getArtifactURL = getArtifactURLMock;

			render(
				<MockedMediaClientProvider mockedMediaApi={mediaApi}>
					<CardLoader
						mediaClientConfig={dummyMediaClientConfig}
						identifier={identifier}
						isLazy={false}
						testId="media-token-test"
						shouldOpenMediaViewer
					/>
				</MockedMediaClientProvider>,
			);

			// simulate that the file has been fully loaded by the browser
			const img = await screen.findByTestId(imgTestId, undefined);
			await waitFor(() => expect(img.getAttribute('src')).toBeTruthy());
			await simulateImageLoadDelay();
			fireEvent.load(img);

			// card should completely process the file
			await waitFor(async () =>
				expect(await screen.findByTestId('media-file-card-view')).toHaveAttribute(
					'data-test-status',
					'complete',
				),
			);

			const playBtn = screen.getByLabelText('play');
			await user.click(playBtn);
			await waitFor(() => expect(document.querySelector('video')).toBeInTheDocument());
			const videoElement = document.querySelector('video')! as HTMLVideoElement;
			const videoWrapperEl = screen.getByTestId('custom-media-player');
			// @ts-ignore
			document.fullscreenElement = videoWrapperEl;
			fireEvent(videoWrapperEl, new Event('fullscreenchange'));
			token = 'banana';
			expect(new URL(videoElement.src).searchParams.get('token')).toEqual('apple');
			await user.type(videoElement, '{shift}{arrowRight}');
			await waitFor(() => {
				expect(new URL(videoElement.src).searchParams.get('token')).toEqual('banana');
			});
		});
	});
});
