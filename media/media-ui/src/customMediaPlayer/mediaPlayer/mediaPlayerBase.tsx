/* eslint-disable @atlaskit/design-system/ensure-design-token-usage */
// Keep media player components used in media-viewer to use static colors from the new color palette to
// support the hybrid theming in media viewer https://product-fabric.atlassian.net/browse/DSP-6067

import React from 'react';
import { Component } from 'react';

import { injectIntl, type WithIntlProps } from 'react-intl';
import type { WrappedComponentProps } from 'react-intl';

import type { WithAnalyticsEventsProps } from '@atlaskit/analytics-next/withAnalyticsEvents';
import { cssMap, cx } from '@atlaskit/css';
import DownloadIcon from '@atlaskit/icon/core/download';
import FullScreenIconOn from '@atlaskit/icon/core/fullscreen-enter';
import FullScreenIconOff from '@atlaskit/icon/core/shrink-diagonal';
import PauseIcon from '@atlaskit/icon/core/video-pause';
import PlayIcon from '@atlaskit/icon/core/video-play';
import VideoSkipBackwardTenIcon from '@atlaskit/icon/core/video-skip-backward-ten';
import VideoSkipForwardTenIcon from '@atlaskit/icon/core/video-skip-forward-ten';
import SoundIcon from '@atlaskit/icon/core/volume-high';
import type { MediaTraceContext } from '@atlaskit/media-common/analytics/types';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Flex } from '@atlaskit/primitives/compiled/flex';
import Spinner from '@atlaskit/spinner/spinner';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';
import { WidthObserver } from '@atlaskit/width-detector/width-observer';

import { formatDuration } from '../../formatDuration';
import MediaButton from '../../MediaButton';
import { messages } from '../../messages';
import { Shortcut, keyCodes } from '../../shortcut';
import { createCaptionDeleteFailedEventPayload } from '../analytics/events/operational/createCaptionDeleteFailedEventPayload';
import { createCaptionDeleteSucceededEventPayload } from '../analytics/events/operational/createCaptionDeleteSucceededEventPayload';
import { createCaptionDisplayFailedEventPayload } from '../analytics/events/operational/createCaptionDisplayFailedEventPayload';
import { createCaptionDisplaySucceededEventPayload } from '../analytics/events/operational/createCaptionDisplaySucceededEventPayload';
import { createCaptionUploadFailedEventPayload } from '../analytics/events/operational/createCaptionUploadFailedEventPayload';
import { createCaptionUploadSucceededEventPayload } from '../analytics/events/operational/createCaptionUploadSucceededEventPayload';
import { createCustomMediaPlayerScreenEvent } from '../analytics/events/screen/customMediaPlayer';
import { createFirstPlayedTrackEvent } from '../analytics/events/track/playCount';
import { createPlayedTrackEvent } from '../analytics/events/track/played';
import { createMediaButtonClickedEvent } from '../analytics/events/ui/mediaButtonClicked';
import { createPlaybackSpeedChangedEvent } from '../analytics/events/ui/playbackSpeedChanged';
import { createPlayPauseBlanketClickedEvent } from '../analytics/events/ui/playPauseBlanketClicked';
import { createMediaShortcutPressedEvent } from '../analytics/events/ui/shortcutPressed';
import { createTimeRangeNavigatedEvent } from '../analytics/events/ui/timeRangeNavigated';
import type {
	CustomMediaPlayerUIEvent,
	CustomMediaPlayerAnalyticsEventPayload,
} from '../analytics/utils/analytics';
import { fireAnalyticsEvent } from '../analytics/utils/fireAnalyticsEvent';
import type { PlaybackState } from '../analytics/utils/playbackAttributes';
import { CurrentTime } from '../CurrentTime-2';
import { ExternalControlsLayout } from '../ExternalControlsLayout';
import { getFullscreenElement } from '../getFullscreenElement';
import { InsetFullscreenControlsLayout } from '../InsetFullscreenControlsLayout';
import { InsetFullscreenContext } from '../insetViewerContext/insetFullscreenContext';
import { withInsetViewer, type WithInsetViewerProps } from '../insetViewerContext/withInsetViewer';
import { LeftControls } from '../LeftControls-2';
import { MutedIndicator } from '../MutedIndicator-2';
import PlaybackSpeedControls from '../playbackSpeedControls';
import { PlayPauseBlanket } from '../playPauseBlanket';
import {
	type VideoState,
	type VideoActions,
	Video as MediaPlayer,
} from '../react-video-renderer/video';
import { RightControls } from '../RightControls-2';
import simultaneousPlayManager from '../simultaneousPlayManager';
import { ControlsWrapper } from '../styled-compiled';
import { TimeRange } from '../timeRange';
import { TimeSaver } from '../timeSaver';
import { toggleFullscreen } from '../toggleFullscreen';
import VolumeRange from '../volumeRange';
import { VolumeTimeRangeWrapper } from '../VolumeTimeRangeWrapper-2';
import { VolumeToggleWrapper } from '../VolumeToggleWrapper-2';
import { VolumeWrapper } from '../VolumeWrapper-2';
import CaptionsUploaderBrowser from './captions/artifactUploader/captionsUploaderBrowser';
import CaptionDeleteConfirmationModal from './captions/captionDeleteConfirmationModal';
import { CaptionsAdminControls } from './captionsAdminControls';
import { CaptionsSelectControls } from './captionsSelectControls';
import { type MediaPlayerBaseProps } from './types';

