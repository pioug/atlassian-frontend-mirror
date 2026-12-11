import React from 'react';

import { render, screen } from '@testing-library/react';
import noop from 'lodash/noop';
import { IntlProvider } from 'react-intl';

import getAppearanceForAppType from '@atlaskit/avatar/get-appearance';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { Props } from '../../../components/SingleValue';
import { SingleValue } from '../../../components/SingleValue';
import { type Props as SizeableAvatarProps } from '../../../components/SizeableAvatar';
import { type Team, type Group } from '../../../types';

const data = {
	label: 'Jace Beleren',
	value: 'abc-123',
	data: {
		id: 'abc-123',
		name: 'Jace Beleren',
		publicName: 'jbeleren',
		avatarUrl: 'http://avatars.atlassian.com/jace.png',
		byline: 'teammate',
	},
};

const selectProps = {
	appearance: 'normal',
};

const defaultSingleValueProps = {
	children: null,
	hasValue: false,
	isMulti: false,
	isRtl: false,
	innerProps: noop as Props['innerProps'],
	getStyles: noop as Props['getStyles'],
	getClassNames: noop as Props['getClassNames'],
	setValue: noop,
	isDisabled: false,
	clearValue: noop,
	cx: noop as Props['cx'],
	getValue: noop as Props['getValue'],
	options: [],
	selectOption: noop,
	data: data as Props['data'],
	selectProps: selectProps as unknown as Props['selectProps'],
};

jest.mock('../../../components/SizeableAvatar', () => ({
	SizeableAvatar: (props: SizeableAvatarProps) => (
		<div>SizeableAvatar - {JSON.stringify(props)}</div>
	),
}));

jest.mock('../../../components/AvatarOrIcon', () => ({
	AvatarOrIcon: (props: any) => <div>AvatarOrIcon - {JSON.stringify(props)}</div>,
}));

jest.mock('@atlaskit/people-teams-ui-public/verified-team-icon/main', () => ({
	...jest.requireActual('@atlaskit/people-teams-ui-public/verified-team-icon/main'),
	VerifiedTeamIcon: () => <div>VerifiedTeamIcon</div>,
}));

jest.mock('@atlaskit/avatar/get-appearance', () => ({
	...jest.requireActual('@atlaskit/avatar/get-appearance'),
	__esModule: true,
	default: jest.fn(),
}));

