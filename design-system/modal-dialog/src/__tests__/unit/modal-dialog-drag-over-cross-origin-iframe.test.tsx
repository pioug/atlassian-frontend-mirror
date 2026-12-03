import React from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render } from '@atlassian/testing-library/testing-library/react';

import ModalBody from '../../modal-body';
import ModalDialog from '../../modal-dialog';

jest.mock('@atlaskit/ds-lib/warn-once');

const noop = () => {};

function pressDown(element: HTMLElement) {
	fireEvent.pointerDown(element);
	fireEvent.mouseDown(element);
}

function release(element: HTMLElement) {
	fireEvent.pointerUp(element);
	fireEvent.mouseUp(element);
}

// The fix sets an inline style on the iframe. The computed style (`toHaveStyle`) is no use here: on
// the top-layer path jsdom gives the body `pointer-events: none`, and the iframe inherits it.
function getInlinePointerEvents(iframe: HTMLIFrameElement): string {
	return iframe.style.getPropertyValue('pointer-events');
}

/**
 * The fix is `useDisableDraggingToCrossOriginIFrames` of `@atlaskit/top-layer`, and its tests are
 * there. These tests are for what `ModalDialog` gives: the fix is on while a modal is mounted.
 */
describe.each([false, true])(
	'ModalDialog drag and drop over an iframe of another origin (platform-dst-top-layer=%s)',
	(isTopLayer) => {
		let iframe: HTMLIFrameElement;

		beforeEach(() => {
			if (isTopLayer) {
				passGate('platform-dst-top-layer');
			} else {
				failGate('platform-dst-top-layer');
			}
			iframe = document.createElement('iframe');
			iframe.src = 'https://atlassian.design';
			document.body.append(iframe);
		});

		afterEach(() => {
			release(document.body);
			iframe.remove();
		});

		it('should turn off the pointer events of the iframe while a drag can start in the modal', () => {
			render(
				<ModalDialog testId="modal" label="Test modal" onClose={noop}>
					<ModalBody>
						<div draggable="true" data-testid="draggable">
							Drag me
						</div>
					</ModalBody>
				</ModalDialog>,
			);
			const draggable = screen.getByTestId('draggable');

			pressDown(draggable);

			expect(getInlinePointerEvents(iframe)).toBe('none');

			release(draggable);

			expect(getInlinePointerEvents(iframe)).toBe('');
		});

		it('should leave the iframe alone after the modal is removed', () => {
			const { unmount } = render(
				<ModalDialog testId="modal" label="Test modal" onClose={noop}>
					<ModalBody>Content</ModalBody>
				</ModalDialog>,
			);
			const draggable = document.createElement('div');
			draggable.setAttribute('draggable', 'true');
			document.body.append(draggable);

			unmount();
			pressDown(draggable);

			expect(getInlinePointerEvents(iframe)).toBe('');

			draggable.remove();
		});
	},
);
