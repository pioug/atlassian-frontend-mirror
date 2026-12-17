/* eslint-disable @atlaskit/design-system/no-conditional-popover-or-dialog -- this fixture tests layers that unmount while they are open */
import React, { type ReactNode, useRef, useState } from 'react';

import { Dialog } from '@atlaskit/top-layer/dialog-content';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';

function ManualSection({ onOpenDialog }: { onOpenDialog: () => void }): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	const popoverRef = useRef<HTMLDivElement>(null);
	useManualLightDismiss({ isOpen, popoverRef, onClose: () => setIsOpen(false) });
	return (
		<div>
			<button type="button" data-testid="manual-trigger" onClick={() => setIsOpen(true)}>
				Open manual popover
			</button>
			{isOpen && (
				<Popover
					ref={popoverRef}
					mode="manual"
					isOpen
					role="dialog"
					label="Manual popover"
					testId="manual-popover"
				>
					<button type="button" data-testid="manual-done" onClick={() => setIsOpen(false)}>
						Done
					</button>
					<button
						type="button"
						data-testid="manual-done-open-dialog"
						onClick={() => {
							setIsOpen(false);
							onOpenDialog();
						}}
					>
						Done and open dialog
					</button>
				</Popover>
			)}
		</div>
	);
}

function AutoSection(): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<div>
			<button type="button" data-testid="auto-trigger" onClick={() => setIsOpen(true)}>
				Open auto popover
			</button>
			{isOpen && (
				<Popover
					isOpen
					onClose={() => setIsOpen(false)}
					role="dialog"
					label="Auto popover"
					testId="auto-popover"
				>
					<button type="button" data-testid="auto-done" onClick={() => setIsOpen(false)}>
						Done
					</button>
				</Popover>
			)}
		</div>
	);
}

function NestedSection(): ReactNode {
	const [isOuterOpen, setIsOuterOpen] = useState(false);
	const [isInnerOpen, setIsInnerOpen] = useState(false);
	return (
		<div>
			<button type="button" data-testid="outer-trigger" onClick={() => setIsOuterOpen(true)}>
				Open outer popover
			</button>
			<Popover
				isOpen={isOuterOpen}
				onClose={() => setIsOuterOpen(false)}
				role="dialog"
				label="Outer popover"
				testId="outer-popover"
			>
				<button type="button" data-testid="inner-trigger" onClick={() => setIsInnerOpen(true)}>
					Open inner popover
				</button>
				{isInnerOpen && (
					<Popover
						isOpen
						onClose={() => setIsInnerOpen(false)}
						role="dialog"
						label="Inner popover"
						testId="inner-popover"
					>
						<button type="button" data-testid="inner-done" onClick={() => setIsInnerOpen(false)}>
							Done
						</button>
					</Popover>
				)}
			</Popover>
		</div>
	);
}

/**
 * Test fixture for layers that the consumer mounts only while they are open
 * (`{isOpen && <Popover isOpen />}`). Not the supported pattern: the exit animation cannot play.
 * The layers must still return focus and leave the next Escape to the layer below.
 *
 * See `__tests__/playwright/unmount-while-open.spec.tsx`.
 */
export default function TestingUnmountWhileOpen(): ReactNode {
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	return (
		<div>
			<ManualSection onOpenDialog={() => setIsDialogOpen(true)} />
			<AutoSection />
			<NestedSection />
			<Dialog
				isOpen={isDialogOpen}
				onClose={() => setIsDialogOpen(false)}
				label="Dialog"
				testId="dialog"
			>
				<button type="button" data-testid="dialog-close" onClick={() => setIsDialogOpen(false)}>
					Close dialog
				</button>
			</Dialog>
		</div>
	);
}
