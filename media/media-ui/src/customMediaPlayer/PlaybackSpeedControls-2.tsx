import React, { type ComponentProps, type KeyboardEvent } from 'react';
import { Component } from 'react';

import { FormattedMessage, type WrappedComponentProps } from 'react-intl';

import type { NumericalCardDimensions } from '@atlaskit/media-common/main-types';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { PopupSelect } from '@atlaskit/select/popup-select';
import type { OptionType, ValueType, GroupedOptionsType, ActionMeta } from '@atlaskit/select/types';
import Tooltip from '@atlaskit/tooltip/Tooltip';
import { WidthObserver } from '@atlaskit/width-detector/width-observer';

import MediaButton from '../MediaButton';
import { messages } from '../messages';
import { popupCustomStyles, popupSelectComponents } from './dropdownControlCommon';
import { getPopperPropsForFullscreen } from './getPopperPropsForFullscreen';
import { InsetPlaybackSpeedMenu } from './InsetPlaybackSpeedMenu';
import { type WithInsetViewerProps } from './insetViewerContext/withInsetViewer';

export class PlaybackSpeedControls extends Component<
	PlaybackSpeedControlsProps & WrappedComponentProps & WithInsetViewerProps,
	PlaybackSpeedControlsState
> {
	state: PlaybackSpeedControlsState = {
		popupHeight: 255,
	};
	private onPlaybackSpeedChange = (
		option: ValueType<OptionType>,
		_actionMeta: ActionMeta<OptionType>,
	) => {
		const { onPlaybackSpeedChange } = this.props;
		if (!option) {
			return;
		}

		const playbackSpeed = parseFloat(`${(option as OptionType).value}`);
		onPlaybackSpeedChange(playbackSpeed);
	};

	private speedOptions: () => GroupedOptionsType<OptionType> = () => [
		{
			// @ts-ignore: FormattedMessage is returning an Element which is a type mismatch with what OptionType wants. This can be fix by using 'intl' object once this packages gets refactor later.
			label: <FormattedMessage {...messages.playbackSpeed} />,
			options: [
				{ label: '0.75x', value: 0.75 },
				{ label: '1x', value: 1 },
				{ label: '1.25x', value: 1.25 },
				{ label: '1.5x', value: 1.5 },
				{ label: '2x', value: 2 },
			],
		},
	];

	private onResize = (width: number) => {
		const { originalDimensions } = this.props;
		if (originalDimensions) {
			const aspectRatio = originalDimensions.height / originalDimensions.width;
			const controlsSize = 60;
			const minimumHeight = 100;
			const popupHeight = Math.max(aspectRatio * width - controlsSize, minimumHeight);

			this.setState({ popupHeight });
		}
		// This is a hacky solution. Please replace with a better one if you find one.
		// There is something inside popper.js that recalc position on scroll.
		// We enable this functionality with `eventListeners` modifier.
		// Here we simulate scroll even to trick popper.js to recalc position.
		window.dispatchEvent(new CustomEvent('scroll'));
	};

	private renderToggleButton = (buttonProps: ComponentProps<typeof MediaButton>) => {
		const { playbackSpeed, intl } = this.props;
		return (
			<Tooltip content={intl.formatMessage(messages.playbackSpeed)} position="top">
				<MediaButton
					{...buttonProps}
					testId="custom-media-player-playback-speed-toggle-button"
					{...(fg('platform_media_playback_speed_aria_label')
						? {
								'aria-label': intl.formatMessage(messages.playbackSpeedValue, {
									speed: playbackSpeed,
								}),
							}
						: {})}
				>
					{/* eslint-disable-next-line @atlassian/i18n/no-literal-string-in-jsx */}
					{playbackSpeed}x
				</MediaButton>
			</Tooltip>
		);
	};

	render(): React.JSX.Element {
		const {
			playbackSpeed,
			intl,
			onClick,
			isFullScreen = false,
			isInsetViewer,
			isInsetFullscreen,
		} = this.props;
		const { popupHeight } = this.state;

		if (isInsetViewer || isInsetFullscreen) {
			return (
				<InsetPlaybackSpeedMenu
					label={intl.formatMessage(messages.playbackSpeed)}
					/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */
					options={this.speedOptions()[0].options}
					value={playbackSpeed}
					onChange={this.props.onPlaybackSpeedChange}
					trigger={({ triggerRef, onClick: toggleMenu, ...triggerProps }) =>
						this.renderToggleButton({
							...triggerProps,
							buttonRef: triggerRef,
							isInsetTextButton: true,
							onClick: (event) => {
								onClick?.();
								toggleMenu?.(event);
							},
						})
					}
				/>
			);
		}

		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		const value = this.speedOptions()[0].options.find((option) => option.value === playbackSpeed);

		return (
			<>
				<WidthObserver setWidth={this.onResize} />
				<PopupSelect
					components={popupSelectComponents}
					minMenuWidth={140}
					maxMenuHeight={popupHeight}
					options={this.speedOptions()}
					value={value}
					onChange={this.onPlaybackSpeedChange}
					label={intl.formatMessage(messages.playbackSpeed)}
					target={({ ref, isOpen, onKeyDown: popupKeydown }) =>
						this.renderToggleButton({
							buttonRef: ref,
							isSelected: isOpen,
							onClick,
							onKeyDown: popupKeydown,
							'aria-expanded': isOpen,
						})
					}
					styles={popupCustomStyles}
					popperProps={getPopperPropsForFullscreen(isFullScreen)}
				/>
			</>
		);
	}
}
export interface PlaybackSpeedControlsProps {
	playbackSpeed: number;
	onPlaybackSpeedChange: (playbackSpeed: number) => void;
	originalDimensions?: NumericalCardDimensions;
	onClick?: () => void;
	onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
	isFullScreen?: boolean;
}
export interface PlaybackSpeedControlsState {
	popupHeight: number;
}
