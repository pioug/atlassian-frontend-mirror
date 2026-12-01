/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import { css, cssMap, jsx, styled } from '@compiled/react';
import { FormattedMessage } from 'react-intl';

import AvatarGroup from '@atlaskit/avatar-group/avatar-group';
import type { AvatarProps } from '@atlaskit/avatar-group/types';
import Avatar from '@atlaskit/avatar/avatar';
import type { SizeType } from '@atlaskit/avatar/types';
import PeopleGroupIcon from '@atlaskit/icon/core/people-group';
import type { User } from '@atlaskit/linking-types/datasource';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';
import { WidthObserver } from '@atlaskit/width-detector/width-observer';

import { userTypeMessages } from './messages';

const styles = cssMap({
	userWrapperStyles: {
		display: 'flex',
		alignItems: 'center',
		font: token('font.body'),
		minWidth: '0px',
	},
	usersListStyles: {
		display: 'flex',
		flexWrap: 'wrap',
		alignItems: 'center',
		gap: token('space.050'),
		minWidth: '0px',
	},
	avatarWrapperStyles: {
		marginRight: token('space.100'),
	},
	widthObserverWrapperStyles: {
		position: 'relative',
	},
});

const labelWrapperStyles = css({
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
	overflow: 'hidden',
});

// Native span so the pill shrink-wraps. Box + display:flex stretches to the cell
// width, which hides the chip outline (object-view uses inline-flex for the same reason).
const lozengeChipStyles = css({
	display: 'inline-flex',
	alignItems: 'center',
	boxSizing: 'border-box',
	minWidth: '0px',
	maxWidth: '100%',
	height: token('space.300'),
	gap: token('space.050'),
	paddingInline: token('space.050'),
	color: token('color.text'),
	backgroundColor: token('elevation.surface'),
	borderWidth: token('border.width'),
	borderStyle: 'solid',
	borderColor: token('color.border'),
	borderRadius: token('radius.medium'),
	font: token('font.body'),
});

const lozengeAvatarWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	flexShrink: 0,
});

// eslint-disable-next-line @atlaskit/ui-styling-standard/no-styled -- To migrate as part of go/ui-styling-standard
const AvatarGroupWrapperStyles = styled.div({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	ul: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
		paddingLeft: '0px !important',
	},
});

export interface UserProps extends User {
	avatarSize?: SizeType;
	children?: React.ReactElement;
	testId?: string;
	type?: 'user' | 'group' | 'team';
}

const isGroupIdentity = (user?: UserProps): boolean => {
	if (user?.type === 'group') {
		return true;
	}

	const identityHint = user?.displayName ?? '';
	return identityHint.startsWith('ari:') && identityHint.includes(':identity::group/');
};

const getMaxUserCount = (_userCount: number, availableWidth: number) => {
	if (availableWidth <= 28) {
		// If width is less than or equal to 28px, we should only display the user count
		return 1;
	}

	const defaultMaxCount = 5;
	const usersNumFitToAvailableWidth = Math.ceil((availableWidth - 28) / 20);

	return usersNumFitToAvailableWidth > defaultMaxCount
		? defaultMaxCount
		: usersNumFitToAvailableWidth;
};

export const USER_TYPE_TEST_ID = 'link-datasource-render-type--user';

const UserChip = ({
	asLozenge = false,
	user,
}: {
	asLozenge?: boolean;
	user?: UserProps;
}): JSX.Element => {
	const {
		avatarSource,
		avatarSize = 'small',
		displayName,
		testId = USER_TYPE_TEST_ID,
		children,
	} = user || {};

	const usePeopleGroupIcon = asLozenge && isGroupIdentity(user);
	const chipAvatarSize = asLozenge ? 'xxsmall' : avatarSize || 'small';
	const chipIcon = usePeopleGroupIcon ? (
		<PeopleGroupIcon color="currentColor" label="" testId={`${testId}--group-icon`} />
	) : (
		<Avatar
			appearance="circle"
			size={chipAvatarSize}
			src={avatarSource}
			testId={`${testId}--avatar`}
		/>
	);
	const chipLabel = (
		<span css={labelWrapperStyles}>
			{children || displayName || (
				<FormattedMessage {...userTypeMessages.userDefaultdisplayNameValue} />
			)}
		</span>
	);

	if (asLozenge) {
		return (
			<span css={lozengeChipStyles} data-testid={testId} data-lozenge="true">
				<span css={lozengeAvatarWrapperStyles}>{chipIcon}</span>
				{chipLabel}
			</span>
		);
	}

	return (
		<Box xcss={styles.userWrapperStyles} testId={testId}>
			<Box xcss={styles.avatarWrapperStyles}>{chipIcon}</Box>
			{chipLabel}
		</Box>
	);
};

const UserType = ({
	showNamedChips: expandPeopleChips = false,
	users,
}: {
	showNamedChips?: boolean;
	users: UserProps[];
}): JSX.Element => {
	const [width, setWidth] = useState<number | null>(null);
	const asLozenge = fg('assets_tempeh_lol_people_user') && expandPeopleChips;
	// Single non-People values stay avatar + name. People columns render pill lozenges.
	const showNamedChips = users.length === 1 || asLozenge;

	if (showNamedChips && users.length > 0) {
		if (users.length === 1) {
			return <UserChip asLozenge={asLozenge} user={users[0] || {}} />;
		}

		return (
			<Box xcss={styles.usersListStyles} testId={USER_TYPE_TEST_ID}>
				{users.map((user, index) => (
					<UserChip
						key={user?.atlassianUserId || user?.displayName || index}
						asLozenge={asLozenge}
						user={{
							...user,
							testId: `${USER_TYPE_TEST_ID}-${index}`,
						}}
					/>
				))}
			</Box>
		);
	}

	const maxCount = width !== null ? getMaxUserCount(users.length, width) : 5;

	type UserPropsWithDisplayName = Omit<UserProps, 'displayName'> &
		Required<Pick<UserProps, 'displayName'>>;

	const data: AvatarProps[] = users
		.filter((user: UserProps): user is UserPropsWithDisplayName => !!user.displayName)
		.map(({ atlassianUserId, displayName, avatarSource, testId }) => ({
			key: atlassianUserId,
			name: displayName,
			src: avatarSource,
			testId: `${testId}--avatar`,
		}));

	return (
		<AvatarGroupWrapperStyles>
			<Box xcss={styles.widthObserverWrapperStyles}>
				<WidthObserver setWidth={setWidth} />
			</Box>
			<AvatarGroup
				data={data}
				maxCount={maxCount}
				size="small"
				isTooltipDisabled={true}
				testId={USER_TYPE_TEST_ID}
			></AvatarGroup>
		</AvatarGroupWrapperStyles>
	);
};

export default UserType;
