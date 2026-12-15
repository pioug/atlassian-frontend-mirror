import React, { Fragment } from 'react';

import type { AppearanceType, SizeType } from '@atlaskit/avatar/types';
import __noop from '@atlaskit/ds-lib/noop';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import AvatarGroup from '../../avatar-group';
import { type AvatarProps } from '../../types';

const generateData = ({
	avatarCount,
	href,
	onClick,
	disabledIndexes,
	label,
	borderColor,
}: {
	avatarCount: number;
	href?: string;
	onClick?: () => void;
	disabledIndexes?: number[];
	label?: string;
	borderColor?: string;
}) => {
	const data = [];
	for (let i = 0; i < avatarCount; i++) {
		data.push({
			name: `Name ${i}`,
			src: `#${i}`,
			size: 'medium' as SizeType,
			appearance: 'circle' as AppearanceType,
			isDisabled: disabledIndexes ? disabledIndexes.includes(i) : undefined,
			label: label ? `${label} ${i}` : undefined,
			href,
			onClick,
			borderColor,
		});
	}
	return data;
};

describe('<AvatarGroup />', () => {
	it('should override add clickable button beside the last overflowed avatar item', async () => {
		const user = userEvent.setup();
		const callback = jest.fn();
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 2 })}
				maxCount={1}
				// eslint-disable-next-line @repo/internal/react/no-unsafe-overrides
				overrides={{
					AvatarGroupItem: {
						render: (Component, props, index) =>
							index === 1 ? (
								<Fragment key={index}>
									<Component {...props} />
									<button type="button" onClick={callback} data-testid="custom-button">
										hello world
									</button>
								</Fragment>
							) : (
								<Component {...props} key={index} />
							),
					},
				}}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		await user.click(screen.getByTestId('custom-button'));

		expect(callback).toHaveBeenCalled();
	});

	it('should display a single avatar', () => {
		render(
			<AvatarGroup testId="test" appearance="stack" data={generateData({ avatarCount: 1 })} />,
		);

		expect(screen.getByTestId('test--avatar-0')).toBeInTheDocument();
	});

	it('should not render overflow menu trigger when none avatars have been overflowed', () => {
		render(
			<AvatarGroup testId="test" appearance="stack" data={generateData({ avatarCount: 1 })} />,
		);

		expect(screen.queryByTestId('test--overflow-menu--trigger')).not.toBeInTheDocument();
	});

	it('should render the second avatar', () => {
		render(
			<AvatarGroup testId="test" appearance="stack" data={generateData({ avatarCount: 2 })} />,
		);

		expect(screen.getByTestId('test--avatar-1')).toBeInTheDocument();
	});

	it('should render the third avatar', () => {
		render(
			<AvatarGroup testId="test" appearance="stack" data={generateData({ avatarCount: 3 })} />,
		);

		expect(screen.getByTestId('test--avatar-2')).toBeInTheDocument();
	});

	it('should render the overflow menu trigger showing there are three avatars that have been overflowed', () => {
		render(
			<AvatarGroup
				testId="test"
				appearance="stack"
				data={generateData({ avatarCount: 5 })}
				// While max count is 3 - 3 items will be moved into the overflow menu
				// because the third item will now be the trigger itself!
				maxCount={3}
			/>,
		);

		expect(screen.getByText('+3')).toBeInTheDocument();
	});

	it('should set href to overflowed avatar dropdown item', async () => {
		const user = userEvent.setup();
		render(
			<AvatarGroup
				testId="test"
				appearance="stack"
				data={[
					{
						name: 'Name 0',
						src: '#0',
						size: 'medium',
						appearance: 'circle',
						href: '#',
					},
					{
						name: 'Name 1',
						src: '#1',
						size: 'medium',
						appearance: 'circle',
						href: '#',
					},
				]}
				maxCount={1}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));

		expect(screen.getByTestId('test--avatar-group-item-1')).toHaveAttribute('href', '#');
	});

	it('should set accessible name for dropdown using provided `label', async () => {
		const user = userEvent.setup();
		const label = 'label';

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 5 })}
				// While max count is 4 - 2 items will be moved into the overflow menu
				// because the fourth item will now be the trigger itself!
				maxCount={4}
				label={label}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		const overflowMenuSection = screen.getByTestId(/--section$/);
		expect(overflowMenuSection).toHaveAccessibleName(label);
	});

	it('should set accessible name for avatar images when name prop is provided', async () => {
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 5 })}
				// While max count is 4 - 2 items will be moved into the overflow menu
				// because the fourth item will now be the trigger itself!
				maxCount={4}
			/>,
		);

		// there are should be 3 avatar and 1 dropdown trigger button
		const avatarImgList = screen.getAllByRole('img');
		expect(avatarImgList).toHaveLength(3);
		avatarImgList.forEach((element, i) => {
			expect(element).toHaveAccessibleName(`Name ${i}`);
		});
	});

	it('should set accessible name for buttons when label prop AND onClick are provided', async () => {
		render(
			<AvatarGroup
				testId="test"
				data={generateData({
					avatarCount: 5,
					onClick: __noop,
					label: 'Label',
				})}
				// While max count is 4 - 2 items will be moved into the overflow menu
				// because the fourth item will now be the trigger itself!
				maxCount={4}
			/>,
		);

		const avatarLabelList = screen.getAllByRole('button', { name: /Label / });

		// there should be 3 interactive avatars (and 1 dropdown trigger button,
		// which will not be selected with the above query)
		expect(avatarLabelList).toHaveLength(3);
	});

	it('should set accessible name of _anchors_ when label prop AND href are provided', async () => {
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 5, href: '#', label: 'Label' })}
				// While max count is 4 - 2 items will be moved into the overflow menu
				// because the fourth item will now be the trigger itself!
				maxCount={4}
			/>,
		);

		const avatarLabelList = screen.getAllByRole('link');
		// there are should be 3 avatar and 1 dropdown trigger button
		expect(avatarLabelList).toHaveLength(3);

		avatarLabelList.forEach((element, i) => {
			expect(element).toHaveAccessibleName(`Label ${i}`);
		});
	});

	it('should NOT set labels to dropdown avatar items', async () => {
		const user = userEvent.setup();
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 5 })}
				// While max count is 3 - 3 items will be moved into the overflow menu
				// because the third item will now be the trigger itself!
				maxCount={3}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		const overflowMenu = screen.getByTestId('test--overflow-menu');

		const avatarsWithLabel = screen.queryAllByLabelText('Name', {
			exact: false,
		});
		// One is the section that groups the overflow, two are the avatars
		expect(avatarsWithLabel).toHaveLength(3);

		const avatarsWithLabelInMenu = within(overflowMenu).queryAllByLabelText('Name', {
			exact: false,
		});
		expect(avatarsWithLabelInMenu).toHaveLength(0);
	});

	it('should ensure href is not set on the avatar inside the overflowed dropdown item', async () => {
		const user = userEvent.setup();
		render(
			<AvatarGroup
				testId="test"
				appearance="stack"
				data={generateData({ avatarCount: 2 })}
				maxCount={1}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));

		expect(screen.getByTestId('test--avatar-group-item-0--avatar')).not.toHaveAttribute('href');
	});

	it('should start overflow index from max count when passing index to override render function', async () => {
		const user = userEvent.setup();
		render(
			<AvatarGroup
				testId="test"
				appearance="stack"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				// eslint-disable-next-line @repo/internal/react/no-unsafe-overrides
				overrides={{
					AvatarGroupItem: {
						render: (_, __, index) => (
							<div key={index} data-testid="avatar-overflow" data-index={index}>
								hello world
							</div>
						),
					},
				}}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));

		expect(screen.getAllByTestId('avatar-overflow')[0]).toHaveAttribute('data-index', '2');
	});

	it('should use the same index for visible avatar when passing index to override render function', () => {
		render(
			<AvatarGroup
				testId="test"
				appearance="stack"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				// eslint-disable-next-line @repo/internal/react/no-unsafe-overrides
				overrides={{
					Avatar: {
						render: (_, __, index) => (
							<div key={index} data-testid="avatar" data-index={index}>
								hello world
							</div>
						),
					},
				}}
			/>,
		);

		expect(screen.getAllByTestId('avatar')[0]).toHaveAttribute('data-index', '0');
	});

	it('should open overflow dropdown if no override', async () => {
		const user = userEvent.setup();
		render(
			<AvatarGroup
				testId="test"
				appearance="stack"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
			/>,
		);

		expect(screen.queryByTestId('test--overflow-menu')).not.toBeInTheDocument();

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));

		expect(screen.getByTestId('test--overflow-menu')).toBeInTheDocument();
		expect(screen.getByTestId('test--avatar-group-item-2')).toBeInTheDocument();
		expect(screen.getByTestId('test--avatar-group-item-3')).toBeInTheDocument();
	});

	it('should open overflow dropdown if MoreIndicator has override', async () => {
		const user = userEvent.setup();
		render(
			<AvatarGroup
				testId="test"
				appearance="stack"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				// eslint-disable-next-line @repo/internal/react/no-unsafe-overrides
				overrides={{
					MoreIndicator: {
						render: (
							_,
							{ borderColor, isActive, buttonProps, testId, moreIndicatorLabel, ...props },
						) => (
							<button
								type="button"
								{...buttonProps}
								{...props}
								data-testid={testId}
								aria-label={moreIndicatorLabel}
							>
								Test MoreIndicator
							</button>
						),
					},
				}}
			/>,
		);

		expect(screen.queryByTestId('test--overflow-menu')).not.toBeInTheDocument();

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));

		expect(screen.getByTestId('test--overflow-menu')).toBeInTheDocument();
		expect(screen.getByTestId('test--avatar-group-item-2')).toBeInTheDocument();
		expect(screen.getByTestId('test--avatar-group-item-3')).toBeInTheDocument();
	});

	it('should pass the index of the avatar when onAvatarClicked is fired from the more menu', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				onAvatarClick={onClick}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		await user.click(screen.getByTestId('test--avatar-group-item-3--avatar--inner'));

		expect(onClick).toHaveBeenCalledWith(expect.anything(), undefined, 3);
	});

	it('onClick handlers provided via showMoreButtonProps should still open the dropdown', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				showMoreButtonProps={{
					onClick,
				}}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));

		expect(screen.getByTestId('test--avatar-group-item-3--avatar--inner')).toBeInTheDocument();
		expect(onClick).toHaveBeenCalled();
	});

	it('onMoreClick should not open the dropdown', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				onMoreClick={onClick}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));

		expect(
			screen.queryByTestId('test--avatar-group-item-3--avatar--inner'),
		).not.toBeInTheDocument();
		expect(onClick).toHaveBeenCalled();
	});

	describe('overflow removal with motion uplift', () => {
		afterEach(() => jest.useRealTimers());

		it.each(['custom', 'popup', 'top-layer'] as const)(
			'handles %s overflow when the group shrinks',
			(overflowType) => {
				(overflowType === 'top-layer' ? passGate : failGate)('platform-dst-top-layer');
				jest.useFakeTimers();

				const data = generateData({ avatarCount: 8 });
				const onMoreClick = jest.fn();
				const renderGroup = (avatars: AvatarProps[]) => (
					<AvatarGroup
						testId="test"
						appearance="stack"
						maxCount={4}
						data={avatars}
						isTooltipDisabled
						onMoreClick={overflowType === 'custom' ? onMoreClick : undefined}
						// eslint-disable-next-line @repo/internal/react/no-unsafe-overrides
						overrides={
							overflowType === 'custom'
								? {
										MoreIndicator: {
											render: (_, { onClick, testId, count }) => (
												<button type="button" onClick={onClick} data-testid={testId}>
													{count} more people
												</button>
											),
										},
									}
								: undefined
						}
					/>
				);
				const { rerender } = render(renderGroup(data));
				expect(screen.getByTestId('test--overflow-menu--trigger')).toBeInTheDocument();
				if (overflowType === 'custom') {
					act(() => screen.getByTestId('test--overflow-menu--trigger').click());
					expect(onMoreClick).toHaveBeenCalledTimes(1);
				}

				// Expiry can remove all agents together, leaving only the current person.
				rerender(renderGroup(data.slice(0, 1)));
				act(() => jest.runAllTimers());

				expect(screen.queryByTestId('test--overflow-menu--trigger')).not.toBeInTheDocument();
				expect(
					within(screen.getByTestId('test--avatar-group')).getAllByRole('listitem'),
				).toHaveLength(1);
			},
		);
	});

	it('should pass the index of the avatar when onAvatarClicked is fired', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		render(
			<AvatarGroup
				testId="test"
				data={[
					{
						name: 'Name 0',
						src: '#0',
						size: 'medium' as SizeType,
						appearance: 'circle' as AppearanceType,
					},
				]}
				onAvatarClick={onClick}
			/>,
		);

		await user.click(screen.getByTestId('test--avatar-0--inner'));

		expect(onClick).toHaveBeenCalledWith(expect.anything(), expect.anything(), 0);
	});

	it('should pass the index of the avatar when is fired', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		render(
			<AvatarGroup
				testId="test"
				data={[
					{
						name: 'Name 0',
						src: '#0',
						size: 'medium',
						appearance: 'circle',
						onClick,
					},
				]}
			/>,
		);

		await user.click(screen.getByTestId('test--avatar-0--inner'));

		expect(onClick).toHaveBeenCalledWith(expect.anything(), expect.anything(), 0);
	});

	it('should call onClick provided with avatar data on anchor elements in avatar group popup', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		const onAvatarClick = jest.fn();

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4, href: '#', onClick })}
				maxCount={3}
				onAvatarClick={onAvatarClick}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		await user.click(screen.getByTestId('test--avatar-group-item-3--avatar--inner'));

		// onClick should take precedence over onAvatarClick
		expect(onClick).toHaveBeenCalled();
		expect(onAvatarClick).not.toHaveBeenCalled();
	});

	it('should call onClick provided with avatar data on button elements in avatar group popup', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		const onAvatarClick = jest.fn();

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4, onClick })}
				maxCount={3}
				onAvatarClick={onAvatarClick}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		await user.click(screen.getByTestId('test--avatar-group-item-3--avatar--inner'));

		// onClick should take precedence over onAvatarClick
		expect(onClick).toHaveBeenCalled();
		expect(onAvatarClick).not.toHaveBeenCalled();
	});

	it('should call onAvatarClick on href elements in avatar group popup if onClick is not provided', async () => {
		const user = userEvent.setup();
		const onAvatarClick = jest.fn();

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4, href: '#' })}
				maxCount={3}
				onAvatarClick={onAvatarClick}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		await user.click(screen.getByTestId('test--avatar-group-item-3--avatar--inner'));

		expect(onAvatarClick).toHaveBeenCalled();
	});

	it('should call onAvatarClick on button elements in avatar group popup if onClick is not provided', async () => {
		const user = userEvent.setup();
		const onAvatarClick = jest.fn();

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				onAvatarClick={onAvatarClick}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		await user.click(screen.getByTestId('test--avatar-group-item-3--avatar--inner'));

		expect(onAvatarClick).toHaveBeenCalled();
	});

	it('container should be marked as unordered list', () => {
		const onAvatarClick = jest.fn();

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
				onAvatarClick={onAvatarClick}
			/>,
		);

		const container = screen.getByTestId('test--avatar-group');

		expect(container!.tagName).toBe('UL');
	});

	it('avatar items should be marked as list items', () => {
		const onAvatarClick = jest.fn();

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 3 })}
				maxCount={3}
				onAvatarClick={onAvatarClick}
			/>,
		);

		const container = screen.getByTestId('test--avatar-group');
		expect(container).toBeInTheDocument();

		const avatarsWithLabel = within(container).queryAllByRole('listitem');
		expect(avatarsWithLabel).toHaveLength(3);
	});

	it('should set received label as aria-label of avatar group list', () => {
		const onAvatarClick = jest.fn();

		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 3 })}
				maxCount={3}
				label="Contributors"
				onAvatarClick={onAvatarClick}
			/>,
		);

		const container = screen.getByTestId('test--avatar-group');
		expect(container).toHaveAttribute('aria-label', 'Contributors');
	});

	it('should not be wrapped into the Tooltip when disabled', () => {
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 3, disabledIndexes: [1] })}
				maxCount={3}
			/>,
		);

		const [firstAvatar, secondAvatar, thirdAvatar] = [
			screen.queryByTestId('test--tooltip-0--container'),
			screen.queryByTestId('test--tooltip-1--container'),
			screen.queryByTestId('test--tooltip-2--container'),
		];

		expect(firstAvatar).not.toBeNull();
		expect(secondAvatar).toBeNull();
		expect(thirdAvatar).not.toBeNull();
	});
});

