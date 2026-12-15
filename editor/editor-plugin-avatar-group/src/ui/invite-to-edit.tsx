/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { Fragment, type PropsWithChildren } from 'react';

import { css, jsx } from '@compiled/react';

import type { InviteToEditComponentProps } from '@atlaskit/editor-common/collab';
import ToolbarButton from '@atlaskit/editor-common/ui-menu/ToolbarButton';
import AddIcon from '@atlaskit/icon/core/add';
import { token } from '@atlaskit/tokens';

// @compiled/react rather than @atlaskit/css: the strict @atlaskit/css types do not accept a
// space token for minWidth.
const inviteTeamWrapperStyles = css({
	backgroundColor: token('color.background.neutral'),
	borderRadius: token('radius.full'),
	minWidth: token('space.400'),
	marginLeft: token('space.negative.050'),
});

const ID = (props: PropsWithChildren<object>) => <Fragment>{props.children}</Fragment>;

type InviteToEditButtonProps = PropsWithChildren<{
	Component?: React.ComponentType<React.PropsWithChildren<InviteToEditComponentProps>>;
	onClick?: React.MouseEventHandler;
	selected?: boolean;
	title: string;
}>;

export const InviteToEditButton = (props: InviteToEditButtonProps): JSX.Element | null => {
	const { Component, onClick, selected, title } = props;

	const iconBefore = React.useMemo(() => <AddIcon label={title} />, [title]);

	if (!Component && !onClick) {
		return null;
	}

	const Wrapper = Component ? Component : ID;

	return (
		<div css={inviteTeamWrapperStyles}>
			<Wrapper>
				<ToolbarButton
					aria-pressed={selected}
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
					className="invite-to-edit"
					onClick={onClick}
					selected={selected}
					title={title}
					titlePosition="bottom"
					iconBefore={iconBefore}
				/>
			</Wrapper>
		</div>
	);
};
