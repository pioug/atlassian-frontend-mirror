/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	Fragment,
	type ReactNode,
	StrictMode,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';
import { flushSync } from 'react-dom';

import { cssMap, jsx } from '@compiled/react';
import { bind } from 'bind-event-listener';

import { token } from '@atlaskit/tokens';
import { Dialog } from '@atlaskit/top-layer/dialog-content';
import { Popover } from '@atlaskit/top-layer/popover/popover';

const styles = cssMap({
	controls: {
		display: 'flex',
		flexWrap: 'wrap',
		gap: token('space.100'),
		paddingBlock: token('space.100'),
	},
	surface: {
		display: 'flex',
		flexDirection: 'column',
		gap: token('space.100'),
		boxSizing: 'border-box',
		inlineSize: '360px',
		paddingBlock: token('space.150'),
		paddingInline: token('space.150'),
		backgroundColor: token('elevation.surface.overlay'),
		boxShadow: token('elevation.shadow.overlay'),
		color: token('color.text'),
		font: token('font.body'),
	},
	// Shorter than its text, so it scrolls.
	scroller: {
		blockSize: '160px',
		overflowY: 'auto',
	},
});

/**
 * The initial focus of a modal `Dialog`. Each variant opens one dialog (the last one a `Popover`).
 * `focus-log` lists the `data-testid` of each element in the layer that took focus, in order.
 *
 * Chrome's `showModal()` focuses a scroll container that comes before the first control. `Dialog`
 * does not count that focus, and moves it to the first `[autofocus]` element, else the first
 * focusable element. See `notes/decisions/react-autofocus-and-focus-on-open.md`.
 */
const variants = [
	// Nothing scrolls: the browser's own focus stays.
	'no-scroll',
	'links-only',
	'negative-tabindex-only',
	'nothing-focusable',
	'summary-first',
	// A scroll container comes before the first control.
	'scroll-field',
	'scroll-text-footer-button',
	'scroll-text-only',
	'scroll-late-field',
	// The content takes focus itself.
	'scroll-react-autofocus',
	'scroll-heading-ref-callback',
	'scroll-heading-layout-effect',
	'scroll-container-focus-call',
	'shadow-root-focus-call',
	// The content calls `focus()` on a scroll container with no `tabindex`. It does not count.
	'scroll-container-focus-call-no-tabindex',
	// The scroll container has a `tabindex`, so the browser's focus on it counts.
	'scroll-container-tabindex',
	// The `[autofocus]` attribute.
	'scroll-autofocus-attribute',
	'scroll-autofocus-attribute-ref-callback',
	'scroll-autofocus-attribute-late',
	// A layer in the dialog that mounts open with it, before the first control of the dialog.
	'scroll-nested-dialog',
	'scroll-nested-popover',
	// The dialog closes and opens again in one task, so the same `<dialog>` shows again.
	'scroll-reopen-during-exit',
	// A `Popover` whose content calls `focus()` on a scroll container with no `tabindex`.
	'popover-scroll-container-focus-call',
] as const;

type TVariant = (typeof variants)[number];

const lateDelay = 300;

function focusOnAttach(element: HTMLElement | null): void {
	element?.focus();
}

// Sets the HTML `autofocus` attribute in a ref callback, as React does not render it for `autoFocus`.
function setAutofocusAttribute(element: HTMLElement | null): void {
	element?.setAttribute('autofocus', '');
}

// A shadow root with a button that takes focus. `document.activeElement` is then the host.
function focusInShadowRoot(host: HTMLElement | null): void {
	if (!host || host.shadowRoot) {
		return;
	}
	const shadowRoot = host.attachShadow({ mode: 'open' });
	shadowRoot.innerHTML = '<button type="button">In a shadow root</button>';
	shadowRoot.querySelector('button')?.focus();
}

function LongText(): ReactNode {
	return (
		<Fragment>
			{Array.from({ length: 30 }, (_, index) => (
				<p key={index}>Paragraph {index + 1}. This text makes the container scroll.</p>
			))}
		</Fragment>
	);
}

function Scroller({
	children,
	tabIndex,
	focusCall,
	testId = 'scroller',
}: {
	children?: ReactNode;
	tabIndex?: number;
	focusCall?: 'layout-effect';
	testId?: string;
}): ReactNode {
	const scrollerRef = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		if (focusCall === 'layout-effect') {
			scrollerRef.current?.focus();
		}
	}, [focusCall]);
	return (
		<div css={styles.scroller} data-testid={testId} tabIndex={tabIndex} ref={scrollerRef}>
			{children}
			<LongText />
		</div>
	);
}

function Field(): ReactNode {
	return <input aria-label="Field" data-testid="field" />;
}

