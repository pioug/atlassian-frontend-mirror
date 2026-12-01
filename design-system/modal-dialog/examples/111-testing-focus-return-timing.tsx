import React, { type ReactNode, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import Select from '@atlaskit/select/default';
import Textfield from '@atlaskit/textfield/text-field';

const options = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
];

type TOpener = 'select' | 'button' | 'text field';

// A key that types nothing. The text field opens the modal with it, so it has focus at the open.
const textFieldOpenKey = 'F8';

/**
 * A modal with an opener that tracks its focus in React state.
 *
 * - The select opener opens the modal when an option is chosen, so its input has focus at the open.
 *   `react-select` shows its focus style from React state (`<testId>-select__control--is-focused`).
 * - The button opener counts its React `onFocus` calls in `<testId>-button-focus-count`.
 * - The text field opener (`<testId>-textfield`) opens the modal with F8. The tests check that typed
 *   keys reach it after the modal closes.
 *
 * With `hasTransition`, the modal closes through `ModalTransition`. Without it, the modal unmounts
 * while it is open.
 */
function Scenario({
	testId,
	hasTransition,
}: {
	testId: string;
	hasTransition: boolean;
}): ReactNode {
	const [opener, setOpener] = useState<TOpener | null>(null);
	const [focusCount, setFocusCount] = useState(0);

	function close(): void {
		setOpener(null);
	}

	const modal = opener ? (
		<Modal onClose={close} testId={`${testId}-modal`}>
			<ModalHeader hasCloseButton>
				<ModalTitle>Focus return</ModalTitle>
			</ModalHeader>
			<ModalBody>The opener is the {opener}.</ModalBody>
			<ModalFooter>
				<Button testId={`${testId}-cancel`} onClick={close}>
					Cancel
				</Button>
			</ModalFooter>
		</Modal>
	) : null;

	return (
		<div>
			<label htmlFor={`${testId}-select-input`}>
				City ({hasTransition ? 'with ModalTransition' : 'no ModalTransition'})
			</label>
			<Select
				inputId={`${testId}-select-input`}
				classNamePrefix={`${testId}-select`}
				options={options}
				// The same option can open the modal again.
				value={null}
				// Keeps focus on the input when an option is chosen. Playwright WebKit counts as a touch
				// device, where the select blurs its input.
				blurInputOnSelect={false}
				onChange={() => setOpener('select')}
			/>
			<button
				type="button"
				data-testid={`${testId}-button`}
				onClick={() => setOpener('button')}
				onFocus={() => setFocusCount((count) => count + 1)}
			>
				Open modal
			</button>
			<output data-testid={`${testId}-button-focus-count`}>{focusCount}</output>
			<Textfield
				testId={`${testId}-textfield`}
				aria-label={`Text field (${hasTransition ? 'with ModalTransition' : 'no ModalTransition'})`}
				onKeyDown={(event) => {
					if (event.key === textFieldOpenKey) {
						setOpener('text field');
					}
				}}
			/>
			{hasTransition ? <ModalTransition>{modal}</ModalTransition> : modal}
		</div>
	);
}

/**
 * Test fixture: when a modal closes, focus returns to its opener, and a component that tracks focus
 * in React state sees the return. See `@atlaskit/top-layer`
 * `notes/decisions/focus-return-after-the-commit.md`.
 */
export default function TestingFocusReturnTiming(): ReactNode {
	return (
		<div>
			<Scenario testId="unmount" hasTransition={false} />
			<Scenario testId="transition" hasTransition />
		</div>
	);
}