describe('size prop type constraints', () => {
	it('should accept a supported size and render the more indicator', () => {
		render(
			<AvatarGroup
				testId="test"
				size="small"
				data={generateData({ avatarCount: 4 })}
				maxCount={3}
			/>,
		);

		// The more indicator (+N) renders at supported sizes.
		expect(screen.getByTestId('test--overflow-menu--trigger')).toBeInTheDocument();
	});

	it('should reject the avatar-only 16px and 20px sizes at the type level', () => {
		// AvatarGroupSize excludes `xxsmall` (16px), legacy `xsmall`, and
		// `UNSAFE_xsmall` (20px) because the
		// more indicator cannot be shown accessibly at those sizes. These `@ts-expect-error`s
		// fail the build if any of these sizes are ever (re)allowed on AvatarGroup.
		render(
			// @ts-expect-error - "xxsmall" is not a valid AvatarGroupSize
			<AvatarGroup testId="xxsmall" size="xxsmall" data={generateData({ avatarCount: 2 })} />,
		);
		render(
			// @ts-expect-error - "xsmall" is not a valid AvatarGroupSize
			<AvatarGroup testId="xsmall" size="xsmall" data={generateData({ avatarCount: 2 })} />,
		);
		render(
			// @ts-expect-error - "UNSAFE_xsmall" is not a valid AvatarGroupSize
			<AvatarGroup testId="unsafe" size="UNSAFE_xsmall" data={generateData({ avatarCount: 2 })} />,
		);
	});
});

