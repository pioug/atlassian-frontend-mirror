/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactNode, useState } from 'react';

import { css, jsx } from '@compiled/react';

import { Dialog } from '@atlaskit/top-layer/dialog-content';
import { DialogScrollLock } from '@atlaskit/top-layer/dialog-scroll-lock';

const tallContentStyles = css({
	height: '300vh',
});

/**
 * Test fixture: two `DialogScrollLock`s that are active at the same time.
 *
 * The first dialog opens two more dialogs. Each dialog has its own lock:
 * - The nested dialog is inside the first dialog, as when a modal draws a second modal in its
 *   content. A button in it closes the first dialog, and that closes the nested dialog too.
 * - The second dialog is beside the first dialog. A button in it closes the first dialog, and the
 *   second dialog stays open.
 *
 * In both cases the first lock is released before the lock that came after it.
 */
export default function TestingDialogScrollLockNested(): ReactNode {
	const [isFirstOpen, setIsFirstOpen] = useState(false);
	const [isNestedOpen, setIsNestedOpen] = useState(false);
	const [isSecondOpen, setIsSecondOpen] = useState(false);

	return (
		<div>
			<button type="button" data-testid="first-trigger" onClick={() => setIsFirstOpen(true)}>
				Open first dialog
			</button>
			<div css={tallContentStyles}>Tall content, so that the page can scroll</div>

			<Dialog
				isOpen={isFirstOpen}
				onClose={() => setIsFirstOpen(false)}
				label="First dialog"
				testId="first-dialog"
			>
				<DialogScrollLock isOpen={isFirstOpen} />
				<button type="button" data-testid="nested-trigger" onClick={() => setIsNestedOpen(true)}>
					Open nested dialog
				</button>
				<button type="button" data-testid="second-trigger" onClick={() => setIsSecondOpen(true)}>
					Open second dialog
				</button>
				<Dialog
					isOpen={isNestedOpen}
					onClose={() => setIsNestedOpen(false)}
					label="Nested dialog"
					testId="nested-dialog"
				>
					<DialogScrollLock isOpen={isNestedOpen} />
					<button
						type="button"
						data-testid="nested-close-first"
						onClick={() => setIsFirstOpen(false)}
					>
						Close the first dialog
					</button>
				</Dialog>
			</Dialog>

			<Dialog
				isOpen={isSecondOpen}
				onClose={() => setIsSecondOpen(false)}
				label="Second dialog"
				testId="second-dialog"
			>
				<DialogScrollLock isOpen={isSecondOpen} />
				<button
					type="button"
					data-testid="second-close-first"
					onClick={() => setIsFirstOpen(false)}
				>
					Close the first dialog
				</button>
				<button type="button" data-testid="second-close" onClick={() => setIsSecondOpen(false)}>
					Close this dialog
				</button>
			</Dialog>
		</div>
	);
}
