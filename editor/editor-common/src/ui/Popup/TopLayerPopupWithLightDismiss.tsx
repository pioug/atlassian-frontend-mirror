import React, { useRef } from 'react';

import {
	type TUseManualLightDismissOptions,
	useManualLightDismiss,
} from '@atlaskit/top-layer/use-manual-light-dismiss';

import TopLayerPopup from './TopLayerPopup';

export type PopupCloseHandler = TUseManualLightDismissOptions['onClose'];

type Props = Pick<
	React.ComponentProps<typeof TopLayerPopup>,
	| 'alignX'
	| 'alignY'
	| 'ariaLabel'
	| 'children'
	| 'id'
	| 'isOpen'
	| 'offset'
	| 'onUnmount'
	| 'role'
	| 'target'
> & {
	onClose: PopupCloseHandler;
};

/** Dismisses a top-layer popup on Escape or a press outside both the popup and its anchor. */
export default function TopLayerPopupWithLightDismiss(props: Props): React.ReactElement {
	const popoverRef = useRef<HTMLDivElement>(null);
	const { isOpen = true, target } = props;

	useManualLightDismiss({
		popoverRef,
		// Let the editor decide whether clicking the selected node closes its picker.
		additionalInsideElementRefs: [{ current: target ?? null }],
		isOpen,
		onClose: props.onClose,
	});

	return (
		<TopLayerPopup
			id={props.id}
			target={target}
			popoverRef={popoverRef}
			isOpen={isOpen}
			alignX={props.alignX}
			alignY={props.alignY}
			offset={props.offset}
			role={props.role}
			ariaLabel={props.ariaLabel}
			onUnmount={props.onUnmount}
		>
			{props.children}
		</TopLayerPopup>
	);
}
