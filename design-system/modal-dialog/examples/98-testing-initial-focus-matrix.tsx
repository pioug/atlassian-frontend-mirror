import React, { useCallback, useEffect, useRef, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import Textfield from '@atlaskit/textfield/text-field';

/**
 * Test fixture: exercises the initial-focus matrix that `top-layer/useInitialFocus`
 * is responsible for, expressed through the public `ModalDialog` API.
 *
 * `ModalDialog` always has `role="dialog"`, so the relevant branches are:
 *
 * - `default-modal`: no element inside the modal carries the native HTML
 *   `autofocus` attribute, so focus must land on the first focusable
 *   element (the close button in the header).
 *
 * - `native-autofocus-modal`: an interior `<input>` carries the native HTML
 *   `autofocus` attribute (set via a ref callback because React 18 does not
 *   reflect the JSX `autoFocus` prop onto the DOM attribute). Focus must
 *   land on that input, not the close button.
 *
 * - `auto-focus-ref-modal`: the `Modal` `autoFocus` prop points at a ref
 *   that resolves to an interior `<input>`. Focus must land on the
 *   ref target on open, even though the close button is the first
 *   focusable in source order.
 *
 * Focus timing scenarios. The modal moves focus only as it opens (see `@atlaskit/top-layer`
 * `notes/decisions/react-autofocus-and-focus-on-open.md`):
 *
 * - `several-autofocus-modal`: two fields with React `autoFocus`. The last one keeps focus.
 * - `late-autofocus-field-modal`: a field with `autoFocus` that mounts when "Load" is pressed. It
 *   takes focus.
 * - `auto-focus-ref-over-field-modal`: an `autoFocus` ref target and a field with `autoFocus`. The
 *   ref target wins, as on the legacy path.
 * - `ref-callback-auto-focus-ref-modal`: a ref callback hands the element to the `autoFocus` ref. It
 *   takes focus.
 * - `late-content-modal`: the content loads a moment after the open. Focus stays on the `<dialog>`.
 * - `late-auto-focus-ref-modal`: the `autoFocus` ref target loads a moment after the open. Focus
 *   stays on the `<dialog>`.
 *
 * Scrolling body, no close button. Chrome's `showModal()` focuses the scrollable `ModalBody`, which
 * comes before the fields. Legacy, Firefox and Safari focus the first field. The top-layer `Dialog`
 * does not count Chrome's focus on the body, and moves it to the first field:
 *
 * - `scrolling-form-modal`: focus lands on the first field.
 * - `scrolling-text-modal`: no field in the body. Focus lands on the first footer button.
 * - `scrolling-text-only-modal`: nothing can take focus. Focus stays where the browser put it.
 * - `scrolling-native-autofocus-modal`: a ref callback sets the native `autofocus` attribute on
 *   the second field as the modal opens. Focus lands on that field, as in Firefox and Safari.
 * - `scrolling-late-autofocus-modal`: an effect sets the native `autofocus` attribute on the second
 *   field after the open. Focus stays on the first field.
 * - `scrolling-autofocus-field-modal`: the second field has React `autoFocus`. It takes focus.
 * - `scrolling-heading-modal`: a heading with `tabindex="-1"` focuses itself. It keeps focus.
 * - `scrolling-auto-focus-ref-modal`: the `autoFocus` ref target takes focus.
 *
 * See: `platform/packages/design-system/top-layer/notes/architecture/focus.md`.
 */

type TVariant =
	| 'none'
	| 'default'
	| 'native-autofocus'
	| 'auto-focus-ref'
	| 'several-autofocus'
	| 'late-autofocus-field'
	| 'auto-focus-ref-over-field'
	| 'ref-callback-auto-focus-ref'
	| 'late-content'
	| 'late-auto-focus-ref'
	| 'scrolling-form'
	| 'scrolling-text'
	| 'scrolling-text-only'
	| 'scrolling-native-autofocus'
	| 'scrolling-late-autofocus'
	| 'scrolling-autofocus-field'
	| 'scrolling-heading'
	| 'scrolling-auto-focus-ref';

// Long enough for a test to check focus after the open, before the content loads.
const lateContentDelay = 500;

// `true` a moment after the modal mounts, as when its content loads.
function useIsLoaded(): boolean {
	const [isLoaded, setIsLoaded] = useState(false);
	useEffect(() => {
		const timeoutId = setTimeout(() => setIsLoaded(true), lateContentDelay);
		return () => clearTimeout(timeoutId);
	}, []);
	return isLoaded;
}

function LateAutofocusFieldModal({ onClose }: { onClose: () => void }) {
	const [isLoaded, setIsLoaded] = useState(false);
	return (
		<Modal onClose={onClose} testId="late-autofocus-field-modal">
			<ModalHeader hasCloseButton>
				<ModalTitle>Modal with a field that mounts later</ModalTitle>
			</ModalHeader>
			<ModalBody>
				{isLoaded ? (
					<Textfield aria-label="Summary" testId="late-autofocus-field" autoFocus />
				) : (
					<Button testId="late-autofocus-field-load" onClick={() => setIsLoaded(true)}>
						Load
					</Button>
				)}
			</ModalBody>
		</Modal>
	);
}

function AutoFocusRefOverFieldModal({ onClose }: { onClose: () => void }) {
	const ref = useRef<HTMLButtonElement>(null);
	return (
		<Modal onClose={onClose} testId="auto-focus-ref-over-field-modal" autoFocus={ref}>
			<ModalHeader hasCloseButton>
				<ModalTitle>Modal with an autoFocus ref and an autoFocus field</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<Textfield aria-label="Summary" testId="auto-focus-ref-over-field-field" autoFocus />
				<Button testId="auto-focus-ref-over-field-target" ref={ref}>
					Target
				</Button>
			</ModalBody>
		</Modal>
	);
}

function RefCallbackAutoFocusRefModal({ onClose }: { onClose: () => void }) {
	const ref = useRef<HTMLInputElement | null>(null);
	const setRef = useCallback((element: HTMLInputElement | null) => {
		ref.current = element;
	}, []);
	return (
		<Modal onClose={onClose} testId="ref-callback-auto-focus-ref-modal" autoFocus={ref}>
			<ModalHeader hasCloseButton>
				<ModalTitle>Modal with an autoFocus ref set in a ref callback</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<input aria-label="Raw" data-testid="ref-callback-auto-focus-ref-input" ref={setRef} />
			</ModalBody>
		</Modal>
	);
}

function LateContentModal({ onClose }: { onClose: () => void }) {
	const isLoaded = useIsLoaded();
	return (
		<Modal onClose={onClose} testId="late-content-modal">
			{/* No close button, so the modal has nothing to focus when it opens. */}
			<ModalHeader>
				<ModalTitle>Late content</ModalTitle>
			</ModalHeader>
			<ModalBody>
				{isLoaded ? (
					<Button testId="late-content-modal-action" onClick={onClose}>
						Action
					</Button>
				) : (
					<p>Loading</p>
				)}
			</ModalBody>
		</Modal>
	);
}

function LateAutoFocusRefModal({ onClose }: { onClose: () => void }) {
	const isLoaded = useIsLoaded();
	const ref = useRef<HTMLButtonElement>(null);
	return (
		<Modal onClose={onClose} testId="late-auto-focus-ref-modal" autoFocus={ref}>
			{/* No close button, so the modal has nothing to focus when it opens. */}
			<ModalHeader>
				<ModalTitle>Late autoFocus ref</ModalTitle>
			</ModalHeader>
			<ModalBody>
				{isLoaded ? (
					<Button testId="late-auto-focus-ref-target" ref={ref}>
						Target
					</Button>
				) : (
					<p>Loading</p>
				)}
			</ModalBody>
		</Modal>
	);
}

// Taller than the body can show, so the body scrolls.
function LongText() {
	return (
		<>
			{Array.from({ length: 30 }, (_, index) => (
				<p key={index}>Paragraph {index + 1}. This text makes the modal body scroll.</p>
			))}
		</>
	);
}

function ScrollingFormModal({ onClose }: { onClose: () => void }) {
	return (
		<Modal onClose={onClose} testId="scrolling-form-modal">
			{/* No close button, so the scrollable body comes before the first field. */}
			<ModalHeader>
				<ModalTitle>Scrolling form</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<Textfield aria-label="Name" testId="scrolling-form-field" />
				<LongText />
			</ModalBody>
			<ModalFooter>
				<Button testId="scrolling-form-cancel" appearance="subtle" onClick={onClose}>
					Cancel
				</Button>
			</ModalFooter>
		</Modal>
	);
}

function ScrollingTextModal({ onClose }: { onClose: () => void }) {
	return (
		<Modal onClose={onClose} testId="scrolling-text-modal">
			{/* No close button and no field: the first footer button comes after the body. */}
			<ModalHeader>
				<ModalTitle>Scrolling text</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<LongText />
			</ModalBody>
			<ModalFooter>
				<Button testId="scrolling-text-cancel" appearance="subtle" onClick={onClose}>
					Cancel
				</Button>
				<Button testId="scrolling-text-primary" appearance="primary" onClick={onClose}>
					Done
				</Button>
			</ModalFooter>
		</Modal>
	);
}

function ScrollingNativeAutofocusModal({ onClose }: { onClose: () => void }) {
	// Sets the native `autofocus` attribute in the commit that opens the modal, after the show.
	const setNativeAutofocus = useCallback((element: HTMLInputElement | null) => {
		element?.setAttribute('autofocus', '');
	}, []);
	return (
		<Modal onClose={onClose} testId="scrolling-native-autofocus-modal">
			{/* No close button, so the scrollable body comes before the fields. */}
			<ModalHeader>
				<ModalTitle>Scrolling form with native autofocus</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<Textfield aria-label="Name" testId="scrolling-native-autofocus-first" />
				<input
					aria-label="Summary"
					data-testid="scrolling-native-autofocus-field"
					ref={setNativeAutofocus}
				/>
				<LongText />
			</ModalBody>
			<ModalFooter>
				<Button testId="scrolling-native-autofocus-cancel" appearance="subtle" onClick={onClose}>
					Cancel
				</Button>
			</ModalFooter>
		</Modal>
	);
}

function ScrollingTextOnlyModal({ onClose }: { onClose: () => void }) {
	return (
		<Modal onClose={onClose} testId="scrolling-text-only-modal">
			{/* No close button, no field and no footer: nothing in the modal can take focus. */}
			<ModalHeader>
				<ModalTitle>Scrolling text only</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<LongText />
			</ModalBody>
		</Modal>
	);
}

function ScrollingLateAutofocusModal({ onClose }: { onClose: () => void }) {
	// Sets the native `autofocus` attribute after the commit that opens the modal.
	const ref = useRef<HTMLInputElement>(null);
	useEffect(() => {
		ref.current?.setAttribute('autofocus', '');
	}, []);
	return (
		<Modal onClose={onClose} testId="scrolling-late-autofocus-modal">
			{/* No close button, so the scrollable body comes before the fields. */}
			<ModalHeader>
				<ModalTitle>Scrolling form with a late native autofocus</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<Textfield aria-label="Name" testId="scrolling-late-autofocus-first" />
				<input aria-label="Summary" data-testid="scrolling-late-autofocus-field" ref={ref} />
				<LongText />
			</ModalBody>
		</Modal>
	);
}

function ScrollingAutoFocusFieldModal({ onClose }: { onClose: () => void }) {
	// How many times the `autoFocus` field took focus.
	const [focusCount, setFocusCount] = useState(0);
	return (
		<Modal onClose={onClose} testId="scrolling-autofocus-field-modal">
			{/* No close button, so the scrollable body comes before the fields. */}
			<ModalHeader>
				<ModalTitle>Scrolling form with an autoFocus field</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<Textfield aria-label="Name" testId="scrolling-autofocus-field-first" />
				<Textfield
					aria-label="Summary"
					testId="scrolling-autofocus-field-target"
					autoFocus
					onFocus={() => setFocusCount((count) => count + 1)}
				/>
				<p data-testid="scrolling-autofocus-field-focus-count">{focusCount}</p>
				<LongText />
			</ModalBody>
		</Modal>
	);
}

function focusOnAttach(element: HTMLElement | null) {
	element?.focus();
}

function ScrollingHeadingModal({ onClose }: { onClose: () => void }) {
	return (
		<Modal onClose={onClose} testId="scrolling-heading-modal">
			{/* No close button, so the scrollable body comes before the heading and the field. */}
			<ModalHeader>
				<ModalTitle>Scrolling form with a heading that takes focus</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<h2 tabIndex={-1} data-testid="scrolling-heading-target" ref={focusOnAttach}>
					Details
				</h2>
				<Textfield aria-label="Name" testId="scrolling-heading-field" />
				<LongText />
			</ModalBody>
		</Modal>
	);
}

function ScrollingAutoFocusRefModal({ onClose }: { onClose: () => void }) {
	const ref = useRef<HTMLInputElement>(null);
	return (
		<Modal onClose={onClose} testId="scrolling-auto-focus-ref-modal" autoFocus={ref}>
			{/* No close button, so the scrollable body comes before the fields. */}
			<ModalHeader>
				<ModalTitle>Scrolling form with an autoFocus ref</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<Textfield aria-label="Name" testId="scrolling-auto-focus-ref-first" />
				<input aria-label="Summary" data-testid="scrolling-auto-focus-ref-target" ref={ref} />
				<LongText />
			</ModalBody>
		</Modal>
	);
}

const timingTriggers: ReadonlyArray<{ variant: TVariant; label: string }> = [
	{ variant: 'several-autofocus', label: 'Open modal with several autoFocus fields' },
	{ variant: 'late-autofocus-field', label: 'Open modal with a field that mounts later' },
	{ variant: 'auto-focus-ref-over-field', label: 'Open modal with an autoFocus ref and field' },
	{ variant: 'ref-callback-auto-focus-ref', label: 'Open modal with a ref callback autoFocus ref' },
	{ variant: 'late-content', label: 'Open modal with content that loads later' },
	{ variant: 'late-auto-focus-ref', label: 'Open modal with an autoFocus ref that loads later' },
	{ variant: 'scrolling-form', label: 'Open modal with a scrolling form' },
	{ variant: 'scrolling-text', label: 'Open modal with scrolling text' },
	{ variant: 'scrolling-text-only', label: 'Open modal with scrolling text only' },
	{
		variant: 'scrolling-native-autofocus',
		label: 'Open modal with a scrolling form and native autofocus',
	},
	{
		variant: 'scrolling-late-autofocus',
		label: 'Open modal with a scrolling form and late native autofocus',
	},
	{
		variant: 'scrolling-autofocus-field',
		label: 'Open modal with a scrolling form and an autoFocus field',
	},
	{ variant: 'scrolling-heading', label: 'Open modal with a scrolling form and a heading' },
	{
		variant: 'scrolling-auto-focus-ref',
		label: 'Open modal with a scrolling form and an autoFocus ref',
	},
];

export default function TestingInitialFocusMatrix(): React.ReactNode {
	const [openVariant, setOpenVariant] = useState<TVariant>('none');
	const autoFocusRef = useRef<HTMLInputElement>(null);

	const close = useCallback(() => setOpenVariant('none'), []);

	const setNativeAutofocus = useCallback((node: HTMLInputElement | null) => {
		if (node === null) {
			return;
		}
		// React 18 does not reflect the JSX `autoFocus` prop as the HTML
		// `autofocus` attribute, which is what `getInitialFocusTarget` looks
		// for via `container.querySelector('[autofocus]')`. Set it explicitly
		// so this fixture exercises the autofocus branch.
		node.setAttribute('autofocus', '');
	}, []);

	return (
		<div>
			<Button
				aria-haspopup="dialog"
				onClick={() => setOpenVariant('default')}
				testId="default-modal-trigger"
			>
				Open default modal
			</Button>

			<Button
				aria-haspopup="dialog"
				onClick={() => setOpenVariant('native-autofocus')}
				testId="native-autofocus-modal-trigger"
			>
				Open modal with native autofocus
			</Button>

			<Button
				aria-haspopup="dialog"
				onClick={() => setOpenVariant('auto-focus-ref')}
				testId="auto-focus-ref-modal-trigger"
			>
				Open modal with autoFocus ref
			</Button>

			{timingTriggers.map(({ variant, label }) => (
				<Button
					key={variant}
					aria-haspopup="dialog"
					onClick={() => setOpenVariant(variant)}
					testId={`${variant}-modal-trigger`}
				>
					{label}
				</Button>
			))}

			<ModalTransition>
				{openVariant === 'default' && (
					<Modal onClose={close} testId="default-modal">
						<ModalHeader hasCloseButton>
							<ModalTitle>Default modal</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<p>No native autofocus element; expect first focusable to win.</p>
						</ModalBody>
						<ModalFooter>
							<Button testId="default-modal-secondary" appearance="subtle" onClick={close}>
								Secondary
							</Button>
							<Button testId="default-modal-primary" appearance="primary" onClick={close}>
								Close
							</Button>
						</ModalFooter>
					</Modal>
				)}

				{openVariant === 'native-autofocus' && (
					<Modal onClose={close} testId="native-autofocus-modal">
						<ModalHeader hasCloseButton>
							<ModalTitle>Modal with native autofocus</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<label htmlFor="native-autofocus-input">Name</label>
							<input
								id="native-autofocus-input"
								data-testid="native-autofocus-input"
								ref={setNativeAutofocus}
								type="text"
							/>
						</ModalBody>
						<ModalFooter>
							<Button testId="native-autofocus-modal-close" onClick={close}>
								Close
							</Button>
						</ModalFooter>
					</Modal>
				)}

				{openVariant === 'auto-focus-ref' && (
					<Modal onClose={close} testId="auto-focus-ref-modal" autoFocus={autoFocusRef}>
						<ModalHeader hasCloseButton>
							<ModalTitle>Modal with autoFocus ref</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<label htmlFor="auto-focus-ref-input">Name</label>
							<input
								id="auto-focus-ref-input"
								data-testid="auto-focus-ref-input"
								ref={autoFocusRef}
								type="text"
							/>
						</ModalBody>
						<ModalFooter>
							<Button testId="auto-focus-ref-modal-close" onClick={close}>
								Close
							</Button>
						</ModalFooter>
					</Modal>
				)}

				{openVariant === 'several-autofocus' && (
					<Modal onClose={close} testId="several-autofocus-modal">
						<ModalHeader hasCloseButton>
							<ModalTitle>Modal with several autoFocus fields</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<Textfield aria-label="First" testId="several-autofocus-first" autoFocus />
							<Textfield aria-label="Second" testId="several-autofocus-second" autoFocus />
						</ModalBody>
					</Modal>
				)}

				{openVariant === 'late-autofocus-field' && <LateAutofocusFieldModal onClose={close} />}

				{openVariant === 'auto-focus-ref-over-field' && (
					<AutoFocusRefOverFieldModal onClose={close} />
				)}

				{openVariant === 'ref-callback-auto-focus-ref' && (
					<RefCallbackAutoFocusRefModal onClose={close} />
				)}

				{openVariant === 'late-content' && <LateContentModal onClose={close} />}

				{openVariant === 'late-auto-focus-ref' && <LateAutoFocusRefModal onClose={close} />}

				{openVariant === 'scrolling-form' && <ScrollingFormModal onClose={close} />}

				{openVariant === 'scrolling-text' && <ScrollingTextModal onClose={close} />}

				{openVariant === 'scrolling-text-only' && <ScrollingTextOnlyModal onClose={close} />}

				{openVariant === 'scrolling-native-autofocus' && (
					<ScrollingNativeAutofocusModal onClose={close} />
				)}

				{openVariant === 'scrolling-late-autofocus' && (
					<ScrollingLateAutofocusModal onClose={close} />
				)}

				{openVariant === 'scrolling-autofocus-field' && (
					<ScrollingAutoFocusFieldModal onClose={close} />
				)}

				{openVariant === 'scrolling-heading' && <ScrollingHeadingModal onClose={close} />}

				{openVariant === 'scrolling-auto-focus-ref' && (
					<ScrollingAutoFocusRefModal onClose={close} />
				)}
			</ModalTransition>
		</div>
	);
}
