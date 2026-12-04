import React, { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { bind } from 'bind-event-listener';

import { Dialog } from '@atlaskit/top-layer/dialog-content';

function getNextTrapButton({
	buttons,
	current,
	isBackwards,
}: {
	buttons: HTMLButtonElement[];
	current: HTMLButtonElement;
	isBackwards: boolean;
}): HTMLButtonElement | null {
	const index = buttons.indexOf(current);
	if (index === -1) {
		return null;
	}
	const step = isBackwards ? -1 : 1;
	return buttons[(index + step + buttons.length) % buttons.length] ?? null;
}

/**
 * Test fixture: a modal `Dialog` with a third-party focus trap inside it.
 *
 * The trap listens for Tab on `document` in the capture phase, as `focus-trap` does (for example
 * in the editor's media picker). It cancels the Tab and moves focus between its own two buttons.
 * The dialog's focus wrap runs after it and must not move focus again.
 */
export default function TestingDialogCancelledTab(): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	const trapRef = useRef<HTMLDivElement>(null);

	const handleClose = useCallback(() => {
		setIsOpen(false);
	}, []);

	useEffect(() => {
		if (!isOpen) {
			return;
		}
		return bind(document, {
			type: 'keydown',
			listener(event: KeyboardEvent) {
				const trap = trapRef.current;
				if (event.key !== 'Tab' || !trap || !(event.target instanceof HTMLButtonElement)) {
					return;
				}
				const next = getNextTrapButton({
					buttons: Array.from(trap.querySelectorAll('button')),
					current: event.target,
					isBackwards: event.shiftKey,
				});
				if (!next) {
					return;
				}
				event.preventDefault();
				next.focus();
			},
			options: { capture: true },
		});
	}, [isOpen]);

	return (
		<div>
			<button type="button" data-testid="dialog-trigger" onClick={() => setIsOpen(true)}>
				Open dialog
			</button>
			<Dialog onClose={handleClose} isOpen={isOpen} label="Cancelled Tab test" testId="dialog">
				<button type="button" data-testid="dialog-button-before">
					Before the trap
				</button>
				<div ref={trapRef} data-testid="trap">
					<button type="button" data-testid="trap-button-a">
						Trap A
					</button>
					<button type="button" data-testid="trap-button-b">
						Trap B
					</button>
				</div>
				<button type="button" data-testid="dialog-button-after">
					After the trap
				</button>
			</Dialog>
		</div>
	);
}