export interface CustomMediaPlayerState {
	playerWidth: number;
	isArtifactUploaderOpen: boolean;
	artifactToDelete?: string;
	isFullScreenEnabled: boolean;
	playbackSpeed: number;
}

export type Action = () => void;

const MINIMUM_DURATION_BEFORE_SAVING_TIME = 60;
const VIEWED_TRACKING_SECS = 2;

export const breakpoints = {
	LARGE_VIDEO_MAX_WIDTH: 570,
	MEDIUM_VIDEO_MAX_WIDTH: 430,
	SMALL_VIDEO_MAX_WIDTH: 260,
};
type BreakpointControlResolver = (playerWidth: number) => boolean;

const breakpointControls: Record<string, BreakpointControlResolver> = {
	playPauseButton: () => true,
	volume: () => true,
	fullScreenButton: () => true,
	currentTime: (playerWidth) => playerWidth > breakpoints.SMALL_VIDEO_MAX_WIDTH,
	captionsControls: (playerWidth) => playerWidth > breakpoints.MEDIUM_VIDEO_MAX_WIDTH,
	downloadButton: (playerWidth) => playerWidth > breakpoints.MEDIUM_VIDEO_MAX_WIDTH,
	volumeSlider: (playerWidth) => playerWidth > breakpoints.MEDIUM_VIDEO_MAX_WIDTH,
	skipButtons: (playerWidth) => playerWidth > breakpoints.LARGE_VIDEO_MAX_WIDTH,
	speedControls: (playerWidth) => playerWidth > breakpoints.LARGE_VIDEO_MAX_WIDTH,
	captionsAdminControls: (playerWidth) => playerWidth > breakpoints.LARGE_VIDEO_MAX_WIDTH,
};

const getPlayerSize = (playerWidth: number) => {
	if (playerWidth > breakpoints.LARGE_VIDEO_MAX_WIDTH) {
		return 'xlarge';
	} else if (playerWidth > breakpoints.MEDIUM_VIDEO_MAX_WIDTH) {
		return 'large';
	} else if (playerWidth > breakpoints.SMALL_VIDEO_MAX_WIDTH) {
		return 'medium';
	} else {
		return 'small';
	}
};

/* Styles */

const timebarWrapperStyles = cssMap({
	root: {
		position: 'absolute',
		width: '100%',
		bottom: token('space.100'),
	},
});

const customVideoWrapperStyles = cssMap({
	root: {
		width: '100%',
		height: '100%',
		userSelect: 'none',
	},
	insetViewer: {
		width: '100%',
		height: '100%',
		maxWidth: '100%',
		maxHeight: '100%',
		minWidth: 0,
		minHeight: 0,
		flex: '1 1 auto',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		userSelect: 'none',
	},
	// The browser focuses the fullscreen element when it is clicked, and draws a focus ring on it.
	insetFooter: {
		outline: 'none',
	},
});

const iconSpacingStyles = cssMap({
	space050: {
		paddingBlock: token('space.050'),
		paddingInline: token('space.050'),
	},
});

const videoWrapperStyles = cssMap({
	root: {
		width: '100%',
		height: '100%',
	},
});

const timeWrapperStyles = cssMap({
	root: {
		marginTop: token('space.0'),
		marginInline: token('space.250'),
		marginBottom: token('space.500'),
	},
});

const spinnerWrapperStyles = cssMap({
	root: {
		position: 'absolute',
		top: token('space.0'),
		left: token('space.0'),
		width: '100%',
		height: '100%',
	},
});

type MediaPlayerBaseOwnProps = MediaPlayerBaseProps &
	WrappedComponentProps &
	WithAnalyticsEventsProps &
	WithInsetViewerProps;

class _MediaPlayerBase extends Component<MediaPlayerBaseOwnProps, CustomMediaPlayerState> {
	videoWrapperRef = React.createRef<HTMLDivElement>();

	private actions?: VideoActions;
	private videoState: VideoState = {
		isLoading: true,
		buffered: 0,
		currentTime: 0,
		volume: 1,
		status: 'paused',
		duration: 0,
		isMuted: false,
		currentActiveCues: () => undefined,
	};
	private wasPlayedOnce: boolean = false;
	private lastCurrentTime = 0;
	private readonly timeSaver = new TimeSaver(this.props.lastWatchTimeConfig);
	private clickToTogglePlayTimeoutId: ReturnType<typeof setTimeout> | undefined;

	state: CustomMediaPlayerState = {
		isFullScreenEnabled: false,
		playerWidth: 100, // initial value for playerSize: 'small', i.e. width < 260px
		playbackSpeed: 1,
		isArtifactUploaderOpen: false,
		artifactToDelete: undefined,
	};

