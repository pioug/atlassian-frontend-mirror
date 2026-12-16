/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type React from 'react';

import { css, jsx } from '@compiled/react';

import MenuGroup from '@atlaskit/menu/menu-group';
import Section from '@atlaskit/menu/section';
import { token } from '@atlaskit/tokens';

import { ArrowKeyNavigationProvider } from '../ArrowKeyNavigationProvider';
import type { MenuArrowKeyNavigationOptions } from '../ArrowKeyNavigationProvider/types';
import { ArrowKeyNavigationType } from '../ArrowKeyNavigationProvider/types';

const surface = css({
	minWidth: 185,
	paddingBlock: token('space.050'),
	color: token('color.text.subtle'),
	backgroundColor: token('elevation.surface.overlay'),
	borderRadius: token('radius.small'),
	boxShadow: token('elevation.shadow.overlay'),
	maxHeight: '90vh',
	overflow: 'auto',
});

type Props = React.PropsWithChildren<{
	onClose: () => void;
	disableArrowKeyNavigation: MenuArrowKeyNavigationOptions['disableArrowKeyNavigation'];
}>;

export default function TopLayerDropdownMenu({
	children,
	onClose,
	disableArrowKeyNavigation,
}: Props): React.JSX.Element {
	return (
		<ArrowKeyNavigationProvider
			type={ArrowKeyNavigationType.MENU}
			disableArrowKeyNavigation={disableArrowKeyNavigation}
			handleClose={onClose}
			closeOnTab
		>
			{/* The floating toolbar checks this marker before returning focus to the editor on Escape. */}
			<div css={surface} data-role="droplistContent">
				<MenuGroup>
					<Section>{children}</Section>
				</MenuGroup>
			</div>
		</ArrowKeyNavigationProvider>
	);
}