function HeadingFocusedInLayoutEffect(): ReactNode {
	const headingRef = useRef<HTMLHeadingElement>(null);
	useLayoutEffect(() => {
		headingRef.current?.focus();
	}, []);
	return (
		<h2 tabIndex={-1} data-testid="target" ref={headingRef}>
			Heading
		</h2>
	);
}

// Sets the `autofocus` attribute after the commit that opens the dialog.
function LateAutofocusAttribute(): ReactNode {
	const inputRef = useRef<HTMLInputElement>(null);
	useEffect(() => {
		inputRef.current?.setAttribute('autofocus', '');
	}, []);
	return <input aria-label="Target" data-testid="target" ref={inputRef} />;
}

// Mounts a field a moment after the dialog opened.
function LateField(): ReactNode {
	const [isMounted, setIsMounted] = useState(false);
	useEffect(() => {
		const timeoutId = setTimeout(() => setIsMounted(true), lateDelay);
		return () => clearTimeout(timeoutId);
	}, []);
	if (!isMounted) {
		return null;
	}
	return <input aria-label="Late field" data-testid="late-field" />;
}

// A layer in the dialog that mounts open with it. It has its own test ids.
function NestedLayer({
	kind,
	onClose,
}: {
	kind: 'dialog' | 'popover';
	onClose: () => void;
}): ReactNode {
	const content = (
		<div css={styles.surface} data-testid="nested-content">
			<Scroller testId="nested-scroller">
				<input aria-label="Nested field" data-testid="nested-field" />
			</Scroller>
		</div>
	);
	if (kind === 'popover') {
		return (
			<Popover isOpen onClose={onClose} role="dialog" label="Nested layer" testId="nested-layer">
				{content}
			</Popover>
		);
	}
	return (
		<Dialog isOpen onClose={onClose} label="Nested layer" testId="nested-layer">
			{content}
		</Dialog>
	);
}

function CloseButton({ onClose }: { onClose: () => void }): ReactNode {
	return (
		<button type="button" data-testid="close" onClick={onClose}>
			Close
		</button>
	);
}

function Content({
	variant,
	onClose,
	onReopenDuringExit,
}: {
	variant: TVariant;
	onClose: () => void;
	onReopenDuringExit: () => void;
}): ReactNode {
	if (variant === 'no-scroll') {
		return (
			<Fragment>
				<button type="button" data-testid="first">
					First
				</button>
				<CloseButton onClose={onClose} />
			</Fragment>
		);
	}
	if (variant === 'links-only') {
		return (
			<a href="#first" data-testid="first">
				First
			</a>
		);
	}
	if (variant === 'negative-tabindex-only') {
		return (
			<p tabIndex={-1} data-testid="negative-tabindex">
				Text
			</p>
		);
	}
	if (variant === 'nothing-focusable') {
		return <p>Text</p>;
	}
	if (variant === 'summary-first') {
		return (
			<Fragment>
				<details>
					<summary data-testid="summary">More</summary>
					Text
				</details>
				<CloseButton onClose={onClose} />
			</Fragment>
		);
	}
	if (variant === 'scroll-field') {
		return (
			<Fragment>
				<Scroller>
					<Field />
				</Scroller>
				<CloseButton onClose={onClose} />
			</Fragment>
		);
	}
	if (variant === 'scroll-text-footer-button') {
		return (
			<Fragment>
				<Scroller />
				<CloseButton onClose={onClose} />
			</Fragment>
		);
	}
	if (variant === 'scroll-text-only') {
		return <Scroller />;
	}
	if (variant === 'scroll-late-field') {
		return (
			<Scroller>
				<LateField />
			</Scroller>
		);
	}
	if (variant === 'scroll-react-autofocus') {
		return (
			<Scroller>
				<Field />
				<input aria-label="Target" data-testid="target" autoFocus />
			</Scroller>
		);
	}
	if (variant === 'scroll-heading-ref-callback') {
		return (
			<Scroller>
				<h2 tabIndex={-1} data-testid="target" ref={focusOnAttach}>
					Heading
				</h2>
				<Field />
			</Scroller>
		);
	}
	if (variant === 'scroll-heading-layout-effect') {
		return (
			<Scroller>
				<HeadingFocusedInLayoutEffect />
				<Field />
			</Scroller>
		);
	}
	if (variant === 'scroll-container-focus-call') {
		return (
			<Scroller tabIndex={-1} focusCall="layout-effect">
				<Field />
			</Scroller>
		);
	}
	if (variant === 'shadow-root-focus-call') {
		return (
			<Fragment>
				{/* The host is a scroll container. Focus is in its shadow root, not on the host. */}
				<div css={styles.scroller} data-testid="shadow-host" ref={focusInShadowRoot} />
				<CloseButton onClose={onClose} />
			</Fragment>
		);
	}
	if (variant === 'scroll-container-focus-call-no-tabindex') {
		return (
			<Scroller focusCall="layout-effect">
				<Field />
			</Scroller>
		);
	}
	if (variant === 'scroll-container-tabindex') {
		return (
			<Scroller tabIndex={0}>
				<Field />
			</Scroller>
		);
	}
	if (variant === 'scroll-autofocus-attribute') {
		return (
			<Scroller>
				<Field />
				{/* In the DOM before the show, as with server rendered markup. */}
				<div
					dangerouslySetInnerHTML={{
						__html: '<input aria-label="Target" data-testid="target" autofocus />',
					}}
				/>
			</Scroller>
		);
	}
	if (variant === 'scroll-autofocus-attribute-ref-callback') {
		return (
			<Scroller>
				<Field />
				<input aria-label="Target" data-testid="target" ref={setAutofocusAttribute} />
			</Scroller>
		);
	}
	if (variant === 'scroll-autofocus-attribute-late') {
		return (
			<Scroller>
				<Field />
				<LateAutofocusAttribute />
			</Scroller>
		);
	}
	if (variant === 'scroll-nested-dialog' || variant === 'scroll-nested-popover') {
		return (
			<Scroller>
				<NestedLayer
					kind={variant === 'scroll-nested-dialog' ? 'dialog' : 'popover'}
					onClose={onClose}
				/>
				<Field />
			</Scroller>
		);
	}
	if (variant === 'scroll-reopen-during-exit') {
		return (
			<Fragment>
				<Scroller>
					<Field />
				</Scroller>
				<button type="button" data-testid="reopen-during-exit" onClick={onReopenDuringExit}>
					Close and reopen
				</button>
			</Fragment>
		);
	}
	return (
		<Fragment>
			<Scroller focusCall="layout-effect" />
			<CloseButton onClose={onClose} />
		</Fragment>
	);
}

