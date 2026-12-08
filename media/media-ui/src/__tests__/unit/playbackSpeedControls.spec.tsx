import React from 'react';
import { act } from 'react';

import { type OptionType } from '@atlaskit/select/types';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';

import { InsetFullscreenContext } from '../../customMediaPlayer/insetViewerContext/insetFullscreenContext';
import { InsetViewerProvider } from '../../customMediaPlayer/insetViewerContext/insetViewerProvider';
import PlaybackSpeedControls from '../../customMediaPlayer/playbackSpeedControls';
import type { PlaybackSpeedControlsProps } from '../../customMediaPlayer/PlaybackSpeedControls-2';
import MediaButton from '../../MediaButton';
import { renderWithIntl } from '../../test-helpers/renderWithIntl';

// Capture PopupSelect props for assertions
let lastPopupSelectProps: Record<string, any> = {};

jest.mock('@atlaskit/select/popup-select', () => ({
	...jest.requireActual('@atlaskit/select/popup-select'),
	PopupSelect: (props: any) => {
		lastPopupSelectProps = props;
		return React.createElement('div', { 'data-testid': 'popup-select-mock' });
	},
}));

// Capture InsetPlaybackSpeedMenu props for assertions
let lastInsetMenuProps: Record<string, any> = {};

jest.mock('../../customMediaPlayer/InsetPlaybackSpeedMenu', () => ({
	...jest.requireActual('../../customMediaPlayer/InsetPlaybackSpeedMenu'),
	InsetPlaybackSpeedMenu: (props: any) => {
		lastInsetMenuProps = props;
		return React.createElement('div', { 'data-testid': 'inset-menu-mock' });
	},
}));

jest.mock('../../MediaButton', () => {
	const original = jest.requireActual('../../MediaButton');
	return { __esModule: true, ...original, default: jest.fn(original.default) };
});

// Capture WidthObserver setWidth for the resize test
let setWidthCallback: ((width: number) => void) | null = null;
jest.mock('@atlaskit/width-detector/width-observer', () => ({
	...jest.requireActual('@atlaskit/width-detector/width-observer'),
	WidthObserver: ({ setWidth }: { setWidth: (w: number) => void }) => {
		setWidthCallback = setWidth;
		return null;
	},
}));

