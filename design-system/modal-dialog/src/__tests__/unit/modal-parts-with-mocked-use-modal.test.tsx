import React from 'react';

import { skipA11yAudit } from '@af/accessibility-testing/skip-a11y-audit';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render } from '@atlassian/testing-library/testing-library/react';

import ModalFooter from '../../modal-footer';
import ModalHeader from '../../modal-header';
import ModalTitle from '../../modal-title';

const mockOnClose = jest.fn();

// Product tests mock `useModal` and render the parts with no `ModalDialog` around them. The parts
// must keep reading the modal through that hook.
jest.mock('../../hooks', () => ({
	useModal: () => ({
		testId: 'mocked',
		titleId: 'mocked-title-id',
		onClose: mockOnClose,
		hasProvidedOnClose: true,
		isFullScreen: false,
	}),
}));

describe('the parts of a modal with a mocked useModal', () => {
	beforeEach(() => {
		skipA11yAudit();
		mockOnClose.mockClear();
	});

	it('get the test ids, the title id and the close handler from the hook', () => {
		render(
			<React.Fragment>
				<ModalHeader hasCloseButton>
					<ModalTitle>Title</ModalTitle>
				</ModalHeader>
				<ModalFooter>Footer</ModalFooter>
			</React.Fragment>,
		);

		expect(screen.getByTestId('mocked--header')).toBeInTheDocument();
		expect(screen.getByTestId('mocked--footer')).toBeInTheDocument();
		expect(screen.getByTestId('mocked--title-text')).toHaveAttribute('id', 'mocked-title-id');

		fireEvent.click(screen.getByTestId('mocked--close-button'));
		expect(mockOnClose).toHaveBeenCalledTimes(1);
	});
});