describe('SingleValue', () => {
	it('should render SingleValue', async () => {
		render(<SingleValue {...defaultSingleValueProps} />);
		expect(
			await screen.findByText(
				'SizeableAvatar - {"src":"http://avatars.atlassian.com/jace.png","appearance":"normal","type":"person"}',
			),
		).toBeInTheDocument();

		await expect(document.body).toBeAccessible();
	});

	describe('platform-user-picker-truncate-verified-team-name', () => {
		beforeEach(() => {
			passGate('platform-user-picker-truncate-verified-team-name');
		});

		it('should render the truncating name element for a user without a verified icon', async () => {
			render(<SingleValue {...defaultSingleValueProps} />);

			expect(screen.getByTestId('user-picker-truncated-name')).toHaveTextContent('Jace Beleren');
			expect(screen.queryByText('VerifiedTeamIcon')).not.toBeInTheDocument();
			expect(screen.getByTestId('user-picker-truncated-name-elem-after')).toBeEmptyDOMElement();

			await expect(document.body).toBeAccessible();
		});

		it('should render the truncating name element for an unverified team', async () => {
			const team: Team = { name: 'team name', type: 'team', id: 'team-id', verified: false };
			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{ label: team.name, value: team.id, data: team }}
				/>,
			);

			expect(screen.getByTestId('user-picker-truncated-name')).toHaveTextContent('team name');
			expect(screen.queryByText('VerifiedTeamIcon')).not.toBeInTheDocument();
			expect(screen.getByTestId('user-picker-truncated-name-elem-after')).toBeEmptyDOMElement();

			await expect(document.body).toBeAccessible();
		});

		it('should keep the archived lozenge after the name for a disbanded unverified team', async () => {
			const team: Team = {
				name: 'team name',
				type: 'team',
				id: 'team-id',
				verified: false,
				state: 'DISBANDED',
			};
			render(
				<IntlProvider locale="en">
					<SingleValue
						{...defaultSingleValueProps}
						data={{ label: team.name, value: team.id, data: team }}
					/>
				</IntlProvider>,
			);

			expect(screen.getByTestId('user-picker-truncated-name')).toHaveTextContent('team name');
			expect(screen.getByTestId('user-picker-truncated-name-elem-after')).toHaveTextContent(
				'Archived',
			);

			await expect(document.body).toBeAccessible();
		});

		it('should render the truncating name element for a group with includeTeamsUpdates', async () => {
			const group: Group = { name: 'group name', type: 'group', id: 'group-id' };
			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						label: group.name,
						value: group.id,
						data: { ...group, includeTeamsUpdates: true },
					}}
				/>,
			);

			expect(screen.getByTestId('user-picker-truncated-name')).toHaveTextContent('group name');
			expect(screen.getByText('VerifiedTeamIcon')).toBeInTheDocument();
			expect(screen.getByTestId('user-picker-truncated-name-elem-after')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should render the truncating name element when shouldShowVerifiedIcon returns true', async () => {
			const shouldShowVerifiedIcon = jest.fn(() => true);
			render(
				<SingleValue
					{...defaultSingleValueProps}
					shouldShowVerifiedIcon={shouldShowVerifiedIcon}
				/>,
			);

			expect(shouldShowVerifiedIcon).toHaveBeenCalledTimes(1);

			expect(screen.getByTestId('user-picker-truncated-name')).toHaveTextContent('Jace Beleren');
			expect(screen.getByText('VerifiedTeamIcon')).toBeInTheDocument();
			expect(screen.getByTestId('user-picker-truncated-name-elem-after')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});
	});

	it('should render SizeableAvatar when the appearance is compact', async () => {
		render(
			<SingleValue
				{...defaultSingleValueProps}
				selectProps={{ appearance: 'compact' } as unknown as Props['selectProps']}
			/>,
		);
		expect(
			await screen.findByText(
				'SizeableAvatar - {"src":"http://avatars.atlassian.com/jace.png","appearance":"compact","type":"person"}',
			),
		).toBeInTheDocument();

		await expect(document.body).toBeAccessible();
	});

	describe('TeamValue', () => {
		const mockTeam: Team = {
			name: 'team name',
			type: 'team',
			id: 'team-id',
		};

		const renderTeamValue = (team: Team) =>
			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						label: team.name,
						value: team.id,
						data: team,
					}}
				/>,
			);

		it('should render team name', async () => {
			renderTeamValue(mockTeam);
			expect(screen.getByText('team name')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should render SizeableAvatar with team type', async () => {
			renderTeamValue({
				...mockTeam,
				avatarUrl: 'avatar-url',
			});

			expect(
				await screen.findByText(
					'SizeableAvatar - {"src":"avatar-url","appearance":"normal","type":"team"}',
				),
			).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should render verified team icon if team is verified', async () => {
			renderTeamValue({
				...mockTeam,
				verified: true,
			});

			expect(await screen.findByText('VerifiedTeamIcon')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should render the team name in a truncating element with the verified icon after it when platform-user-picker-truncate-verified-team-name is on', async () => {
			passGate('platform-user-picker-truncate-verified-team-name');
			renderTeamValue({
				...mockTeam,
				verified: true,
			});

			expect(screen.getByTestId('user-picker-truncated-name')).toHaveTextContent('team name');
			expect(screen.getByTestId('user-picker-truncated-name')).not.toHaveTextContent(
				'VerifiedTeamIcon',
			);
			expect(await screen.findByText('VerifiedTeamIcon')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should not render verified team icon if team is not verified', async () => {
			renderTeamValue({
				...mockTeam,
				verified: false,
			});
			expect(screen.queryByText('VerifiedTeamIcon')).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('archived team lozenge', () => {
		const renderWithIntl = (props: Partial<Props> = {}) =>
			render(
				<IntlProvider locale="en">
					<SingleValue {...defaultSingleValueProps} {...props} />
				</IntlProvider>,
			);

		it('should render Archived lozenge when team state is DISBANDED', async () => {
			const disbandedTeam: Team = {
				name: 'Archived Team',
				type: 'team',
				id: 'team-disbanded',
				state: 'DISBANDED',
			};

			renderWithIntl({
				data: {
					label: disbandedTeam.name,
					value: disbandedTeam.id,
					data: disbandedTeam,
				},
			});

			expect(screen.getByText('Archived')).toBeInTheDocument();
			await expect(document.body).toBeAccessible();
		});

		it('should not render Archived lozenge when team state is ACTIVE', async () => {
			const activeTeam: Team = {
				name: 'Active Team',
				type: 'team',
				id: 'team-active',
				state: 'ACTIVE',
			};

			renderWithIntl({
				data: {
					label: activeTeam.name,
					value: activeTeam.id,
					data: activeTeam,
				},
			});

			expect(screen.queryByText('Archived')).not.toBeInTheDocument();
			await expect(document.body).toBeAccessible();
		});

		it('should not render Archived lozenge for user (non-team) option', async () => {
			const user = {
				name: 'John Doe',
				type: 'user' as const,
				id: 'user-1',
			};

			renderWithIntl({
				data: {
					label: user.name,
					value: user.id,
					data: user,
				},
			});

			expect(screen.queryByText('Archived')).not.toBeInTheDocument();
			await expect(document.body).toBeAccessible();
		});
	});

	describe('GroupValue', () => {
		const mockGroup: Group = {
			name: 'group name',
			type: 'group' as const,
			id: 'group-id',
		};

		const renderGroupValue = (group: any, includeTeamsUpdates: boolean = false) =>
			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						label: group.name,
						value: group.id,
						data: {
							...group,
							includeTeamsUpdates,
						},
					}}
				/>,
			);

		it('should render verified icon for group when includeTeamsUpdates is true', async () => {
			renderGroupValue(mockGroup, true);

			expect(await screen.findByText('VerifiedTeamIcon')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should not render verified icon for group when includeTeamsUpdates is false', async () => {
			renderGroupValue(mockGroup, false);

			expect(screen.queryByText('VerifiedTeamIcon')).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('shouldShowVerifiedIcon', () => {
		const mockUser = {
			name: 'John Doe',
			type: 'user' as const,
			id: 'user-id',
		};

		it('should use shouldShowVerifiedIcon prop when provided', async () => {
			const shouldShowVerifiedIcon = jest.fn().mockReturnValue(true);

			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						label: mockUser.name,
						value: mockUser.id,
						data: mockUser,
					}}
					shouldShowVerifiedIcon={shouldShowVerifiedIcon}
				/>,
			);

			expect(shouldShowVerifiedIcon).toHaveBeenCalledWith(mockUser);
			expect(await screen.findByText('VerifiedTeamIcon')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should not render verified icon when shouldShowVerifiedIcon returns false', async () => {
			const shouldShowVerifiedIcon = jest.fn().mockReturnValue(false);

			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						label: mockUser.name,
						value: mockUser.id,
						data: mockUser,
					}}
					shouldShowVerifiedIcon={shouldShowVerifiedIcon}
				/>,
			);

			expect(shouldShowVerifiedIcon).toHaveBeenCalledWith(mockUser);
			expect(screen.queryByText('VerifiedTeamIcon')).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should prioritize shouldShowVerifiedIcon over default logic', async () => {
			const shouldShowVerifiedIcon = jest.fn().mockReturnValue(true);
			const mockTeam: Team = {
				name: 'team name',
				type: 'team',
				id: 'team-id',
				verified: false,
			};

			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						label: mockTeam.name,
						value: mockTeam.id,
						data: mockTeam,
					}}
					shouldShowVerifiedIcon={shouldShowVerifiedIcon}
				/>,
			);

			expect(shouldShowVerifiedIcon).toHaveBeenCalledWith(mockTeam);
			expect(await screen.findByText('VerifiedTeamIcon')).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('avatarAppearanceShape', () => {
		beforeEach(() => {
			jest.clearAllMocks();
		});

		it('should set avatarAppearanceShape', async () => {
			(getAppearanceForAppType as jest.Mock).mockReturnValue('hexagon');

			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						label: 'Jace Beleren',
						value: 'abc-123',
						data: {
							id: 'abc-123',
							name: 'Jace Beleren',
							avatarUrl: 'http://avatars.atlassian.com/jace.png',
							appType: 'agent',
						},
					}}
				/>,
			);

			expect(getAppearanceForAppType).toHaveBeenCalledWith('agent');
			expect(
				await screen.findByText(
					'SizeableAvatar - {"src":"http://avatars.atlassian.com/jace.png","appearance":"normal","type":"person","avatarAppearanceShape":"hexagon"}',
				),
			).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('icon support', () => {
		const mockIcon = <div data-testid="test-icon">Icon</div>;
		const iconAsString =
			'{"type":"div","key":null,"ref":null,"props":{"data-testid":"test-icon","children":"Icon"},"_owner":null,"_store":{}}';

		beforeEach(() => {
			jest.resetAllMocks();
		});

		it('should render AvatarOrIcon when icon is provided', async () => {
			const userWithIcon = {
				...data.data,
				icon: mockIcon,
			};

			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						...data,
						data: userWithIcon,
					}}
				/>,
			);

			expect(
				await screen.findByText(
					`AvatarOrIcon - {"icon":${iconAsString},"src":"http://avatars.atlassian.com/jace.png","appearance":"normal","type":"person"}`,
				),
			).toBeInTheDocument();
		});

		it('should render AvatarOrIcon with iconColor when both icon and iconColor are provided', async () => {
			const iconColor = '#FF0000';
			const userWithIconAndColor = {
				...data.data,
				icon: mockIcon,
				iconColor,
			};

			render(
				<SingleValue
					{...defaultSingleValueProps}
					data={{
						...data,
						data: userWithIconAndColor,
					}}
				/>,
			);

			expect(
				await screen.findByText(
					`AvatarOrIcon - {"icon":${iconAsString},"iconColor":"#FF0000","src":"http://avatars.atlassian.com/jace.png","appearance":"normal","type":"person"}`,
				),
			).toBeInTheDocument();
		});

		it('should render SizeableAvatar when no icon is provided', async () => {
			render(<SingleValue {...defaultSingleValueProps} />);

			expect(
				await screen.findByText(
					'SizeableAvatar - {"src":"http://avatars.atlassian.com/jace.png","appearance":"normal","type":"person"}',
				),
			).toBeInTheDocument();
		});
	});
});
