/**
 * @jsxRuntime classic
 * @jsx jsx
 */
// Lets uplifted Tag and AvatarTag values own width motion without a competing Select wrapper.

import React from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
import { FormattedMessage } from 'react-intl';

import Avatar, { type AvatarPropTypes } from '@atlaskit/avatar/avatar';
import getAppearanceForAppType from '@atlaskit/avatar/get-appearance';
import PeopleIcon from '@atlaskit/icon/core/people-group';
import Lozenge from '@atlaskit/lozenge/new/lozenge';
import { VerifiedTeamIcon } from '@atlaskit/people-teams-ui-public/verified-team-icon/main';
import { expVal } from '@atlaskit/platform-feature-experiments/exp-val';
import { fg } from '@atlaskit/platform-feature-flags/fg';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Box } from '@atlaskit/primitives/box';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Inline } from '@atlaskit/primitives/inline';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { xcss } from '@atlaskit/primitives/xcss/xcss';
import { components } from '@atlaskit/react-select/components';
import type { OptionType } from '@atlaskit/select/types';
import type { MultiValueProps } from '@atlaskit/select/types';
import AvatarTag from '@atlaskit/tag/avatar-tag';
import { default as Tag } from '@atlaskit/tag/removable-tag';
import TeamAvatar, { type TeamAvatarProps } from '@atlaskit/teams-avatar/teams-avatar';
import { token } from '@atlaskit/tokens';

import type { Email } from '../types';
import { type Option, type UserPickerProps } from '../types';
import { AddOptionAvatar } from './AddOptionAvatar';
import { AvatarOrIcon } from './AvatarOrIcon';
import { getAvatarUrl } from './getAvatarUrl';
import { messages } from './i18n';
import { isEmail } from './isEmail';
import { isGroup } from './isGroup';
import { isTeam } from './isTeam';
import { MultiValueTagWrapper } from './MultiValueTagWrapper';
import { scrollToValue } from './scrollToValue';
import { SizeableAvatar } from './SizeableAvatar';
import { VALUE_CONTAINER_ATTRIBUTE } from './valueContainerAttribute';

const groupTagContainerOld = xcss({
	paddingLeft: 'space.025',
	marginTop: 'space.025',
});

const groupTagContainer = xcss({
	paddingLeft: 'space.050',
});

const groupAvatarStyles = xcss({
	display: 'inline-flex',
	paddingInlineStart: 'space.100',
	paddingInlineEnd: 'space.025',
});

const GroupTagAvatar = () => (
	<Box as="span" xcss={groupAvatarStyles}>
		<PeopleIcon color={token('color.icon.accent.gray')} label="" size="small" />
	</Box>
);

const archivedLozengeWrapper = xcss({
	display: 'flex',
	paddingLeft: 'space.050',
});

const iconStyle = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexShrink: 0,
	width: '20px',
	height: '20px',
});

const nameWrapper = css({
	font: token('font.body'),
	paddingLeft: token('space.050'),
});

type Props = MultiValueProps<OptionType> & {
	data: Option;
	innerProps: any;
	isFocused?: boolean;
	ref?: React.RefObject<HTMLDivElement>;
	removeProps: { id?: string; onClick: (e?: React.MouseEvent<HTMLDivElement>) => void };
	selectProps: UserPickerProps;
};

export class MultiValue extends React.Component<Props> {
	private containerRef: React.RefObject<HTMLDivElement>;
	constructor(props: Props) {
		super(props);
		this.containerRef = React.createRef<HTMLDivElement>();
	}

	componentDidUpdate(): void {
		const { isFocused } = this.props;
		if (
			isFocused &&
			this.containerRef.current &&
			this.containerRef.current.parentElement &&
			this.containerRef.current.parentElement.parentElement
		) {
			const scrollContainer = this.containerRef.current.closest<HTMLElement>(
				`[${VALUE_CONTAINER_ATTRIBUTE}]`,
			);
			if (scrollContainer) {
				scrollToValue(this.containerRef.current, scrollContainer);
			}
		}
	}