	componentDidMount() {
		const {
			type,
			identifier,
			isAutoPlay,
			isHDAvailable,
			isHDActive,
			onFirstPlay,
			createAnalyticsEvent,
		} = this.props;
		const { isFullScreenEnabled, playbackSpeed } = this.state;
		const { playerSize } = this;

		fireAnalyticsEvent(
			createCustomMediaPlayerScreenEvent(
				type,
				{
					isAutoPlay,
					isHDAvailable,
					isHDActive,
					isFullScreenEnabled,
					playerSize,
					playbackSpeed,
				},
				identifier.id,
			),
			createAnalyticsEvent,
		);

		if (this.videoWrapperRef.current) {
			this.videoWrapperRef.current.addEventListener('fullscreenchange', this.onFullScreenChange);
			this.onResize(this.videoWrapperRef.current.getBoundingClientRect().width);
		}

		simultaneousPlayManager.subscribe(this);

		if (isAutoPlay) {
			simultaneousPlayManager.pauseOthers(this);
			if (onFirstPlay) {
				this.fireFirstPlayedTrackEvent();
				this.wasPlayedOnce = true;
				onFirstPlay();
			}
			this.props.onPlay?.();
		}
	}

	private fireFirstPlayedTrackEvent = () => {
		const { type, identifier, isHDActive, isHDAvailable, isAutoPlay, createAnalyticsEvent } =
			this.props;
		const { isFullScreenEnabled, playbackSpeed } = this.state;
		const { playerSize } = this;

		fireAnalyticsEvent(
			createFirstPlayedTrackEvent(
				type,
				{
					isAutoPlay,
					isHDAvailable,
					isHDActive,
					isFullScreenEnabled,
					playerSize,
					playbackSpeed,
				},
				identifier.id,
			),
			createAnalyticsEvent,
		);
	};

	componentWillUnmount() {
		if (this.videoWrapperRef.current) {
			this.videoWrapperRef.current.removeEventListener('fullscreenchange', this.onFullScreenChange);
		}
		if (this.state.isFullScreenEnabled) {
			this.props.onFullscreenChange?.(false);
		}

		simultaneousPlayManager.unsubscribe(this);
	}

	// Where the controls are drawn: the viewer's footer (portalled out of the wrapper) until it goes
	// fullscreen, and in the wrapper otherwise.
	private getControlsRoot = (isFullScreenEnabled: boolean) =>
		this.props.isInsetViewer && !isFullScreenEnabled
			? this.props.controlsPortalElement
			: this.videoWrapperRef.current;

	// Entering or leaving fullscreen swaps the controls for the fullscreen footer, or back, which mounts
	// new controls. This keeps focus on the control that had it.
	getSnapshotBeforeUpdate(
		_prevProps: unknown,
		prevState: { isFullScreenEnabled: boolean },
	): string | null {
		const { isInsetViewer, useInsetFullscreen } = this.props;
		const focused = document.activeElement;
		if (
			!(isInsetViewer || useInsetFullscreen) ||
			prevState.isFullScreenEnabled === this.state.isFullScreenEnabled ||
			!focused ||
			!this.getControlsRoot(prevState.isFullScreenEnabled)?.contains(focused)
		) {
			return null;
		}
		return focused.getAttribute('data-testid');
	}

	componentDidUpdate(_prevProps: unknown, _prevState: unknown, focusedTestId: string | null): void {
		if (!focusedTestId) {
			return;
		}
		this.getControlsRoot(this.state.isFullScreenEnabled)
			?.querySelector<HTMLElement>(`[data-testid="${focusedTestId}"]`)
			?.focus();
	}

	private onFullScreenChange = (e: Event) => {
		if (e.target !== this.videoWrapperRef.current) {
			return;
		}
		const { isFullScreenEnabled: currentFullScreenMode } = this.state;
		const isFullScreenEnabled = !!getFullscreenElement();

		if (currentFullScreenMode !== isFullScreenEnabled) {
			this.props.onFullscreenChange?.(isFullScreenEnabled);
			this.setState({
				isFullScreenEnabled,
			});
		}
	};

	private onTimeChanged = () => {
		this.createAndFireUIEvent('timeRangeNavigate', 'time');
		this.props.onTimeChanged?.();
	};

	private onVolumeChanged = () => {
		this.createAndFireUIEvent('volumeRangeNavigate', 'volume');
	};

	private getDefaultTime = () => {
		return this.timeSaver.defaultTime;
	};

	private onCurrentTimeChange = (currentTime: number, duration: number) => {
		// We rely on the saved time when switching to the new source URL
		// so we need to save it irrespective of elapsed time or video length
		if (fg('platform_media_resume_video_on_token_expiry')) {
			this.timeSaver.defaultTime = currentTime;
		} else if (duration - currentTime > MINIMUM_DURATION_BEFORE_SAVING_TIME) {
			this.timeSaver.defaultTime = currentTime;
		} else {
			this.timeSaver.defaultTime = 0;
		}
	};

	// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
	private shouldRenderCurrentTime = () => breakpointControls.currentTime(this.state.playerWidth);

	private renderCurrentTime = () => {
		return (
			<CurrentTime draggable={false} data-testid="current-time">
				{formatDuration(this.videoState.currentTime)} / {formatDuration(this.videoState.duration)}
			</CurrentTime>
		);
	};

	private onPlaybackSpeedChange = (playbackSpeed: number) => {
		if (!this.actions) {
			return;
		}

		this.actions.setPlaybackSpeed(playbackSpeed);
		this.setState({ playbackSpeed });

		this.createAndFireUIEvent('playbackSpeedChange');
	};

