/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { Fragment, type ReactNode, useCallback, useRef, useState } from 'react';

import { jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import noop from '@atlaskit/ds-lib/noop';
import { token } from '@atlaskit/tokens';
import { Dialog } from '@atlaskit/top-layer/dialog-content';
import { getAriaForTrigger } from '@atlaskit/top-layer/get-aria-for-trigger';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';
import { usePopoverId } from '@atlaskit/top-layer/use-popover-id';

const styles = cssMap({
	// Makes the page scroll, so a test can move the trigger while the popover is open.
	spacer: {
		height: '200vh',
	},
	// Puts the `<svg>` at the bottom of the viewport, with no room below it.
	bottomOfViewport: {
		display: 'flex',
		alignItems: 'flex-end',
		height: '100vh',
	},
	// A scroll container with no `position`, so the hidden box is not contained by it.
	scroller: {
		height: '300px',
		overflow: 'auto',
	},
	scrollerSpacer: {
		height: '600px',
	},
	relativeContainer: {
		position: 'relative',
		height: '400px',
	},
	absoluteSvg: {
		position: 'absolute',
		insetBlockStart: token('space.300'),
		insetInlineStart: token('space.400'),
	},
	fixedSvg: {
		position: 'fixed',
		insetBlockStart: token('space.1000'),
		insetInlineStart: token('space.500'),
	},
	dialogCard: {
		paddingBlock: token('space.300'),
		paddingInline: token('space.300'),
		backgroundColor: token('elevation.surface.overlay'),
	},
	trigger: {
		paddingInline: token('space.200'),
	},
	movedTrigger: {
		marginInlineStart: token('space.1000'),
	},
	shape: {
		fill: token('color.chart.brand'),
	},
	content: {
		paddingBlock: token('space.200'),
		paddingInline: token('space.200'),
	},
});

type TScenario =
	| 'foreign-object'
	| 'bottom'
	| 'dialog'
	| 'shape'
	| 'scroller'
	| 'absolute-svg'
	| 'fixed-svg'
	| 'nested-svg';

const placement = { axis: 'block', edge: 'end', align: 'start' } as const;

/**
 * Test fixture for a trigger inside an `<svg>`. The `viewBox` is twice the
 * rendered size, so the trigger is drawn at half scale and away from the
 * viewport corner.
 *
 * `?scenario=` picks where the trigger is:
 *
 * - `foreign-object` (default): an HTML trigger in a `<foreignObject>`. The page scrolls.
 * - `bottom`: the same, at the bottom of the viewport, so the popover flips.
 * - `dialog`: the same, inside a modal dialog.
 * - `shape`: the trigger is an SVG shape, and the popover is outside the `<svg>`.
 * - `scroller`: the `<svg>` is in a scroll container that has no `position`.
 * - `absolute-svg`: the `<svg>` is absolutely positioned.
 * - `fixed-svg`: the `<svg>` is `position: fixed`. The page scrolls.
 * - `nested-svg`: the `<foreignObject>` is in an `<svg>` inside the outermost `<svg>`.
 *
 * `?forceFallback=true` takes the JavaScript fallback.
 *
 * `?animate=true` plays the entry and exit animations of the popover.
 */
export default function TestingPopoverAnchorInSvg(): ReactNode {
	const params = new URLSearchParams(window.location.search);
	const scenario = (params.get('scenario') ?? 'foreign-object') as TScenario;
	const shouldForceFallback = params.get('forceFallback') === 'true';
	const shouldAnimate = params.get('animate') === 'true';

	const [isOpen, setIsOpen] = useState(false);
	const [isTriggerMoved, setIsTriggerMoved] = useState(false);
	const popoverRef = useRef<HTMLDivElement>(null);
	const popoverId = usePopoverId();
	const toggle = useCallback(() => setIsOpen((previous) => !previous), []);
	const close = useCallback(() => setIsOpen(false), []);
	const moveTrigger = useCallback(() => setIsTriggerMoved(true), []);

	// `useAnchoredPopover` types its anchor as an `HTMLElement`. An SVG element
	// has all that the hook reads, and `Tooltip` passes one in the same way.
	const triggerRef = useRef<HTMLElement | null>(null);
	const setTrigger = useCallback((element: HTMLButtonElement | SVGRectElement | null) => {
		triggerRef.current = element as unknown as HTMLElement | null;
	}, []);

	useAnchoredPopover({
		anchorRef: triggerRef,
		popoverRef,
		placement,
		forceFallbackPositioning: shouldForceFallback,
		isOpen,
	});

	const triggerProps = {
		onClick: toggle,
		...getAriaForTrigger({ role: 'dialog', isOpen, popoverId }),
		'data-testid': 'popover-trigger',
	};

	const popover = (
		<Popover
			ref={popoverRef}
			id={popoverId}
			isOpen={isOpen}
			onClose={close}
			role="dialog"
			label="Popover anchored in an svg"
			// The motion of a popover comes from its placement.
			placement={placement}
			shouldAnimate={shouldAnimate}
		>
			<div data-testid="popover-content" css={styles.content}>
				Positioned content
			</div>
		</Popover>
	);

	if (scenario === 'shape') {
		return (
			<Fragment>
				<svg width="480" height="360" viewBox="0 0 960 720">
					<rect
						ref={setTrigger}
						x="400"
						y="200"
						width="120"
						height="60"
						css={styles.shape}
						role="button"
						tabIndex={0}
						aria-label="Open"
						{...triggerProps}
					/>
				</svg>
				{popover}
			</Fragment>
		);
	}

	const foreignObject = (
		<foreignObject x="400" y={scenario === 'bottom' ? '640' : '200'} width="400" height="80">
			<button
				ref={setTrigger}
				type="button"
				css={[styles.trigger, isTriggerMoved && styles.movedTrigger]}
				{...triggerProps}
			>
				Open
			</button>
			{popover}
		</foreignObject>
	);

	const svg = (
		<svg
			width="480"
			height="360"
			viewBox="0 0 960 720"
			css={[
				scenario === 'absolute-svg' && styles.absoluteSvg,
				scenario === 'fixed-svg' && styles.fixedSvg,
			]}
		>
			{scenario === 'nested-svg' ? (
				<svg x="80" y="40" width="800" height="640">
					{foreignObject}
				</svg>
			) : (
				foreignObject
			)}
		</svg>
	);

	if (scenario === 'bottom') {
		return <div css={styles.bottomOfViewport}>{svg}</div>;
	}

	if (scenario === 'scroller') {
		return (
			<div css={styles.scroller} data-testid="scroller">
				{svg}
				<div css={styles.scrollerSpacer} />
			</div>
		);
	}

	if (scenario === 'absolute-svg') {
		return <div css={styles.relativeContainer}>{svg}</div>;
	}

	if (scenario === 'nested-svg') {
		return svg;
	}

	if (scenario === 'dialog') {
		return (
			<Dialog isOpen={true} onClose={noop} label="Dialog with an svg">
				<div css={styles.dialogCard}>{svg}</div>
			</Dialog>
		);
	}

	if (scenario === 'fixed-svg') {
		return (
			<Fragment>
				{svg}
				<div css={styles.spacer} />
			</Fragment>
		);
	}

	return (
		<Fragment>
			<button type="button" onClick={moveTrigger} data-testid="move-trigger">
				Move the trigger
			</button>
			{svg}
			<div css={styles.spacer} />
		</Fragment>
	);
}