describe('UNSAFE_isUpdatedGeometry', () => {
	const data: Array<AvatarProps> = [
		{ name: 'Human', appearance: 'circle' },
		{ name: 'Agent', appearance: 'hexagon' },
	];
	const TestAvatar = (props: AvatarProps) => (
		<div data-testid={props.testId} data-agent-avatar-v2={props.UNSAFE_isUpdatedGeometry} />
	);

	it('should forward the group value to visible avatars', () => {
		render(
			<AvatarGroup
				testId="test"
				size="medium"
				data={data}
				avatar={TestAvatar}
				UNSAFE_isUpdatedGeometry
			/>,
		);

		expect(screen.getByTestId('test--avatar-0')).toHaveAttribute('data-agent-avatar-v2', 'true');
		expect(screen.getByTestId('test--avatar-1')).toHaveAttribute('data-agent-avatar-v2', 'true');
	});

	it('should let a defined group value override item data', () => {
		render(
			<AvatarGroup
				testId="test"
				size="small"
				avatar={TestAvatar}
				data={[
					{
						name: 'Agent',
						appearance: 'hexagon',
						UNSAFE_isUpdatedGeometry: false,
					},
				]}
				UNSAFE_isUpdatedGeometry
			/>,
		);

		const avatar = screen.getByTestId('test--avatar-0');
		expect(avatar).toHaveAttribute('data-agent-avatar-v2', 'true');
	});

	it('should preserve item data when the group value is undefined', () => {
		render(
			<AvatarGroup
				testId="test"
				size="small"
				avatar={TestAvatar}
				data={[
					{
						name: 'Agent',
						appearance: 'hexagon',
						UNSAFE_isUpdatedGeometry: true,
					},
				]}
			/>,
		);

		const avatar = screen.getByTestId('test--avatar-0');
		expect(avatar).toHaveAttribute('data-agent-avatar-v2', 'true');
	});

	describe.each([
		{ gateState: 'on', mockGate: passGate },
		{ gateState: 'off', mockGate: failGate },
	])(
		'platform-dst-top-layer is $gateState: avatar group overflow implementations',
		({ mockGate }) => {
			it('should forward UNSAFE_isUpdatedGeometry to overflow avatars', async () => {
				mockGate('platform-dst-top-layer');

				const user = userEvent.setup();
				render(
					<AvatarGroup
						testId="test"
						size="medium"
						data={data}
						maxCount={1}
						UNSAFE_isUpdatedGeometry
						// eslint-disable-next-line @repo/internal/react/no-unsafe-overrides
						overrides={{
							AvatarGroupItem: {
								render: (_Component, props, index) => (
									<div
										key={index}
										data-testid={`overflow-avatar-${index}`}
										data-agent-avatar-v2={props.avatar.UNSAFE_isUpdatedGeometry}
									/>
								),
							},
						}}
					/>,
				);

				await user.click(screen.getByTestId('test--overflow-menu--trigger'));

				expect(screen.getByTestId('overflow-avatar-1')).toHaveAttribute(
					'data-agent-avatar-v2',
					'true',
				);
			});
		},
	);
});

