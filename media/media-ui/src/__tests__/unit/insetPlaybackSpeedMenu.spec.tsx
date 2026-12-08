import React, { act } from 'react';

import { ThemeProvider } from '@atlaskit/app-provider/theme-provider';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import type { CustomTriggerProps } from '@atlaskit/dropdown-menu/types';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';

import { InsetPlaybackSpeedMenu } from '../../customMediaPlayer/InsetPlaybackSpeedMenu';
import { useIsInsetFullscreen } from '../../customMediaPlayer/insetViewerContext/useIsInsetFullscreen';

// The ADS components render for real, so the menu can be used as a user would; the mocks only record
// the props the menu passes them.
jest.mock('@atlaskit/app-provider/theme-provider', () => {
	const actual = jest.requireActual('@atlaskit/app-provider/theme-provider');
	return { ...actual, ThemeProvider: jest.fn(actual.ThemeProvider) };
});

jest.mock('@atlaskit/dropdown-menu/dropdown-menu', () => {
	const actual = jest.requireActual('@atlaskit/dropdown-menu/dropdown-menu');
	return { ...actual, DropdownMenu: jest.fn(actual.DropdownMenu) };
});

jest.mock('@atlaskit/dropdown-menu/dropdown-item-group', () => {
	const actual = jest.requireActual('@atlaskit/dropdown-menu/dropdown-item-group');
	const { createElement } = jest.requireActual('react');
	return {
		...actual,
		DropdownItemGroup: jest.fn((props) => createElement(actual.DropdownItemGroup, props)),
	};
});

jest.mock('@atlaskit/dropdown-menu/dropdown-item', () => {
	const actual = jest.requireActual('@atlaskit/dropdown-menu/dropdown-item');
	const { createElement } = jest.requireActual('react');
	return {
		...actual,
		DropdownItem: jest.fn((props) => createElement(actual.DropdownItem, props)),
	};
});

jest.mock('../../customMediaPlayer/insetViewerContext/useIsInsetFullscreen', () => ({
	...jest.requireActual('../../customMediaPlayer/insetViewerContext/useIsInsetFullscreen'),
	useIsInsetFullscreen: jest.fn(),
}));

const options = [
	{ label: '0.75x', value: 0.75 },
	{ label: '1x', value: 1 },
	{ label: '1.25x', value: 1.25 },
	{ label: '1.5x', value: 1.5 },
	{ label: '2x', value: 2 },
];

const Trigger = ({
	triggerRef,
	isSelected: _isSelected,
	testId: _testId,
	...props
}: CustomTriggerProps) => (
	<button type="button" ref={triggerRef} {...props}>
		Speed
	</button>
);

const renderMenu = () => {
	const onChange = jest.fn();
	const user = userEvent.setup();
	render(
		<InsetPlaybackSpeedMenu
			label="Playback speed"
			options={options}
			value={1.5}
			onChange={onChange}
			trigger={(triggerProps) => <Trigger {...triggerProps} />}
		/>,
	);
	const trigger = screen.getByRole('button', { name: 'Speed' });
	return { onChange, user, trigger };
};

const expectClosedWithFocusOn = async (trigger: HTMLElement) => {
	await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
	await waitFor(() => expect(trigger).toHaveFocus());
};

