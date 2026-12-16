/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactNode, type RefObject, useCallback, useRef } from 'react';

import { jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import noop from '@atlaskit/ds-lib/noop';
import { token } from '@atlaskit/tokens';
import { Dialog } from '@atlaskit/top-layer/dialog-content';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import { type TAnchoredPlacementOptions } from '@atlaskit/top-layer/resolve-placement';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';

/**
 * VR fixtures for an anchor that is inside an `<svg>`. CSS Anchor Positioning
 * does not resolve such an anchor, so without the hidden anchor box every
 * popover here sits in the top-left corner of the viewport. See
 * `notes/decisions/anchor-inside-svg.md`.
 */
const styles = cssMap({
	page: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: '100vw',
		height: '100vh',
	},
	pageBottom: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'flex-end',
		width: '100vw',
		height: '100vh',
	},
	stage: {
		backgroundColor: token('color.background.neutral'),
	},
	stageContent: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		gap: token('space.1000'),
		width: '100%',
		height: '100%',
	},
	stageContentBottom: {
		alignItems: 'flex-end',
	},
	trigger: {
		paddingBlock: token('space.100'),
		paddingInline: token('space.200'),
	},
	wideTrigger: {
		width: '320px',
		paddingBlock: token('space.100'),
		paddingInline: token('space.200'),
	},
	shape: {
		fill: token('color.chart.brand'),
	},
	note: {
		paddingBlock: token('space.150'),
		paddingInline: token('space.200'),
		backgroundColor: token('color.background.neutral.bold'),
		color: token('color.text.inverse'),
		borderRadius: token('radius.small', '3px'),
	},
	scaledAncestor: {
		transform: 'scale(0.75)',
	},
	transformedSvg: {
		transform: 'translate(40px, 24px) scale(0.75)',
	},
	dialogCard: {
		paddingBlock: token('space.300'),
		paddingInline: token('space.300'),
		backgroundColor: token('elevation.surface.overlay'),
		borderRadius: token('radius.large', '8px'),
		boxShadow: token('elevation.shadow.overlay'),
	},
});

type TNoteProps = {
	anchorRef: RefObject<HTMLElement | null>;
	placement: TAnchoredPlacementOptions;
	children: ReactNode;
	inlineSize?: 'content' | 'match-anchor';
	shouldForceFallback?: boolean;
};

/**
 * An open manual popover anchored to `anchorRef`.
 */
function Note({
	anchorRef,
	placement,
	children,
	inlineSize = 'content',
	shouldForceFallback = false,
}: TNoteProps): ReactNode {
	const popoverRef = useRef<HTMLDivElement | null>(null);

	useAnchoredPopover({
		anchorRef,
		popoverRef,
		placement,
		inlineSize,
		forceFallbackPositioning: shouldForceFallback,
		isOpen: true,
	});

	return (
		<Popover ref={popoverRef} role="note" mode="manual" isOpen={true}>
			<div css={styles.note}>{children}</div>
		</Popover>
	);
}

/**
 * An `<svg>` drawn at three quarters scale (the `viewBox` is larger than the
 * rendered size), with HTML content in a `<foreignObject>`. This is how the
 * Jira space creation wizard draws its preview. The popovers render in place,
 * inside the `<foreignObject>`, as `DropdownMenu` does.
 */
function SvgStage({
	children,
	isContentAtBottom = false,
	isTransformed = false,
}: {
	children: ReactNode;
	isContentAtBottom?: boolean;
	isTransformed?: boolean;
}): ReactNode {
	return (
		<svg
			width="480"
			height="360"
			viewBox="0 0 640 480"
			css={[styles.stage, isTransformed && styles.transformedSvg]}
		>
			<foreignObject x="0" y="0" width="640" height="480">
				<div css={[styles.stageContent, isContentAtBottom && styles.stageContentBottom]}>
					{children}
				</div>
			</foreignObject>
		</svg>
	);
}

/**
 * A trigger in a `<foreignObject>` with a popover on each of its four sides.
 */