describe('Accessibility', () => {
	// FIXME: Jest 29 upgrade - this test suite is failing when running with flag IS_REACT_18
	it('Avatar Group items inside more should have role equal to button and get focus', async () => {
		// The legacy popup overflow: its items are buttons. The top-layer overflow is a menu.
		failGate('platform-dst-top-layer');
		const user = userEvent.setup();
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 7, disabledIndexes: [1] })}
				maxCount={3}
			/>,
		);

		await user.click(screen.getByTestId('test--overflow-menu--trigger'));
		const moreMenuContainer = screen.getByTestId('test--overflow-menu');
		moreMenuContainer.focus();

		const moreMenuItemOne = screen.getByRole('button', {
			name: 'Name 2',
		});

		await act(async () => {
			await user.tab();
		});
		expect(moreMenuContainer).toBeInTheDocument();
		expect(moreMenuItemOne).toBeInTheDocument();
		expect(moreMenuItemOne).toHaveFocus();
	});

	it('should set received moreLabel as aria-label of more indicator', () => {
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 5 })}
				maxCount={3}
				moreIndicatorLabel="Show more people"
			/>,
		);
		const moreIndicator = screen.getByTestId('test--overflow-menu--trigger');
		expect(moreIndicator).toHaveAttribute('aria-label', 'Show more people');
	});

	it('should use default format for aria-label when no moreLabel is provided', () => {
		render(<AvatarGroup testId="test" data={generateData({ avatarCount: 5 })} maxCount={3} />);
		const moreIndicator = screen.getByTestId('test--overflow-menu--trigger');
		expect(moreIndicator).toHaveAttribute('aria-label', '3 more people');
	});

	it('should use aria-label from showMoreButtonProps when provided', () => {
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 5 })}
				maxCount={3}
				showMoreButtonProps={{ 'aria-label': 'Custom more label' }}
			/>,
		);
		const moreIndicator = screen.getByTestId('test--overflow-menu--trigger');
		expect(moreIndicator).toHaveAttribute('aria-label', 'Custom more label');
	});

	it('should prioritize moreIndicatorLabel over aria-label in showMoreButtonProps', () => {
		render(
			<AvatarGroup
				testId="test"
				data={generateData({ avatarCount: 5 })}
				maxCount={3}
				moreIndicatorLabel="Priority label"
				showMoreButtonProps={{ 'aria-label': 'Should not be used' }}
			/>,
		);
		const moreIndicator = screen.getByTestId('test--overflow-menu--trigger');
		expect(moreIndicator).toHaveAttribute('aria-label', 'Priority label');
	});
});

