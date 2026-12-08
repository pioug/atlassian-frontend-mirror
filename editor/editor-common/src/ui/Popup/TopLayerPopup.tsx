import React, { type FC, useEffect, useMemo, useRef } from 'react';

import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';

import LegacyPopup, { type Props } from './index';

type TopLayerPopupProps = Props & { id?: string };

function useStableRef<T>(value: T) {
	const ref = useRef(value);

	useEffect(() => {
		ref.current = value;
	}, [value]);

	return ref;
}

function TopLayerPopup({ id, target, children, offset, onUnmount }: TopLayerPopupProps) {
	const anchorRef = useMemo(() => ({ current: target ?? null }), [target]);
	const popoverRef = useRef<HTMLDivElement>(null);
	const onUnmountRef = useStableRef(onUnmount);

	useEffect(() => {
		return function cleanup() {
			onUnmountRef.current?.();
		};
	}, [onUnmountRef]);

	useAnchoredPopover({
		anchorRef,
		popoverRef,
		isOpen: true,
		placement: { axis: 'block', edge: 'end', align: 'start', offset: { gap: offset?.[1] ?? 0 } },
		inlineSize: 'max-available',
		blockSize: 'max-available',
	});

	return (
		<Popover id={id} mode="manual" ref={popoverRef} isOpen role={undefined} testId="popup-wrapper">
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
