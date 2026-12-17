/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { useRef, useState } from 'react';

import { css, jsx } from '@atlaskit/css';
import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { token } from '@atlaskit/tokens';
import { PopoverSurface } from '@atlaskit/top-layer/popover-surface';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';

import TopLayerPopup from '../../ui/Popup/TopLayerPopup';
import DropdownWithOuterListeners, { type Props as DropdownProps } from './index';

const contentStyles = css({ maxWidth: '100%', paddingBlock: token('space.050') });
const triggerOffset = [0, 8];

type Props = DropdownProps & {
	role?: 'menu';
	ariaLabel?: string;
	handleClickOutside?: () => void;
	handleEscapeKeydown?: () => void;
};

function TopLayerDropdown(props: Props): React.JSX.Element {
	const { isOpen = false } = props;
	const [triggerElement, setTriggerElement] = useState<HTMLDivElement | null>(null);
	const popoverRef = useRef<HTMLDivElement>(null);

	useManualLightDismiss({
		popoverRef,
		isOpen: isOpen && Boolean(props.handleEscapeKeydown || props.handleClickOutside),
		additionalInsideElementRefs: [{ current: triggerElement }],
		onClose: ({ reason }) => {
			if (reason === 'escape') {
				props.handleEscapeKeydown?.();
			} else {
				props.handleClickOutside?.();
			}
		},
	});

	return (
		<>
			{props.trigger && <div ref={setTriggerElement}>{props.trigger}</div>}
			<TopLayerPopup
				isOpen={isOpen}
				target={props.target ?? triggerElement ?? undefined}
				alignX={props.alignX ?? 'right'}
				alignY={props.alignY}
				offset={props.offset ?? triggerOffset}
				popoverRef={popoverRef}
				role={props.role}
				ariaLabel={props.ariaLabel}
			>
				<PopoverSurface>
					<div css={contentStyles} style={{ width: props.fitWidth }}>
						{props.children}
					</div>
				</PopoverSurface>
			</TopLayerPopup>
		</>
	);
}

const DropdownWithTopLayer: React.ComponentType<Props> = componentWithFG(
	'platform-dst-top-layer',
	TopLayerDropdown,
	DropdownWithOuterListeners,
);
export default DropdownWithTopLayer;