describe('<InsetPlaybackSpeedMenu />', () => {
	beforeEach(() => {
		jest.mocked(ThemeProvider).mockClear();
		jest.mocked(DropdownMenu).mockClear();
		jest.mocked(DropdownItemGroup).mockClear();
		jest.mocked(DropdownItem).mockClear();
		jest.mocked(useIsInsetFullscreen).mockReturnValue(false);
	});

	it('should open a dropdown labelled by the label next to its trigger with the speeds as radio items', async () => {
		const { user, trigger } = renderMenu();

		expect(DropdownMenu).toHaveBeenLastCalledWith(
			expect.objectContaining({
				isOpen: false,
				menuLabel: 'Playback speed',
				placement: 'top',
				shouldRenderToParent: true,
			}),
			expect.anything(),
		);
		// ADS sets the value: `true`, or `menu` with `platform-dst-top-layer`.
		expect(trigger).toHaveAttribute('aria-haspopup');
		expect(trigger).toHaveAttribute('aria-expanded', 'false');

		await user.click(trigger);

		expect(DropdownMenu).toHaveBeenLastCalledWith(
			expect.objectContaining({ isOpen: true }),
			expect.anything(),
		);
		expect(trigger).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByRole('menu', { name: 'Playback speed' })).toBeInTheDocument();
		expect(DropdownItemGroup).toHaveBeenLastCalledWith(
			expect.objectContaining({ title: 'Playback speed' }),
			expect.anything(),
		);
		expect(screen.getByRole('group', { name: 'Playback speed' })).toBeInTheDocument();
		// Each speed is a radio item, and aria-current is passed as undefined to drop the one ADS sets
		// for a selected item.
		const items = jest.mocked(DropdownItem).mock.calls.slice(-options.length);
		expect(items.map(([props]) => [props.children, props.role, props.isSelected])).toEqual([
			['0.75x', 'menuitemradio', false],
			['1x', 'menuitemradio', false],
			['1.25x', 'menuitemradio', false],
			['1.5x', 'menuitemradio', true],
			['2x', 'menuitemradio', false],
		]);
		expect(items.every(([props]) => 'aria-current' in props)).toBe(true);
		expect(
			screen
				.getAllByRole('menuitemradio')
				.map((item) => [item.textContent, item.getAttribute('aria-checked')]),
		).toEqual([
			['0.75x', 'false'],
			['1x', 'false'],
			['1.25x', 'false'],
			['1.5x', 'true'],
			['2x', 'false'],
		]);
		await expect(document.body).toBeAccessible();
	});

	it('should move through the speeds with the arrow keys', async () => {
		const { user, trigger } = renderMenu();
		trigger.focus();

		// Opening from the keyboard focuses the first speed.
		await user.keyboard('{Enter}');
		await waitFor(() => expect(screen.getByRole('menuitemradio', { name: '0.75x' })).toHaveFocus());

		await user.keyboard('{ArrowDown}');
		expect(screen.getByRole('menuitemradio', { name: '1x' })).toHaveFocus();

		await user.keyboard('{ArrowUp}');
		expect(screen.getByRole('menuitemradio', { name: '0.75x' })).toHaveFocus();
	});

	it('should change the speed, close the menu and return focus to the trigger when a speed is clicked', async () => {
		const { onChange, user, trigger } = renderMenu();
		await user.click(trigger);

		await user.click(screen.getByRole('menuitemradio', { name: '1x' }));

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledWith(1);
		await expectClosedWithFocusOn(trigger);
	});

	it('should change the speed, close the menu and return focus to the trigger when a speed is picked with the keyboard', async () => {
		const { onChange, user, trigger } = renderMenu();
		await user.click(trigger);

		screen.getByRole('menuitemradio', { name: '2x' }).focus();
		await user.keyboard('{Enter}');

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledWith(2);
		await expectClosedWithFocusOn(trigger);
	});

	it('should close the menu without changing the speed and return focus to the trigger on Escape', async () => {
		const { onChange, user, trigger } = renderMenu();
		await user.click(trigger);

		await user.keyboard('{Escape}');
		// ADS returns focus in an animation frame, and the test setup stubs them.
		act(() => (window.requestAnimationFrame as unknown as { flush: () => void }).flush());

		await expectClosedWithFocusOn(trigger);
		expect(onChange).not.toHaveBeenCalled();
	});

	it.each([
		{ isInsetFullscreen: true, colorModes: ['dark'] },
		{ isInsetFullscreen: false, colorModes: [] },
	])(
		'should give the menu the themes $colorModes when isInsetFullscreen is $isInsetFullscreen',
		({ isInsetFullscreen, colorModes }) => {
			jest.mocked(useIsInsetFullscreen).mockReturnValue(isInsetFullscreen);

			renderMenu();

			expect(
				jest.mocked(ThemeProvider).mock.calls.map(([props]) => props.defaultColorMode),
			).toEqual(colorModes);
		},
	);
});