	private shouldRenderSpeedControls = () =>
		// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
		breakpointControls.speedControls(this.state.playerWidth);

	private renderSpeedControls = () => {
		const { playbackSpeed, isFullScreenEnabled } = this.state;
		const { originalDimensions } = this.props;

		return (
			<PlaybackSpeedControls
				originalDimensions={originalDimensions}
				playbackSpeed={playbackSpeed}
				onPlaybackSpeedChange={this.onPlaybackSpeedChange}
				onClick={() => this.createAndFireUIEvent('mediaButtonClick', 'playbackSpeedButton')}
				isFullScreen={isFullScreenEnabled}
			/>
		);
	};

	// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
	private shouldRenderVolume = () => breakpointControls.volume(this.state.playerWidth);
	// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
	private shouldRenderVolumeSLider = () => breakpointControls.volumeSlider(this.state.playerWidth);

	private renderVolume = () => {
		const showSlider = this.shouldRenderVolumeSLider();
		return (
			<VolumeWrapper showSlider={showSlider}>
				<VolumeToggleWrapper isMuted={this.videoState.isMuted}>
					<MutedIndicator isMuted={this.videoState.isMuted} />
					<MediaButton
						testId="custom-media-player-volume-toggle-button"
						onClick={this.getMediaButtonClickHandler(
							this.actions?.toggleMute || (() => undefined),
							'muteButton',
						)}
						iconBefore={
							<SoundIcon
								color="currentColor"
								label={this.props.intl.formatMessage(messages.volumeMuteButtonAria)}
							/>
						}
						aria-pressed={this.videoState.isMuted}
					/>
				</VolumeToggleWrapper>
				{showSlider && (
					<VolumeTimeRangeWrapper data-testid="volume-time-range-wrapper">
						<VolumeRange
							onChange={this.actions?.setVolume || (() => undefined)}
							currentVolume={this.videoState.volume}
							isAlwaysActive={true}
							onChanged={this.onVolumeChanged}
							ariaLabel={this.props.intl.formatMessage(messages.volumeLevelControlAria)}
						/>
					</VolumeTimeRangeWrapper>
				)}
			</VolumeWrapper>
		);
	};

	private toggleFullscreen = () =>
		this.videoWrapperRef.current && toggleFullscreen(this.videoWrapperRef.current);

	private onFullScreenButtonClick = () => {
		this.toggleFullscreen();
		this.createAndFireUIEvent('mediaButtonClick', 'fullScreenButton');
	};

	private get playerSize() {
		return getPlayerSize(this.state.playerWidth);
	}

	private onResize = (width: number) => {
		this.setState({ playerWidth: width });
	};

	private shouldRenderFullScreenButton = () =>
		// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
		breakpointControls.fullScreenButton(this.state.playerWidth);

	private renderFullScreenButton = () => {
		const {
			intl: { formatMessage },
			type,
			isInsetViewer,
			useInsetFullscreen,
		} = this.props;

		if (type === 'audio') {
			return;
		}

		const { isFullScreenEnabled } = this.state;
		// The inset viewer's controls, and the fullscreen footer's, use larger icons. The card's own
		// controls are unchanged until it is fullscreen.
		const hasLargerIcon = isInsetViewer || (useInsetFullscreen && isFullScreenEnabled);
		const icon = isFullScreenEnabled ? (
			<FullScreenIconOff color="currentColor" label={formatMessage(messages.disable_fullscreen)} />
		) : (
			<FullScreenIconOn color="currentColor" label={formatMessage(messages.enable_fullscreen)} />
		);

		return (
			<MediaButton
				testId="custom-media-player-fullscreen-button"
				onClick={this.onFullScreenButtonClick}
				iconBefore={hasLargerIcon ? <Flex xcss={iconSpacingStyles.space050}>{icon}</Flex> : icon}
			/>
		);
	};

	private shouldRenderDownloadButton = () =>
		// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
		breakpointControls.downloadButton(this.state.playerWidth);

	private renderDownloadButton = () =>
		this.props.onDownloadClick && (
			<MediaButton
				testId="custom-media-player-download-button"
				onClick={this.getMediaButtonClickHandler(this.props.onDownloadClick, 'downloadButton')}
				iconBefore={<DownloadIcon color="currentColor" label="download" />}
			/>
		);

	private renderShortcuts = ({
		togglePlayPauseAction,
		toggleMute,
		skipBackward,
		skipForward,
	}: {
		togglePlayPauseAction: Action;
		toggleMute: Action;
		skipBackward: Action;
		skipForward: Action;
	}) => {
		const { isShortcutEnabled } = this.props;
		const { isFullScreenEnabled } = this.state;

		const shortcuts = (isShortcutEnabled || isFullScreenEnabled) && [
			<Shortcut
				key="space-shortcut"
				code={keyCodes.space}
				handler={this.getKeyboardShortcutHandler(togglePlayPauseAction, 'space')}
			/>,

			<Shortcut
				key="m-shortcut"
				code={keyCodes.m}
				handler={this.getKeyboardShortcutHandler(toggleMute, 'mute')}
			/>,
		];

		if (shortcuts && isFullScreenEnabled) {
			// Fullscreen shortcuts only. We don't want to override left/right keys in media-viewer settings
			shortcuts.push(
				<Shortcut
					key="skip-backward-shortcut"
					code={keyCodes.leftArrow}
					handler={this.getKeyboardShortcutHandler(skipBackward, 'leftArrow')}
				/>,
			);
			shortcuts.push(
				<Shortcut
					key="skip-forward-shortcut"
					code={keyCodes.rightArrow}
					handler={this.getKeyboardShortcutHandler(skipForward, 'rightArrow')}
				/>,
			);
		}

		return shortcuts;
	};

