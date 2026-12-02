import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { PopupSelect } from '@atlaskit/select/popup-select';

const options = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
];

/**
 * A row with a control before and after an uncontrolled `PopupSelect` trigger.
 */
function Row({
	id,
	hasWrapperTrigger,
	hasFooter,
}: {
	id: string;
	hasWrapperTrigger?: boolean;
	hasFooter?: boolean;
}) {
	return (
		<Inline space="space.100">
			<Button testId={`${id}-before`}>Before</Button>
			<PopupSelect
				options={options}
				label="Cities"
				testId={`${id}-popup`}
				footer={hasFooter ? <Button testId={`${id}-footer`}>Footer</Button> : undefined}
				target={({ isOpen: _isOpen, ref, ...triggerProps }) =>
					hasWrapperTrigger ? (
						// The `ref` is on a `div` that cannot take focus, as some product triggers do.
						<div ref={ref}>
							<Button testId={`${id}-trigger`}>Choose a city</Button>
						</div>
					) : (
						<Button {...triggerProps} ref={ref} testId={`${id}-trigger`}>
							Choose a city
						</Button>
					)
				}
			/>
			<Button testId={`${id}-after`}>After</Button>
		</Inline>
	);
}

/**
 * Test fixture: Tab and Shift+Tab in a `PopupSelect` close it, and focus moves on from the trigger.
 * The rows have a trigger that takes focus, a `div` around the trigger button, a popup with a
 * footer control, and a trigger in a modal dialog.
 */
export default function TestingPopupSelectTabOut(): React.JSX.Element {
	const [isModalOpen, setIsModalOpen] = useState(false);

	return (
		<Stack space="space.200">
			<Row id="page" />
			<Row id="wrapper" hasWrapperTrigger />
			<Row id="footer" hasFooter />
			<Button testId="open-modal" onClick={() => setIsModalOpen(true)}>
				Open modal
			</Button>
			<ModalTransition>
				{isModalOpen && (
					<ModalDialog onClose={() => setIsModalOpen(false)} testId="modal">
						<ModalHeader hasCloseButton>
							<ModalTitle>Choose a city</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<Row id="modal" />
						</ModalBody>
					</ModalDialog>
				)}
			</ModalTransition>
		</Stack>
	);
}