function FourSides({ shouldForceFallback = false }: { shouldForceFallback?: boolean }): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const shared = { anchorRef: triggerRef, shouldForceFallback };

	return (
		<SvgStage>
			<button ref={triggerRef} type="button" css={styles.trigger}>
				Trigger in an svg
			</button>
			<Note {...shared} placement={{ axis: 'block', edge: 'start' }}>
				Above
			</Note>
			<Note {...shared} placement={{ axis: 'block', edge: 'end' }}>
				Below
			</Note>
			<Note {...shared} placement={{ axis: 'inline', edge: 'start' }}>
				Left
			</Note>
			<Note {...shared} placement={{ axis: 'inline', edge: 'end' }}>
				Right
			</Note>
		</SvgStage>
	);
}

/**
 * A popover on each side of a trigger in a `<foreignObject>`.
 */
export function VrAnchorInSvgPlacements(): ReactNode {
	return (
		<div css={styles.page}>
			<FourSides />
		</div>
	);
}

/**
 * The same four popovers on the JavaScript fallback, for browsers with no CSS
 * Anchor Positioning.
 */
export function VrAnchorInSvgJsFallback(): ReactNode {
	return (
		<div css={styles.page}>
			<FourSides shouldForceFallback />
		</div>
	);
}

/**
 * Popovers that line up with an edge of the trigger, as a menu does.
 */
export function VrAnchorInSvgAligned(): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<div css={styles.page}>
			<SvgStage>
				<button ref={triggerRef} type="button" css={styles.trigger}>
					Trigger in an svg
				</button>
				<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'end', align: 'start' }}>
					Below, from the start edge
				</Note>
				<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'start', align: 'end' }}>
					Above, from the end edge
				</Note>
			</SvgStage>
		</div>
	);
}

/**
 * The trigger is at the bottom of the viewport, so a popover placed below it
 * flips to above it.
 */
export function VrAnchorInSvgFlip(): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<div css={styles.pageBottom}>
			<SvgStage isContentAtBottom>
				<button ref={triggerRef} type="button" css={styles.trigger}>
					Trigger at the bottom
				</button>
				<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'end' }}>
					Placed below, flips above
				</Note>
			</SvgStage>
		</div>
	);
}

/**
 * A popover as wide as its trigger. The width comes from the hidden anchor box.
 */
export function VrAnchorInSvgMatchAnchor(): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<div css={styles.page}>
			<SvgStage>
				<button ref={triggerRef} type="button" css={styles.wideTrigger}>
					Wide trigger in an svg
				</button>
				<Note
					anchorRef={triggerRef}
					placement={{ axis: 'block', edge: 'end' }}
					inlineSize="match-anchor"
				>
					As wide as the trigger
				</Note>
			</SvgStage>
		</div>
	);
}

/**
 * Two triggers in one `<svg>`, each with its own popover. The two hidden anchor
 * boxes share the `anchor-name` on the `<svg>`.
 */
export function VrAnchorInSvgTwoTriggers(): ReactNode {
	const firstTriggerRef = useRef<HTMLButtonElement | null>(null);
	const secondTriggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<div css={styles.page}>
			<SvgStage>
				<button ref={firstTriggerRef} type="button" css={styles.trigger}>
					First
				</button>
				<button ref={secondTriggerRef} type="button" css={styles.trigger}>
					Second
				</button>
				<Note anchorRef={firstTriggerRef} placement={{ axis: 'block', edge: 'end' }}>
					Below the first
				</Note>
				<Note anchorRef={secondTriggerRef} placement={{ axis: 'block', edge: 'start' }}>
					Above the second
				</Note>
			</SvgStage>
		</div>
	);
}

/**
 * The anchor is an SVG shape, and the popovers are HTML siblings of the
 * `<svg>`. This is what `Tooltip` does for an SVG trigger.
 */
