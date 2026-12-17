import React, { type ReactNode, useState } from 'react';

import { Dialog } from '@atlaskit/top-layer/dialog-content';

/**
 * A component that renders an open `Dialog`. The sections mount it only while it is open:
 * `{isOpen && <SubjectDialog />}`, which unmounts the `Dialog` as `{isOpen && <Dialog isOpen />}`
 * does.
 */
function SubjectDialog({
	label,
	testId,
	onClose,
	children,
}: {
	label: string;
	testId: string;
	onClose: (args: { reason: string }) => void;
	children: ReactNode;
}): ReactNode {
	return (
		<Dialog isOpen onClose={onClose} label={label} testId={testId}>
			{children}
		</Dialog>
	);
}

function BasicSection(): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	const [closeReason, setCloseReason] = useState('none');
	return (
		<div>
			<button type="button" data-testid="basic-trigger" onClick={() => setIsOpen(true)}>
				Open dialog
			</button>
			<button type="button" data-testid="basic-outside">
				Outside
			</button>
			<output data-testid="basic-close-reason">{closeReason}</output>
			{isOpen && (
				<SubjectDialog
					label="Basic dialog"
					testId="basic-dialog"
					onClose={({ reason }) => {
						setCloseReason(reason);
						setIsOpen(false);
					}}
				>
					<button type="button" data-testid="basic-done" onClick={() => setIsOpen(false)}>
						Done
					</button>
				</SubjectDialog>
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
				Open outer dialog
			</button>
			{isOuterOpen && (
				<SubjectDialog
					label="Outer dialog"
					testId="outer-dialog"
					onClose={() => setIsOuterOpen(false)}
				>
					<button type="button" data-testid="inner-trigger" onClick={() => setIsInnerOpen(true)}>
						Open inner dialog
					</button>
					{isInnerOpen && (
						<SubjectDialog
							label="Inner dialog"
							testId="inner-dialog"
							onClose={() => setIsInnerOpen(false)}
						>
							<button type="button">Inner content</button>
						</SubjectDialog>
					)}
				</SubjectDialog>
			)}
		</div>
	);
}

function InMountedDialogSection(): ReactNode {
	const [isHostOpen, setIsHostOpen] = useState(false);
	const [isChildOpen, setIsChildOpen] = useState(false);
	return (
		<div>
			<button type="button" data-testid="host-trigger" onClick={() => setIsHostOpen(true)}>
				Open host dialog
			</button>
			<Dialog
				isOpen={isHostOpen}
				onClose={() => setIsHostOpen(false)}
				label="Host dialog"
				testId="host-dialog"
			>
				<button type="button" data-testid="child-trigger" onClick={() => setIsChildOpen(true)}>
					Open child dialog
				</button>
				{isChildOpen && (
					<SubjectDialog
						label="Child dialog"
						testId="child-dialog"
						onClose={() => setIsChildOpen(false)}
					>
						<button type="button" data-testid="child-done" onClick={() => setIsChildOpen(false)}>
							Done
						</button>
					</SubjectDialog>
				)}
			</Dialog>
		</div>
	);
}

type TStep = 'closed' | 'first' | 'second';

function ReplaceSection(): ReactNode {
	const [step, setStep] = useState<TStep>('closed');
	return (
		<div>
			<button type="button" data-testid="steps-trigger" onClick={() => setStep('first')}>
				Start steps
			</button>
			{step === 'first' && (
				<SubjectDialog label="First step" testId="first-dialog" onClose={() => setStep('closed')}>
					<button type="button" data-testid="first-next" onClick={() => setStep('second')}>
						Next
					</button>
				</SubjectDialog>
			)}
			{step === 'second' && (
				<SubjectDialog label="Second step" testId="second-dialog" onClose={() => setStep('closed')}>
					<button type="button" data-testid="second-finish" onClick={() => setStep('closed')}>
						Finish
					</button>
				</SubjectDialog>
			)}
		</div>
	);
}

/**
 * Test fixture for a `Dialog` that the consumer mounts only while it is open. This is not the
 * supported pattern, as the exit animation cannot play. The dialog must still show as a modal,
 * return focus, and leave the next Escape to the layer below.
 *
 * See `__tests__/playwright/dialog-unmount-while-open.spec.tsx`.
 */
export default function TestingDialogUnmountWhileOpen(): ReactNode {
	return (
		<div>
			<BasicSection />
			<NestedSection />
			<InMountedDialogSection />
			<ReplaceSection />
		</div>
	);
}