	private shouldRenderPlayPauseButton = () =>
		// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
		breakpointControls.playPauseButton(this.state.playerWidth);

	private renderPlayPauseButton = () => {
		const {
			intl: { formatMessage },
		} = this.props;

		const toggleButtonIcon = this.isPlaying ? (
			<PauseIcon spacing="spacious" color="currentColor" label={formatMessage(messages.pause)} />
		) : (
			<PlayIcon spacing="spacious" color="currentColor" label={formatMessage(messages.play)} />
		);

		return (
			<Tooltip
				content={formatMessage(this.isPlaying ? messages.pause : messages.play)}
				position="top"
				hasNewContentOnTriggerClick
			>
				<MediaButton
					testId="custom-media-player-play-toggle-button"
					data-test-is-playing={this.isPlaying}
					iconBefore={toggleButtonIcon}
					onClick={this.isPlaying ? this.pausePlayByButtonClick : this.startPlayByButtonClick}
				/>
			</Tooltip>
		);
	};

	private defaultSkipAmount = 10;

	private skipBackward = (skipAmount = this.defaultSkipAmount) => {
		const newTime = this.videoState.currentTime - skipAmount;
		this.actions?.navigate(Math.max(newTime, 0));
		this.props.onTimeChanged?.();
	};

	private skipForward = (skipAmount = this.defaultSkipAmount) => {
		const newTime = this.videoState.currentTime + skipAmount;
		this.actions?.navigate(Math.min(newTime, this.videoState.duration));
		this.props.onTimeChanged?.();
	};

	private renderSkipBackwardButton = () => {
		const {
			intl: { formatMessage },
		} = this.props;

		return (
			<Tooltip content={formatMessage(messages.skipBackward)} position="top">
				<MediaButton
					testId="custom-media-player-skip-backward-button"
					iconBefore={
						<VideoSkipBackwardTenIcon
							spacing="spacious"
							label={formatMessage(messages.skipBackward)}
						/>
					}
					onClick={this.getMediaButtonClickHandler(this.skipBackward, 'skipBackwardButton')}
				/>
			</Tooltip>
		);
	};

	private renderSkipForwardButton = () => {
		const {
			intl: { formatMessage },
		} = this.props;

		return (
			<Tooltip content={formatMessage(messages.skipForward)} position="top">
				<MediaButton
					testId="custom-media-player-skip-forward-button"
					iconBefore={
						<VideoSkipForwardTenIcon
							spacing="spacious"
							label={formatMessage(messages.skipForward)}
						/>
					}
					onClick={this.getMediaButtonClickHandler(this.skipForward, 'skipForwardButton')}
				/>
			</Tooltip>
		);
	};

	// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
	private shouldRenderSkipButtons = () => breakpointControls.skipButtons(this.state.playerWidth);

	private renderSkipButtons = () => {
		return (
			<Flex direction="row">
				{this.renderSkipBackwardButton()}
				{this.renderSkipForwardButton()}
			</Flex>
		);
	};

	private renderSpinner = () => (
		<Flex
			testId="spinner"
			direction="column"
			alignItems="center"
			justifyContent="center"
			xcss={spinnerWrapperStyles.root}
		>
			<Spinner
				// The overlay viewer and fullscreen are always dark, so they invert the spinner. The inset
				// viewer follows the theme, so it uses the spinner's own subtle icon colour.
				appearance={
					this.props.isInsetViewer && !this.state.isFullScreenEnabled ? 'inherit' : 'invert'
				}
				size="large"
			/>
		</Flex>
	);

	private setActions(actions: VideoActions) {
		// Actions are being sent constantly while the video is playing,
		// though play and pause functions are always the same objects
		if (!this.actions) {
			this.actions = actions;
		}
	}

	public pause = () => {
		if (this.actions) {
			this.actions.pause();
		}
		this.props.onPause?.();
	};

	private play = () => {
		const { onFirstPlay, onPlay } = this.props;
		if (this.actions) {
			this.actions.play();
		}
		simultaneousPlayManager.pauseOthers(this);
		if (!this.wasPlayedOnce && onFirstPlay) {
			this.fireFirstPlayedTrackEvent();
			this.wasPlayedOnce = true;
			onFirstPlay();
		}
		onPlay?.();
	};

	private getMediaButtonClickHandler = (action: Action, buttonType: string) => () => {
		action();
		this.createAndFireUIEvent('mediaButtonClick', buttonType);
	};

	private getKeyboardShortcutHandler = (action: Action, shortcutType: string) => () => {
		const { showControls } = this.props;
		action();

		if (showControls) {
			showControls();
		}

		this.createAndFireUIEvent('shortcutPress', shortcutType);
	};

