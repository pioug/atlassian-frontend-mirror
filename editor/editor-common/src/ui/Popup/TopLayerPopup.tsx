import React, { type FC, useEffect, useMemo, useRef } from 'react';

import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import {
	type TAnchoredPopoverOptions,
	useAnchoredPopover,
} from '@atlaskit/top-layer/use-anchored-popover';

import LegacyPopup, { type Props } from './index';

type TopLayerPopupProps = Props & {
	id?: string;
	isOpen?: boolean;
	popoverRef?: React.RefObject<HTMLDivElement>;
	role?: React.ComponentProps<typeof Popover>['role'];
};

const placementByX = {
	left: { align: 'start', direction: 'forwards' },
	center: { align: 'center', direction: 'forwards' },
	right: { align: 'end', direction: 'backwards' },
	end: { align: 'end', direction: 'backwards' },
} as const;

const edgeByY = { top: 'start', start: 'overlap-start', bottom: 'end' } as const;

function getPlacement({
	alignX = 'left',
	alignY = 'bottom',
	offset: [x = 0, y = 0] = [],
}: Pick<TopLayerPopupProps, 'alignX' | 'alignY' | 'offset'>): TAnchoredPopoverOptions['placement'] {
	const { align, direction } = placementByX[alignX];

	return {
		axis: 'block',
		edge: edgeByY[alignY],
		align,
		offset: {
			gap: alignY === 'start' ? -y : y,
			crossAxisShift: { direction, value: x },
		},
	};
}

function useStableRef<T>(value: T) {
	const ref = useRef(value);

	useEffect(() => {
		ref.current = value;
	}, [value]);

	return ref;
}

function TopLayerPopup(props: TopLayerPopupProps) {
	const { id, target, children, onUnmount, isOpen = true } = props;
	const anchorRef = useMemo(() => ({ current: target ?? null }), [target]);
	const internalPopoverRef = useRef<HTMLDivElement>(null);
	const popoverRef = props.popoverRef ?? internalPopoverRef;
	const onUnmountRef = useStableRef(onUnmount);

	useEffect(() => {
		return function cleanup() {
			onUnmountRef.current?.();
		};
	}, [onUnmountRef]);

	useAnchoredPopover({
		anchorRef,
		popoverRef,
		isOpen,
		placement: getPlacement(props),
		inlineSize: 'max-available',
		blockSize: 'max-available',
	});

	return (
		<Popover
			// The type-ahead hides a closed popover by its `id`. A new `id` gets a new popover, so the
			// next type-ahead (quick insert to mention) does not reuse the hidden one.
			key={id}
			id={id}
			mode="manual"
			ref={popoverRef}
			isOpen={isOpen}
			role={props.role}
			label={props.ariaLabel ?? undefined}
			testId="popup-wrapper"
		>
			<div data-editor-popup>{children}</div>
		</Popover>
	);
}

const PopupWithTopLayer: FC<TopLayerPopupProps> = componentWithFG(
	'platform-dst-top-layer',
	TopLayerPopup,
	LegacyPopup,
);

export default PopupWithTopLayer;