	shouldComponentUpdate(nextProps: Props): boolean {
		const { data: option, innerProps, isFocused } = this.props;
		const { data: nextOption, innerProps: nextInnerProps, isFocused: nextIsFocused } = nextProps;

		if (option == null || nextOption == null) {
			return option !== nextOption || innerProps !== nextInnerProps || isFocused !== nextIsFocused;
		}

		const { label, data } = option;
		const { label: nextLabel, data: nextData } = nextOption;

		// We can ignore onRemove here because it is an anonymous function
		// that will be recreated every time but with the same implementation.
		return (
			data !== nextData ||
			label !== nextLabel ||
			innerProps !== nextInnerProps ||
			isFocused !== nextIsFocused
		);
	}

	getElemBefore = (): React.JSX.Element => {
		const {
			data: { data },
		} = this.props;
		if (isEmail(data)) {
			// This element is a decorative icon and does not require a label
			return <AddOptionAvatar isLozenge isPendingAction={data.isPendingAction} />;
		}

		if (isGroup(data)) {
			return (
				<Box xcss={groupTagContainerOld}>
					<PeopleIcon
						color="currentColor"
						label="" // This element is a decorative icon and does not require a label
					/>
				</Box>
			);
		}

		if (data.icon) {
			return (
				<AvatarOrIcon
					appearance="multi"
					icon={data.icon}
					iconColor={data.iconColor}
					src={getAvatarUrl(data)}
					type={isTeam(data) ? 'team' : 'person'}
				/>
			);
		}
		// Fallback to original behavior
		return (
			<SizeableAvatar
				appearance="multi"
				src={getAvatarUrl(data)}
				type={isTeam(data) ? 'team' : 'person'}
				avatarAppearanceShape={
					!isTeam(data) &&
					data.appType === 'agent' &&
					expVal('platform_user_picker_agent_avatar_hexagon', 'isEnabled', false)
						? getAppearanceForAppType(data.appType)
						: undefined
				}
			/>
		);
	};

	getElemAfter = (): React.JSX.Element | null => {
		const {
			data: { data },
		} = this.props;
		const canShowArchivedLozenge = isTeam(data) && data?.state === 'DISBANDED';
		if ((isGroup(data) && data.includeTeamsUpdates) || (isTeam(data) && data.verified)) {
			return <VerifiedTeamIcon size={data.includeTeamsUpdates ? 'small' : 'medium'} />;
		}
		if (canShowArchivedLozenge) {
			return (
				<Box xcss={archivedLozengeWrapper}>
					<Lozenge appearance="neutral">
						<FormattedMessage {...messages.archivedLozenge} />
					</Lozenge>
				</Box>
			);
		}
		return null;
	};