	private createAndFireUIEvent(eventType: CustomMediaPlayerUIEvent, actionSubjectId?: string) {
		const { type, identifier, isHDActive, isHDAvailable, isAutoPlay, createAnalyticsEvent } =
			this.props;
		const { isFullScreenEnabled, playbackSpeed } = this.state;
		const { playerSize } = this;
		const playbackState: PlaybackState = {
			...this.videoState,
			isAutoPlay,
			isHDAvailable,
			isHDActive,
			isFullScreenEnabled,
			playerSize,
			playbackSpeed,
		};

		let analyticsEvent: CustomMediaPlayerAnalyticsEventPayload;

		switch (eventType) {
			case 'mediaButtonClick':
				analyticsEvent = createMediaButtonClickedEvent(
					type,
					playbackState,
					actionSubjectId,
					identifier.id,
				);
				break;
			case 'shortcutPress':
				analyticsEvent = createMediaShortcutPressedEvent(
					type,
					playbackState,
					actionSubjectId,
					identifier.id,
				);
				break;
			case 'playPauseBlanketClick':
				analyticsEvent = createPlayPauseBlanketClickedEvent(type, playbackState, identifier.id);
				break;
			case 'timeRangeNavigate':
			case 'volumeRangeNavigate':
				analyticsEvent = createTimeRangeNavigatedEvent(
					type,
					playbackState,
					actionSubjectId,
					identifier.id,
				);
				break;
			case 'playbackSpeedChange':
				analyticsEvent = createPlaybackSpeedChangedEvent(type, playbackState, identifier.id);
				break;
			default:
				analyticsEvent = {
					eventType: 'ui',
					action: 'default',
					actionSubject: 'customMediaPlayer',
					attributes: {
						type,
					},
				};
		}

		fireAnalyticsEvent(analyticsEvent, createAnalyticsEvent);
	}

	private baseAnalyticCaptionAttributes() {
		const { textTracks } = this.props;
		const { selectedTrackIndex = -1 } = textTracks?.captions || {};
		const captionTracks = textTracks?.captions?.tracks;
		const selectedTrack = captionTracks?.[selectedTrackIndex];

		const captionAttributes = {
			selectedTrackIndex,
			availableCaptionTracks: captionTracks?.length || 0,
			selectedTrackLanguage: selectedTrack?.lang || null,
		};
		return captionAttributes;
	}

	private fireCaptionEvent(payload: CustomMediaPlayerAnalyticsEventPayload) {
		fireAnalyticsEvent(payload, this.props.createAnalyticsEvent);
	}

	private fireCaptionDisplaySucceededEvent() {
		this.fireCaptionEvent(
			createCaptionDisplaySucceededEventPayload(
				this.props.type,
				this.baseAnalyticCaptionAttributes(),
				this.props.identifier.id,
			),
		);
	}

	private fireCaptionDisplayFailedEvent(artifactName: string, error: Error) {
		this.fireCaptionEvent(
			createCaptionDisplayFailedEventPayload(
				this.props.type,
				'render-fail',
				{ ...this.baseAnalyticCaptionAttributes(), artifactName },
				this.props.identifier.id,
				error,
			),
		);
	}

	private fireCaptionUploadSucceededEvent(traceContext: MediaTraceContext) {
		this.fireCaptionEvent(
			createCaptionUploadSucceededEventPayload(
				this.props.type,
				this.baseAnalyticCaptionAttributes(),
				this.props.identifier.id,
				traceContext,
			),
		);
	}

	private fireCaptionUploadFailedEvent(traceContext: MediaTraceContext, error: Error) {
		this.fireCaptionEvent(
			createCaptionUploadFailedEventPayload(
				this.props.type,
				this.baseAnalyticCaptionAttributes(),
				this.props.identifier.id,
				error,
				traceContext,
			),
		);
	}

	private fireCaptionDeleteSucceededEvent(traceContext: MediaTraceContext) {
		this.fireCaptionEvent(
			createCaptionDeleteSucceededEventPayload(
				this.props.type,
				this.baseAnalyticCaptionAttributes(),
				this.props.identifier.id,
				traceContext,
			),
		);
	}

	private fireCaptionDeleteFailedEvent(
		artifactName: string,
		traceContext: MediaTraceContext,

		error: Error,
	) {
		this.fireCaptionEvent(
			createCaptionDeleteFailedEventPayload(
				this.props.type,
				{ ...this.baseAnalyticCaptionAttributes(), artifactName },
				this.props.identifier.id,
				error,
				traceContext,
			),
		);
	}

	private onViewed = (videoState: VideoState) => {
		const { createAnalyticsEvent, identifier, isAutoPlay, isHDAvailable, isHDActive, type } =
			this.props;
		const { isFullScreenEnabled, playbackSpeed } = this.state;
		const { playerSize } = this;
		const { status, currentTime } = videoState;

		if (
			status === 'playing' &&
			(currentTime < this.lastCurrentTime ||
				currentTime >= this.lastCurrentTime + VIEWED_TRACKING_SECS)
		) {
			fireAnalyticsEvent(
				createPlayedTrackEvent(
					type,
					{
						...videoState,
						isAutoPlay,
						isHDAvailable,
						isHDActive,
						isFullScreenEnabled,
						playerSize,
						playbackSpeed,
					},
					identifier.id,
				),
				createAnalyticsEvent,
			);
			this.lastCurrentTime = currentTime;
		}
	};

