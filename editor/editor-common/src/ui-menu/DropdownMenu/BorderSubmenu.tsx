/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useRef } from 'react';

import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';

import { ArrowKeyNavigationProvider } from '../ArrowKeyNavigationProvider';
import { ArrowKeyNavigationType } from '../ArrowKeyNavigationProvider/types';

type Props = React.PropsWithChildren<{
	anchorRef: React.RefObject<HTMLDivElement>;
	isOpen: boolean;
	label: string;
	onClose: (event: KeyboardEvent) => void;
}>;

const surface = css({
	backgroundColor: token('elevation.surface.overlay'),
	borderRadius: token('radius.small'),
	boxShadow: token('elevation.shadow.overlay'),
	display: 'flex',
	paddingBlock: token('space.100'),
	paddingInline: token('space.100'),
});

export default function BorderSubmenu({
	anchorRef,
	children,
	isOpen,
	label,
	onClose,
}: Props): React.JSX.Element {
	const popoverRef = useRef<HTMLDivElement>(null);
	useAnchoredPopover({
		anchorRef,
		popoverRef,
		isOpen,
		placement: { axis: 'inline', edge: 'end', align: 'start' },
	});

	return (
		<Popover ref={popoverRef} mode="manual" isOpen={isOpen} role="menu" label={label}>
			<ArrowKeyNavigationProvider
				type={ArrowKeyNavigationType.MENU}
				disableArrowKeyNavigation={!isOpen}
				disableCloseOnArrowClick
				handleClose={onClose}
			>
				<div css={surface}>{children}</div>
			</ArrowKeyNavigationProvider>
		</Popover>
	);
}