describe('Custom avatar component', () => {
	it('should render custom avatar component in the overflow menu items', async () => {
		const CustomAvatar = (props: AvatarProps) => (
			<div data-testid={props.testId} data-custom-avatar="true">
				Custom
			</div>
		);

		const user = userEvent.setup();
		render(
			<AvatarGroup testId="test" avatar={CustomAvatar} data={generateData({ avatarCount: 8 })} />,
		);

		// Open the overflow menu
		const trigger = screen.getByTestId('test--overflow-menu--trigger');
		await user.click(trigger);

		// The avatar inside the overflow dropdown item should be rendered with the custom component
		const overflowAvatar = screen.getByTestId('test--avatar-group-item-4--avatar');
		expect(overflowAvatar).toHaveAttribute('data-custom-avatar', 'true');
	});
});

describe('window keydown listener cleanup', () => {
	it('should remove window keydown listeners on blur, open, close, and unmount without leaking', async () => {
		failGate('platform-dst-top-layer');
		const user = userEvent.setup();
		const activeKeydownListeners = new Set<EventListenerOrEventListenerObject>();
		const origAdd = window.addEventListener.bind(window);
		const origRemove = window.removeEventListener.bind(window);

		const addSpy = jest
			.spyOn(window, 'addEventListener')
			.mockImplementation((type, listener, options) => {
				if (type === 'keydown' && listener) {
					activeKeydownListeners.add(listener);
				}
				return origAdd(type, listener, options);
			});
		const removeSpy = jest
			.spyOn(window, 'removeEventListener')
			.mockImplementation((type, listener, options) => {
				if (type === 'keydown' && listener) {
					activeKeydownListeners.delete(listener);
				}
				return origRemove(type, listener, options);
			});

		try {
			const { unmount, rerender } = render(
				<AvatarGroup
					testId="test"
					data={generateData({ avatarCount: 8, onClick: __noop })}
					maxCount={4}
					// eslint-disable-next-line @repo/internal/react/no-unsafe-overrides
					overrides={{
						MoreIndicator: {
							render: (Component, props) => {
								const { onFocus, onBlur, ...rest } = props as typeof props & {
									onFocus?: React.FocusEventHandler<HTMLElement>;
									onBlur?: React.FocusEventHandler<HTMLElement>;
								};
								return (
									<Component {...rest} buttonProps={{ ...rest.buttonProps, onFocus, onBlur }} />
								);
							},
						},
					}}
				/>,
			);

			const trigger = screen.getByTestId('test--overflow-menu--trigger');

			// Focusing trigger binds openOnKeyDown on window
			act(() => {
				trigger.focus();
			});
			expect(activeKeydownListeners.size).toBe(1);

			// Blurring trigger unbinds openOnKeyDown cleanly (previously called bind() again)
			act(() => {
				trigger.blur();
			});
			expect(activeKeydownListeners.size).toBe(0);

			// Clicking trigger opens overflow menu & mounts FocusManager (binding window keydown)
			await user.click(trigger);
			expect(activeKeydownListeners.size).toBeGreaterThan(0);

			// Unmounting while open removes all window keydown listeners (FocusManager + Popup)
			rerender(<div />);
			unmount();
			expect(activeKeydownListeners.size).toBe(0);
		} finally {
			addSpy.mockRestore();
			removeSpy.mockRestore();
		}
	});

	it('should preserve overflow menu arrow-key navigation under React.StrictMode and clean up on unmount', async () => {
		failGate('platform-dst-top-layer');
		const user = userEvent.setup();
		const activeKeydownListeners = new Set<EventListenerOrEventListenerObject>();
		const originalAdd = window.addEventListener.bind(window);
		const originalRemove = window.removeEventListener.bind(window);
		const addSpy = jest
			.spyOn(window, 'addEventListener')
			.mockImplementation((type, listener, opts) => {
				if (type === 'keydown' && listener) {
					activeKeydownListeners.add(listener);
				}
				return originalAdd(type, listener, opts);
			});
		const removeSpy = jest
			.spyOn(window, 'removeEventListener')
			.mockImplementation((type, listener, opts) => {
				if (type === 'keydown' && listener) {
					activeKeydownListeners.delete(listener);
				}
				return originalRemove(type, listener, opts);
			});

		try {
			const { unmount } = render(
				<React.StrictMode>
					<AvatarGroup
						testId="strict"
						data={generateData({ avatarCount: 6, onClick: __noop })}
						maxCount={3}
						shouldPopupRenderToParent
					/>
				</React.StrictMode>,
			);

			const trigger = screen.getByTestId('strict--overflow-menu--trigger');
			await user.click(trigger);
			expect(activeKeydownListeners.size).toBeGreaterThan(0);

			const firstItem = screen.getByTestId('strict--avatar-group-item-2');
			const secondItem = screen.getByTestId('strict--avatar-group-item-3');

			act(() => {
				firstItem.focus();
			});
			expect(firstItem).toHaveFocus();

			await user.keyboard('{ArrowDown}');
			expect(secondItem).toHaveFocus();

			unmount();
			expect(activeKeydownListeners.size).toBe(0);
		} finally {
			addSpy.mockRestore();
			removeSpy.mockRestore();
		}
	});
});