	render(): React.JSX.Element {
		const { children, innerProps: _innerProps, removeProps, data: option, ...rest } = this.props;

		if (fg('platform-dst-lozenge-tag-badge-visual-uplifts')) {
			const { data, label } = option;
			const isTeamOption = isTeam(data);
			const isGroupOption = isGroup(data);
			const isEmailOption = isEmail(data);
			const avatarUrl = getAvatarUrl(data);
			const selectProps = this.props.selectProps as UserPickerProps;
			const isDisabled = Boolean(selectProps?.isDisabled);
			const canShowArchivedLozenge = isTeam(data) && data?.state === 'DISBANDED';
			const avatarProps = {
				src: avatarUrl,
				name: undefined,
			};
			const showAgentAvatar =
				data.appType === 'agent' &&
				expVal('platform_user_picker_agent_avatar_hexagon', 'isEnabled', false);
			const tagWrapperProps = {
				ref: this.containerRef,
				isCompact: selectProps?.appearance === 'compact',
				isFocused: Boolean(this.props.isFocused) && !isDisabled,
				isRounded:
					!isTeamOption && !isGroupOption && !isEmailOption && !data.icon && !showAgentAvatar,
			};

			const onBeforeRemoveAction = () => {
				removeProps.onClick({} as React.MouseEvent<HTMLDivElement>);
				return false;
			};

			// A11Y-55798: Select moves between values with the arrow keys and points
			// aria-activedescendant at the remove id, so the remove button is not a Tab stop of its
			// own. Only the focused value takes the id: Select keeps the last id after a removal or
			// a blur, and it must not resolve to another value.
			const removeButtonProps = fg('platform-user-picker-a11y-55798-single-tab-stop')
				? {
						removeButtonId: this.props.isFocused ? removeProps.id : undefined,
						isRemoveButtonTabbable: false,
					}
				: {};

			if (isEmailOption) {
				return (
					<MultiValueTagWrapper {...tagWrapperProps}>
						<Tag
							text={label}
							elemBefore={
								<AddOptionAvatar isLozenge isPendingAction={(data as Email).isPendingAction} />
							}
							isRemovable={!isDisabled}
							onBeforeRemoveAction={onBeforeRemoveAction}
							hasMargin={false}
							{...removeButtonProps}
						/>
					</MultiValueTagWrapper>
				);
			}

			if (isGroupOption) {
				const groupTagProps = {
					text: label,
					isRemovable: !isDisabled,
					onBeforeRemoveAction,
					hasMargin: false,
					...removeButtonProps,
				};
				return (
					<MultiValueTagWrapper {...tagWrapperProps}>
						{data.includeTeamsUpdates ? (
							<AvatarTag {...groupTagProps} type="other" avatar={GroupTagAvatar} isVerified />
						) : (
							<Tag
								{...groupTagProps}
								elemBefore={
									<Box xcss={groupTagContainer}>
										<PeopleIcon color="currentColor" label="" size="small" />
									</Box>
								}
							/>
						)}
					</MultiValueTagWrapper>
				);
			}

			if (data.icon) {
				return (
					<MultiValueTagWrapper {...tagWrapperProps}>
						<Tag
							text={label}
							elemBefore={
								<div css={iconStyle} style={{ color: data.iconColor }}>
									{data.icon}
								</div>
							}
							isRemovable={!isDisabled}
							hasMargin={false}
							onBeforeRemoveAction={onBeforeRemoveAction}
							{...removeButtonProps}
						/>
					</MultiValueTagWrapper>
				);
			}
			return (
				<MultiValueTagWrapper {...tagWrapperProps}>
					{isTeamOption ? (
						<React.Fragment>
							<AvatarTag
								type="other"
								text={label}
								isVerified={isTeamOption ? data.verified : undefined}
								isRemovable={!isDisabled}
								onBeforeRemoveAction={onBeforeRemoveAction}
								avatar={(props: AvatarPropTypes) => (
									// AvatarTag always supplies size="xxsmall", which is a valid
									// TeamAvatarSize; TeamAvatar does not support UNSAFE_xsmall.
									<TeamAvatar {...(props as TeamAvatarProps)} {...avatarProps} />
								)}
								hasMargin={false}
								{...removeButtonProps}
							/>
							{canShowArchivedLozenge ? (
								<Box xcss={archivedLozengeWrapper}>
									<Lozenge appearance="neutral">
										<FormattedMessage {...messages.archivedLozenge} />
									</Lozenge>
								</Box>
							) : null}
						</React.Fragment>
					) : (
						<AvatarTag
							type={showAgentAvatar ? 'agent' : 'user'}
							text={label}
							isRemovable={!isDisabled}
							onBeforeRemoveAction={onBeforeRemoveAction}
							avatar={(props: AvatarPropTypes) =>
								showAgentAvatar ? (
									<Avatar {...props} {...avatarProps} appearance="hexagon" hasInnerBorder />
								) : (
									<Avatar {...props} {...avatarProps} />
								)
							}
							hasMargin={false}
							{...removeButtonProps}
						/>
					)}
				</MultiValueTagWrapper>
			);
		}

		return (
			<components.MultiValue
				{...(rest as any)}
				data={option}
				removeProps={removeProps}
				innerProps={{ ref: this.containerRef }}
				cropWithEllipsis={false}
			>
				<Inline alignBlock="center">
					{this.getElemBefore()} <div css={nameWrapper}>{children}</div>
					{this.getElemAfter()}
				</Inline>
			</components.MultiValue>
		);
	}
}

// User Picker's uplifted values render Tag or AvatarTag, which own their width and truncation
// motion. This prevents React Select from wrapping them in a second competing motion element.
Object.defineProperty(MultiValue, Symbol.for('@atlaskit/tag/motion-capable'), { value: true });