describe('<PlaybackSpeedControls />', () => {
	const renderSetup = (
		props: Partial<PlaybackSpeedControlsProps> = {},
		{ isInsetViewer = false, isInsetFullscreen = false } = {},
	) => {
		const onPlaybackSpeedChange = jest.fn();
		renderWithIntl(
			<InsetViewerProvider isInsetViewer={isInsetViewer}>
				<InsetFullscreenContext.Provider value={isInsetFullscreen}>
					<PlaybackSpeedControls
						{...props}
						onPlaybackSpeedChange={onPlaybackSpeedChange}
						playbackSpeed={1.5}
					/>
				</InsetFullscreenContext.Provider>
			</InsetViewerProvider>,
		);

		return {
			onPlaybackSpeedChange,
			popupSelectProps: lastPopupSelectProps,
			insetMenuProps: lastInsetMenuProps,
		};
	};

	beforeEach(() => {
		lastPopupSelectProps = {};
		lastInsetMenuProps = {};
		setWidthCallback = null;
		jest.mocked(MediaButton).mockClear();
	});

	it('should render current playback speed as selected', () => {
		const { popupSelectProps } = renderSetup();

		expect(popupSelectProps.value).toEqual({
			label: '1.5x',
			value: 1.5,
		});
	});

	it('should trigger onPlaybackSpeedChange when speed changes', () => {
		const { popupSelectProps, onPlaybackSpeedChange } = renderSetup();

		const { onChange } = popupSelectProps;
		if (!onChange) {
			return expect(onChange).toBeDefined();
		}
		onChange(
			{
				label: '1.5x',
				value: 1.5,
			},
			{ action: 'select-option', option: undefined },
		);

		expect(onPlaybackSpeedChange).toHaveBeenCalledTimes(1);
		expect(onPlaybackSpeedChange).toHaveBeenCalledWith(1.5);
	});

	it('should have label in PopupSelect', () => {
		const { popupSelectProps } = renderSetup();
		expect(popupSelectProps.label).toBe('Playback speed');
	});

	describe('with MediaButton as target', () => {
		const getTargetElement = (isOpen: boolean = true) => {
			const { popupSelectProps } = renderSetup();
			const target = popupSelectProps.target;
			if (!target) {
				expect(target).toBeDefined();
				throw Error();
			}
			const myRef = React.createRef();
			const elementFunc = target({
				ref: myRef,
				isOpen,
				onKeyDown: () => {},
				'aria-haspopup': 'true',
				'aria-expanded': isOpen,
			});
			return { element: elementFunc, myRef };
		};

		it('should be selected when isPlayBackSpeedOpen is true', () => {
			const { element } = getTargetElement(true);
			const { getByRole } = renderWithIntl(<>{element}</>);
			const button = getByRole('button');
			expect(button).toHaveAttribute('aria-expanded', 'true');
		});

		it('should be not selected when isPlayBackSpeedOpen is false', () => {
			const { element } = getTargetElement(false);
			const { getByRole } = renderWithIntl(<>{element}</>);
			const button = getByRole('button');
			expect(button).toHaveAttribute('aria-expanded', 'false');
		});

		it('should get provided buttonRef', () => {
			const { element, myRef } = getTargetElement(false);
			const { container } = renderWithIntl(<>{element}</>);
			const button = container.querySelector('button');
			expect(button).toBeInTheDocument();
			expect(myRef.current).toBe(button);
		});

		it('should keep the default button padding', () => {
			const { element } = getTargetElement();
			renderWithIntl(<>{element}</>);

			expect(MediaButton).toHaveBeenLastCalledWith(
				expect.not.objectContaining({ isInsetTextButton: true }),
				expect.anything(),
			);
		});

		it('should have proper testId', () => {
			const { element } = getTargetElement();
			const { getByTestId } = renderWithIntl(<>{element}</>);
			expect(getByTestId('custom-media-player-playback-speed-toggle-button')).toBeInTheDocument();
		});

		it('should have aria-expanded true when isOpen is true', () => {
			const { element } = getTargetElement(true);
			const { getByRole } = renderWithIntl(<>{element}</>);
			expect(getByRole('button')).toHaveAttribute('aria-expanded', 'true');
		});

		it('should have aria-expanded false when isOpen is false', () => {
			const { element } = getTargetElement(false);
			const { getByRole } = renderWithIntl(<>{element}</>);
			expect(getByRole('button')).toHaveAttribute('aria-expanded', 'false');
		});

		describe('accessible name (A11Y-16310)', () => {
			it('should name the button with the playback speed and its purpose when the gate is on', () => {
				passGate('platform_media_playback_speed_aria_label');

				const { element } = getTargetElement();
				const { getByRole } = renderWithIntl(<>{element}</>);

				expect(getByRole('button')).toHaveAccessibleName('Playback speed 1.5x');
			});

			it('should keep the visible speed inside the accessible name when the gate is on', () => {
				passGate('platform_media_playback_speed_aria_label');

				const { element } = getTargetElement();
				const { getByRole } = renderWithIntl(<>{element}</>);
				const button = getByRole('button');

				expect(button).toHaveTextContent('1.5x');
				expect(button.getAttribute('aria-label')).toContain('1.5x');
			});

			it('should fall back to the bare speed as the accessible name when the gate is off', () => {
				failGate('platform_media_playback_speed_aria_label');

				const { element } = getTargetElement();
				const { getByRole } = renderWithIntl(<>{element}</>);
				const button = getByRole('button');

				expect(button).not.toHaveAttribute('aria-label');
				expect(button).toHaveAccessibleName('1.5x');
			});
		});
	});

	it('should have max and min height and width on PopupSelect', () => {
		const { popupSelectProps } = renderSetup();
		const { minMenuWidth, maxMenuHeight } = popupSelectProps;
		expect(minMenuWidth).toEqual(140);
		expect(maxMenuHeight).toEqual(255);
	});

	it('should change max height when parent width changes', () => {
		renderSetup({
			originalDimensions: {
				height: 360,
				width: 640,
			},
		});

		expect(setWidthCallback).toBeDefined();
		act(() => {
			setWidthCallback!(250);
		});

		// Mock captures props on each render - after setState, component re-renders with new maxMenuHeight
		expect(lastPopupSelectProps.maxMenuHeight).toEqual(100);
	});

	it('should have all 5 speed options in PopupSelect', () => {
		const { popupSelectProps } = renderSetup();
		const { options } = popupSelectProps;
		if (!options) {
			return expect(options).toBeDefined();
		}
		expect(options[0].options).toHaveLength(5);
		expect(options[0].options).toContainEqual(
			expect.objectContaining<Partial<OptionType>>({ value: 0.75 }),
		);
		expect(options[0].options).toContainEqual(
			expect.objectContaining<Partial<OptionType>>({ value: 1 }),
		);
		expect(options[0].options).toContainEqual(
			expect.objectContaining<Partial<OptionType>>({ value: 1.25 }),
		);
		expect(options[0].options).toContainEqual(
			expect.objectContaining<Partial<OptionType>>({ value: 1.5 }),
		);
		expect(options[0].options).toContainEqual(
			expect.objectContaining<Partial<OptionType>>({ value: 2 }),
		);
	});

	describe('in the inset layout', () => {
		it.each([
			{ layout: 'inset viewer', isInsetViewer: true, isInsetFullscreen: false },
			{ layout: 'inset fullscreen footer', isInsetViewer: false, isInsetFullscreen: true },
		])(
			'should render the inset menu instead of the PopupSelect in the $layout',
			({ isInsetViewer, isInsetFullscreen }) => {
				const { insetMenuProps, onPlaybackSpeedChange } = renderSetup(
					{},
					{ isInsetViewer, isInsetFullscreen },
				);

				expect(lastPopupSelectProps).toEqual({});
				expect(insetMenuProps).toEqual(
					expect.objectContaining({
						label: 'Playback speed',
						value: 1.5,
						onChange: onPlaybackSpeedChange,
						options: [
							{ label: '0.75x', value: 0.75 },
							{ label: '1x', value: 1 },
							{ label: '1.25x', value: 1.25 },
							{ label: '1.5x', value: 1.5 },
							{ label: '2x', value: 2 },
						],
					}),
				);
			},
		);

		it('should give the inset menu a narrow toggle button that reports the click and toggles the menu', async () => {
			const user = userEvent.setup();
			const onClick = jest.fn();
			const toggleMenu = jest.fn();
			const { insetMenuProps } = renderSetup({ onClick }, { isInsetViewer: true });
			const triggerRef = React.createRef<HTMLButtonElement>();

			renderWithIntl(
				insetMenuProps.trigger({
					triggerRef,
					onClick: toggleMenu,
					isSelected: true,
					'aria-expanded': true,
					'aria-haspopup': true,
				}),
			);
			const button = screen.getByTestId('custom-media-player-playback-speed-toggle-button');
			await user.click(button);

			expect(button).toHaveAttribute('aria-expanded', 'true');
			expect(triggerRef.current).toBe(button);
			expect(MediaButton).toHaveBeenLastCalledWith(
				expect.objectContaining({ isInsetTextButton: true }),
				expect.anything(),
			);
			expect(onClick).toHaveBeenCalledTimes(1);
			expect(toggleMenu).toHaveBeenCalledTimes(1);
		});
	});
});