	private resetPendingPlayPauseToggleTimer = () => {
		if (this.clickToTogglePlayTimeoutId !== undefined) {
			clearTimeout(this.clickToTogglePlayTimeoutId);
		}
	};

	private doubleClickToFullscreen = () => {
		this.resetPendingPlayPauseToggleTimer();
		// Audio in the inset viewer has no fullscreen, as it has no fullscreen button.
		if (this.props.isInsetViewer && this.props.type === 'audio') {
			return;
		}
		this.toggleFullscreen();
		// TODO Add an event similar to "playPauseBlanketClick" but for fullscreen trigger
	};

	private togglePlayByBlanketClick = (action: () => void) => {
		this.resetPendingPlayPauseToggleTimer();
		this.clickToTogglePlayTimeoutId = setTimeout(() => {
			action();
			this.createAndFireUIEvent('playPauseBlanketClick');
		}, 200);
	};

	private startPlayByBlanketClick = () => {
		this.togglePlayByBlanketClick(this.play);
	};

	private pausePlayByBlanketClick = () => {
		this.togglePlayByBlanketClick(this.pause);
	};

	private startPlayByButtonClick = this.getMediaButtonClickHandler(this.play, 'playButton');
	private pausePlayByButtonClick = this.getMediaButtonClickHandler(this.pause, 'pauseButton');

	private onTextTracksSelected = (selectedTracksIndex: number) => {
		this.props.onTextTracksSelected?.(selectedTracksIndex);
	};

	private onCaptionsEnabledChange = (areCaptionsEnabled: boolean) => {
		this.props.onCaptionsEnabledChange?.(areCaptionsEnabled);
	};

	private onCaptionDelete = (artifactName: string) => {
		// Modal is not supported in fullscreen mode (as it uses portals which are not in the same DOM tree),
		// So we need to exit fullscreen first
		if (this.state.isFullScreenEnabled) {
			this.toggleFullscreen();
		}
		this.setState({ artifactToDelete: artifactName });
	};

	get isPlaying() {
		return this.videoState.status === 'playing';
	}

	shouldRenderCaptionsControls = () => {
		const { textTracks } = this.props;
		const { playerWidth } = this.state;
		return (
			// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
			breakpointControls.captionsControls(playerWidth) &&
			!!textTracks &&
			!!textTracks.captions?.tracks?.length
		);
	};

	renderCaptionsControls = () => {
		const { textTracks } = this.props;
		const { selectedTrackIndex = -1 } = textTracks?.captions || {};
		const { areCaptionsEnabled } = this.props;
		const { isFullScreenEnabled } = this.state;

		return (
			textTracks && (
				<CaptionsSelectControls
					textTracks={textTracks}
					onSelected={this.onTextTracksSelected}
					areCaptionsEnabled={!!areCaptionsEnabled}
					onCaptionsEnabledChange={this.onCaptionsEnabledChange}
					selectedTracksIndex={selectedTrackIndex}
					isFullScreen={isFullScreenEnabled}
				/>
			)
		);
	};

	shouldRenderCaptionsAdminControls = () => {
		const { playerWidth } = this.state;
		return (
			(!this.props.fileState || this.props.fileState.status !== 'uploading') &&
			// @ts-expect-error - TS2722 - Cannot invoke an object which is possibly 'undefined'.
			breakpointControls.captionsAdminControls(playerWidth) &&
			!!this.props.mediaSettings?.canUpdateVideoCaptions
		);
	};

	renderCaptionsAdminControls = () => {
		const { isArtifactUploaderOpen, artifactToDelete, isFullScreenEnabled } = this.state;
		const { textTracks, identifier } = this.props;
		return (
			<>
				<CaptionsAdminControls
					textTracks={textTracks}
					onUpload={() => this.setState({ isArtifactUploaderOpen: true })}
					onDelete={this.onCaptionDelete}
					isFullScreen={isFullScreenEnabled}
				/>
				<CaptionsUploaderBrowser
					identifier={identifier}
					isOpen={isArtifactUploaderOpen}
					onClose={() => this.setState({ isArtifactUploaderOpen: false })}
					onEnd={(_metadata, traceContext) => {
						this.fireCaptionUploadSucceededEvent(traceContext);
					}}
					onError={(err, traceContext) => {
						this.fireCaptionUploadFailedEvent(traceContext, err);
					}}
				/>
				<CaptionDeleteConfirmationModal
					identifier={identifier}
					artifactName={artifactToDelete}
					onClose={() => this.setState({ artifactToDelete: '' })}
					onEnd={(traceContext) => {
						this.fireCaptionDeleteSucceededEvent(traceContext);
						this.setState({ artifactToDelete: '' });
					}}
					onError={(err, artifactName, traceContext) => {
						this.fireCaptionDeleteFailedEvent(artifactName, traceContext, err);
						this.setState({ artifactToDelete: '' });
					}}
				/>
			</>
		);
	};

	private onTextTrackLoaded = () => {
		this.fireCaptionDisplaySucceededEvent();
	};

	private onTextTrackError = (artifactName: string, lang: string, label: string) => {
		this.fireCaptionDisplayFailedEvent(artifactName, new Error(`label: ${label} - lang: ${lang}`));
	};

