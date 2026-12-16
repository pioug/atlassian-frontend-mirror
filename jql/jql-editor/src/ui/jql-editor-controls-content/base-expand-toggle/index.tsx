import React from 'react';

import Button from '@atlaskit/button/button';
import IconButton from '@atlaskit/button/icon/button';
import GrowDiagonalIcon from '@atlaskit/icon/core/grow-diagonal';
import ShrinkDiagonalIcon from '@atlaskit/icon/core/shrink-diagonal';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { ExpandToggleContainer } from './styled';

// Atlaskit doesn't provide a circle variation of the expand/collapse icons so we have to implement our own
const ExpandCircleIcon = ({ isDisabled }: { isDisabled?: boolean }) => (
	<GrowDiagonalIcon
		label={''}
		color={isDisabled ? token('color.icon.disabled') : token('color.icon')}
	/>
);

const CollapseCircleIcon = ({ isDisabled }: { isDisabled?: boolean }) => (
	<ShrinkDiagonalIcon
		label={''}
		color={isDisabled ? token('color.icon.disabled') : token('color.icon')}
	/>
);

type Props = {
	editorId: string;
	expanded: boolean;
	isDisabled?: boolean;
	isActionLabelEnabled?: boolean;
	label: string;
	onClick: () => void;
};

export const BaseExpandToggle = ({
	expanded,
	editorId,
	isDisabled,
	isActionLabelEnabled,
	label,
	onClick,
}: Props): React.JSX.Element => {
	let Icon;

	if (expanded) {
		Icon = CollapseCircleIcon;
	} else {
		Icon = ExpandCircleIcon;
	}

	return fg('platform-component-visual-refresh') ? (
		<IconButton
			appearance={'subtle'}
			spacing="compact"
			aria-expanded={expanded}
			aria-controls={editorId}
			aria-live={isActionLabelEnabled ? 'off' : undefined}
			label={label}
			isDisabled={isDisabled}
			onClick={onClick}
			icon={expanded ? ShrinkDiagonalIcon : GrowDiagonalIcon}
		/>
	) : (
		<ExpandToggleContainer>
			<Button
				appearance={'subtle'}
				aria-expanded={expanded}
				aria-controls={editorId}
				aria-live={isActionLabelEnabled ? 'off' : undefined}
				aria-label={label}
				isDisabled={isDisabled}
				spacing={'none'}
				onClick={onClick}
				iconBefore={<Icon isDisabled={isDisabled} />}
			/>
		</ExpandToggleContainer>
	);
};