function Layer({ variant, onClose }: { variant: TVariant; onClose: () => void }): ReactNode {
	const [isOpen, setIsOpen] = useState(true);
	// Two commits in one task: the close starts the exit, and the open comes before it ends.
	const reopenDuringExit = useCallback(() => {
		flushSync(() => setIsOpen(false));
		setIsOpen(true);
	}, []);
	const content = (
		<div css={styles.surface} data-testid="content">
			<Content variant={variant} onClose={onClose} onReopenDuringExit={reopenDuringExit} />
		</div>
	);
	if (variant === 'popover-scroll-container-focus-call') {
		return (
			<Popover isOpen onClose={onClose} role="dialog" label="Layer" testId="layer">
				{content}
			</Popover>
		);
	}
	return (
		<Dialog
			isOpen={isOpen}
			onClose={onClose}
			label="Layer"
			testId="layer"
			// The exit takes time, so the dialog can open again before it ends.
			shouldAnimate={variant === 'scroll-reopen-during-exit'}
		>
			{content}
		</Dialog>
	);
}

export default function TestingDialogInitialFocus(): ReactNode {
	const [variant, setVariant] = useState<TVariant | null>(null);
	const [isStrictMode, setIsStrictMode] = useState(false);
	const focusLogRef = useRef<HTMLPreElement>(null);

	// Outside React state, so that the log does not render the layer again.
	useEffect(() => {
		return bind(document, {
			type: 'focusin',
			listener(event) {
				const log = focusLogRef.current;
				if (
					!log ||
					!(event.target instanceof HTMLElement) ||
					!event.target.closest('[data-testid="layer"]')
				) {
					return;
				}
				const testId = event.target.getAttribute('data-testid') ?? event.target.tagName;
				log.textContent = [log.textContent, testId].filter(Boolean).join(' ');
			},
		});
	}, []);

	const open = useCallback((next: TVariant) => {
		if (focusLogRef.current) {
			focusLogRef.current.textContent = '';
		}
		setVariant(next);
	}, []);
	const close = useCallback(() => setVariant(null), []);

	const layer = variant ? <Layer key={variant} variant={variant} onClose={close} /> : null;

	return (
		<div>
			<div css={styles.controls}>
				<label>
					<input
						type="checkbox"
						data-testid="is-strict-mode"
						checked={isStrictMode}
						onChange={(event) => setIsStrictMode(event.target.checked)}
					/>
					StrictMode
				</label>
				{variants.map((name) => (
					<button type="button" key={name} data-testid={`open-${name}`} onClick={() => open(name)}>
						{name}
					</button>
				))}
			</div>
			<pre data-testid="focus-log" ref={focusLogRef} />
			{isStrictMode ? <StrictMode>{layer}</StrictMode> : layer}
		</div>
	);
}