	render() {
		const {
			type,
			src,
			isAutoPlay,
			onCanPlay,
			onError,
			poster,
			videoControlsWrapperRef,
			areControlsVisible,
			textTracks,
			isInsetViewer,
			useInsetFullscreen,
			controlsPortalElement,
			onVideoElementChange,
		} = this.props;
		// Fullscreen swaps the overlay controls for the inset viewer's footer, below the video
		const hasInsetFullscreenFooter =
			this.state.isFullScreenEnabled && !!(isInsetViewer || useInsetFullscreen);

		return (
			<InsetFullscreenContext.Provider value={hasInsetFullscreenFooter}>
				<Box
					xcss={cx(
						isInsetViewer ? customVideoWrapperStyles.insetViewer : customVideoWrapperStyles.root,
						hasInsetFullscreenFooter && customVideoWrapperStyles.insetFooter,
					)}
					ref={this.videoWrapperRef}
					testId="custom-media-player"
				>
					<MediaPlayer
						sourceType={type}
						src={src}
						autoPlay={isAutoPlay}
						onCanPlay={onCanPlay}
						defaultTime={this.getDefaultTime}
						onTimeChange={this.onCurrentTimeChange}
						onError={(event) => onError?.(event?.currentTarget?.error)}
						poster={poster}
						textTracks={textTracks}
						textTracksPosition={areControlsVisible && !hasInsetFullscreenFooter ? -3.7 : undefined}
						onVideoElementChange={onVideoElementChange}
						onTextTrackLoaded={this.onTextTrackLoaded}
						onTextTrackError={this.onTextTrackError}
					>
						{(video, videoState, actions) => {
							this.onViewed(videoState);
							this.setActions(actions);
							//Video State(either prop or variable) is ReadOnly
							this.videoState = videoState;
							const { currentTime, buffered, duration, isLoading } = videoState;

							const shortcuts = this.renderShortcuts({
								togglePlayPauseAction: this.isPlaying ? this.pause : this.play,
								toggleMute: actions.toggleMute,
								skipBackward: this.skipBackward,
								skipForward: this.skipForward,
							});
							const timeline = (
								<TimeRange
									currentTime={currentTime}
									bufferedTime={buffered}
									duration={duration}
									onChange={actions.navigate}
									onChanged={this.onTimeChanged}
									disableThumbTooltip={true}
									skipBackward={this.skipBackward}
									skipForward={this.skipForward}
									isAlwaysActive={false}
								/>
							);
							const left = (
								<LeftControls>
									{this.shouldRenderPlayPauseButton() && this.renderPlayPauseButton()}
									{this.shouldRenderSkipButtons() && this.renderSkipButtons()}
									{this.shouldRenderVolume() && this.renderVolume()}
								</LeftControls>
							);
							const right = (
								<RightControls>
									{this.shouldRenderCurrentTime() && this.renderCurrentTime()}
									{this.shouldRenderCaptionsControls() && this.renderCaptionsControls()}
									{this.shouldRenderSpeedControls() && this.renderSpeedControls()}
									{this.shouldRenderDownloadButton() &&
										!hasInsetFullscreenFooter &&
										this.renderDownloadButton()}
									{this.shouldRenderFullScreenButton() && this.renderFullScreenButton()}
									{this.shouldRenderCaptionsAdminControls() && this.renderCaptionsAdminControls()}
								</RightControls>
							);
							return (
								<Flex direction="column" xcss={videoWrapperStyles.root}>
									<WidthObserver setWidth={this.onResize} />
									{shortcuts}
									{isLoading && this.renderSpinner()}
									<PlayPauseBlanket
										hasInsetFooter={hasInsetFullscreenFooter}
										onDoubleClick={this.doubleClickToFullscreen}
										onClick={
											this.isPlaying ? this.pausePlayByBlanketClick : this.startPlayByBlanketClick
										}
										data-testid="play-pause-blanket"
									>
										{video}
									</PlayPauseBlanket>
									{hasInsetFullscreenFooter ? (
										<InsetFullscreenControlsLayout
											videoControlsWrapperRef={videoControlsWrapperRef}
											timeline={timeline}
											left={left}
											right={right}
										/>
									) : isInsetViewer ? (
										<ExternalControlsLayout
											videoControlsWrapperRef={videoControlsWrapperRef}
											controlsPortalElement={controlsPortalElement}
											timeline={timeline}
											left={left}
											right={right}
										/>
									) : (
										<ControlsWrapper
											ref={videoControlsWrapperRef}
											controlsHidden={this.wasPlayedOnce}
										>
											<Box xcss={timeWrapperStyles.root}>{timeline}</Box>
											<Flex
												alignItems="center"
												justifyContent="space-between"
												xcss={timebarWrapperStyles.root}
											>
												{left}
												{right}
											</Flex>
										</ControlsWrapper>
									)}
								</Flex>
							);
						}}
					</MediaPlayer>
				</Box>
			</InsetFullscreenContext.Provider>
		);
	}
}

export const MediaPlayerBase: React.ForwardRefExoticComponent<
	React.PropsWithoutRef<Omit<WithIntlProps<MediaPlayerBaseOwnProps>, keyof WithInsetViewerProps>> &
		React.RefAttributes<any>
> = withInsetViewer(injectIntl(_MediaPlayerBase));