export function VrAnchorInSvgShape(): ReactNode {
	// `useAnchoredPopover` types its anchor as an `HTMLElement`. An SVG element
	// has all that the hook reads, and `Tooltip` passes one in the same way.
	const shapeRef = useRef<HTMLElement | null>(null);
	const setShape = useCallback((element: SVGRectElement | null) => {
		shapeRef.current = element as unknown as HTMLElement | null;
	}, []);

	return (
		<div css={styles.page}>
			<svg width="480" height="360" viewBox="0 0 640 480" css={styles.stage}>
				<rect ref={setShape} x="260" y="200" width="120" height="80" css={styles.shape} />
			</svg>
			<Note anchorRef={shapeRef} placement={{ axis: 'block', edge: 'start' }}>
				Above
			</Note>
			<Note anchorRef={shapeRef} placement={{ axis: 'block', edge: 'end' }}>
				Below
			</Note>
			<Note anchorRef={shapeRef} placement={{ axis: 'inline', edge: 'start' }}>
				Left
			</Note>
			<Note anchorRef={shapeRef} placement={{ axis: 'inline', edge: 'end' }}>
				Right
			</Note>
		</div>
	);
}

/**
 * The `<svg>` is inside a modal dialog. The hidden anchor box must be inside
 * the dialog too, or it cannot anchor to the `<svg>`.
 */
export function VrAnchorInSvgDialog(): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<Dialog isOpen={true} onClose={noop} label="Dialog with an svg">
			<div css={styles.dialogCard}>
				<SvgStage>
					<button ref={triggerRef} type="button" css={styles.trigger}>
						Trigger in a dialog
					</button>
					<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'end', align: 'start' }}>
						Below, from the start edge
					</Note>
					<Note anchorRef={triggerRef} placement={{ axis: 'inline', edge: 'end' }}>
						Right
					</Note>
				</SvgStage>
			</div>
		</Dialog>
	);
}

/**
 * An ancestor of the `<svg>` has a `transform` that scales it. The hidden
 * anchor box is in that ancestor, so pixel offsets would be wrong.
 */
export function VrAnchorInSvgScaledAncestor(): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<div css={styles.page}>
			<div css={styles.scaledAncestor}>
				<SvgStage>
					<button ref={triggerRef} type="button" css={styles.trigger}>
						Trigger in a scaled ancestor
					</button>
					<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'end', align: 'start' }}>
						Below, from the start edge
					</Note>
					<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'start', align: 'end' }}>
						Above, from the end edge
					</Note>
				</SvgStage>
			</div>
		</div>
	);
}

/**
 * The `<svg>` has a `transform` of its own. The hidden anchor box follows the
 * `<svg>` as it is drawn.
 */
export function VrAnchorInSvgTransformed(): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<div css={styles.page}>
			<SvgStage isTransformed>
				<button ref={triggerRef} type="button" css={styles.trigger}>
					Trigger in a transformed svg
				</button>
				<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'end', align: 'start' }}>
					Below, from the start edge
				</Note>
				<Note anchorRef={triggerRef} placement={{ axis: 'block', edge: 'start', align: 'end' }}>
					Above, from the end edge
				</Note>
			</SvgStage>
		</div>
	);
}

/**
 * The `<foreignObject>` is in an `<svg>` inside the outermost `<svg>`. Only the
 * outermost `<svg>` has a CSS box, so the hidden anchor box sits beside that one.
 */
export function VrAnchorInSvgNested(): ReactNode {
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<div css={styles.page}>
			<svg width="480" height="360" viewBox="0 0 640 480" css={styles.stage}>
				<svg x="120" y="40" width="480" height="360">
					<foreignObject x="0" y="0" width="480" height="360">
						<div css={styles.stageContent}>
							<button ref={triggerRef} type="button" css={styles.trigger}>
								Trigger in a nested svg
							</button>
							<Note
								anchorRef={triggerRef}
								placement={{ axis: 'block', edge: 'end', align: 'start' }}
							>
								Below, from the start edge
							</Note>
							<Note anchorRef={triggerRef} placement={{ axis: 'inline', edge: 'end' }}>
								Right
							</Note>
						</div>
					</foreignObject>
				</svg>
			</svg>
		</div>
	);
}

// Each example file needs a default export.
export default function VrAnchorInSvg(): ReactNode {
	return <VrAnchorInSvgPlacements />;
}
