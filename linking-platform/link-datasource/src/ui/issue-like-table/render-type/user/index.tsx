/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { Fragment, useCallback, useMemo, useState } from 'react';

import { css, cssMap, jsx, styled } from '@compiled/react';
import { FormattedMessage, useIntl } from 'react-intl';

import AvatarGroup from '@atlaskit/avatar-group/avatar-group';
import type { AvatarProps } from '@atlaskit/avatar-group/types';
import Avatar from '@atlaskit/avatar/avatar';
import type { SizeType } from '@atlaskit/avatar/types';
import Badge from '@atlaskit/badge/badge';
import Button from '@atlaskit/button/default/button';
import ChevronDownIcon from '@atlaskit/icon/core/chevron-down';
import PeopleGroupIcon from '@atlaskit/icon/core/people-group';
import SearchIcon from '@atlaskit/icon/core/search';
import type { User } from '@atlaskit/linking-types/datasource';
import { CloseButton } from '@atlaskit/modal-dialog/close-button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Flex } from '@atlaskit/primitives/compiled/flex';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Text } from '@atlaskit/primitives/compiled/text';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';
import { WidthObserver } from '@atlaskit/width-detector/width-observer';

import { userTypeMessages } from './messages';

/** Collapse Assets People named chips into a count lozenge after this many values. */
export const PEOPLE_NAMED_CHIP_LIMIT = 20;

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
	peopleListCountStyles: {
		marginBlockEnd: token('space.100'),
	},
	peopleListSearchIconStyles: {
		paddingInlineStart: token('space.100'),
	},
	peopleCountLozenge: {
		display: 'inline-flex',
		alignItems: 'center',
		boxSizing: 'border-box',
		paddingTop: token('space.0'),
		paddingBottom: token('space.0'),
		paddingInline: token('space.050'),
		color: token('color.text'),
		backgroundColor: token('elevation.surface.raised'),
		borderWidth: token('border.width'),
		borderStyle: 'solid',
		borderColor: token('color.border'),
		borderRadius: token('radius.medium'),
		font: token('font.body'),
	},
	peopleListContainer: {
		maxHeight: '320px',
		overflowY: 'auto',
		marginBlockStart: token('space.200'),
		paddingInline: token('space.0'),
		paddingBlock: token('space.0'),
		borderBlockStartWidth: token('border.width'),
		borderBlockStartStyle: 'solid',
		borderBlockStartColor: token('color.border'),
		borderBlockEndWidth: token('border.width'),
		borderBlockEndStyle: 'solid',
		borderBlockEndColor: token('color.border'),
	},
	peopleListRow: {
		display: 'flex',
		alignItems: 'center',
		gap: token('space.100'),
		minHeight: token('space.400'),
		paddingInline: token('space.100'),
		listStyleType: 'none',
		borderBlockEndWidth: token('border.width'),
		borderBlockEndStyle: 'solid',
		borderBlockEndColor: token('color.border'),
		'&:hover': {
			backgroundColor: token('color.background.neutral.subtle.hovered'),
		},
	},
	peopleListEmpty: {
		paddingBlock: token('space.200'),
		paddingInline: token('space.100'),
		listStyleType: 'none',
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

// Height lives on a native span because Pressable xcss only accepts size tokens for height,
// while named chips use token('space.300').
const peopleCountLozengeInnerStyles = css({
	display: 'inline-flex',
	alignItems: 'center',
	gap: token('space.050'),
	height: token('space.300'),
	boxSizing: 'border-box',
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
	const { formatMessage } = useIntl();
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
		<PeopleGroupIcon
			color="currentColor"
			label={formatMessage(userTypeMessages.peopleGroupIconLabel)}
			testId={`${testId}--group-icon`}
		/>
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

const PeopleListRow = ({ testId, user }: { testId: string; user: UserProps }): JSX.Element => {
	const { formatMessage } = useIntl();
	const usePeopleGroupIcon = fg('assets_tempeh_lol_people_user') && isGroupIdentity(user);
	const displayName = user.displayName || (
		<FormattedMessage {...userTypeMessages.userDefaultdisplayNameValue} />
	);

	return (
		<li css={styles.peopleListRow} data-testid={testId}>
			{usePeopleGroupIcon ? (
				<PeopleGroupIcon
					color="currentColor"
					label={formatMessage(userTypeMessages.peopleGroupIconLabel)}
					testId={`${testId}--group-icon`}
				/>
			) : (
				<Avatar
					appearance="circle"
					size="small"
					src={user.avatarSource}
					testId={`${testId}--avatar`}
				/>
			)}
			<Text maxLines={1} size="medium">
				{displayName}
			</Text>
		</li>
	);
};

const PeopleCountLozenge = ({ users }: { users: UserProps[] }): JSX.Element => {
	const { formatMessage } = useIntl();
	const [isOpen, setIsOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState('');
	const countTestId = `${USER_TYPE_TEST_ID}--people-count`;

	const filteredUsers = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();
		if (!query) {
			return users.map((user, index) => ({ index, user }));
		}

		return users
			.map((user, index) => ({ index, user }))
			.filter(({ user }) => (user.displayName ?? '').toLowerCase().includes(query));
	}, [searchQuery, users]);

	const openModal = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		setIsOpen(true);
	}, []);

	const closeModal = useCallback(() => {
		setIsOpen(false);
		setSearchQuery('');
	}, []);

	return (
		<Fragment>
			<Tooltip content={<FormattedMessage {...userTypeMessages.peopleCountTooltip} />}>
				<Pressable
					xcss={styles.peopleCountLozenge}
					onClick={openModal}
					testId={countTestId}
					aria-haspopup="dialog"
				>
					<span css={peopleCountLozengeInnerStyles}>
						<Text maxLines={1} size="medium">
							<FormattedMessage {...userTypeMessages.peopleCountLabel} />
						</Text>
						<Badge max={false}>{users.length}</Badge>
						<ChevronDownIcon spacing="spacious" label="" size="small" />
					</span>
				</Pressable>
			</Tooltip>
			<ModalTransition>
				{isOpen && (
					<ModalDialog
						onClose={closeModal}
						testId={`${USER_TYPE_TEST_ID}--people-modal`}
						width="small"
					>
						<ModalHeader>
							<ModalTitle>
								<FormattedMessage {...userTypeMessages.peopleModalTitle} />
							</ModalTitle>
							<CloseButton onClick={closeModal} />
						</ModalHeader>
						<ModalBody>
							<Box xcss={styles.peopleListCountStyles}>
								<Text size="medium">
									<FormattedMessage
										{...userTypeMessages.peopleModalLinkedCount}
										values={{ count: users.length }}
									/>
								</Text>
							</Box>
							<Textfield
								testId={`${USER_TYPE_TEST_ID}--people-search`}
								aria-label={formatMessage(userTypeMessages.peopleModalSearchLabel)}
								placeholder={formatMessage(userTypeMessages.peopleModalSearchPlaceholder)}
								appearance="standard"
								isCompact
								value={searchQuery}
								onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
									setSearchQuery(event.currentTarget.value)
								}
								elemBeforeInput={
									<Box xcss={styles.peopleListSearchIconStyles}>
										<SearchIcon label="" />
									</Box>
								}
							/>
							<ul
								css={styles.peopleListContainer}
								data-testid={`${USER_TYPE_TEST_ID}--people-list`}
							>
								{filteredUsers.length === 0 ? (
									<li css={styles.peopleListEmpty}>
										<Text size="medium">
											<FormattedMessage {...userTypeMessages.peopleModalNoMatches} />
										</Text>
									</li>
								) : (
									filteredUsers.map(({ index, user }) => (
										<PeopleListRow
											key={user?.atlassianUserId || user?.displayName || index}
											testId={`${USER_TYPE_TEST_ID}-${index}`}
											user={user}
										/>
									))
								)}
							</ul>
						</ModalBody>
						<ModalFooter>
							<Flex justifyContent="end">
								<Button appearance="subtle" onClick={closeModal}>
									<FormattedMessage {...userTypeMessages.peopleModalClose} />
								</Button>
							</Flex>
						</ModalFooter>
					</ModalDialog>
				)}
			</ModalTransition>
		</Fragment>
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
		if (asLozenge && users.length > PEOPLE_NAMED_CHIP_LIMIT) {
			return <PeopleCountLozenge users={users} />;
		}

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
