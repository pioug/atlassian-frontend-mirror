import React from 'react';

import { skipA11yAudit } from '@af/accessibility-testing/skip-a11y-audit';
import noop from '@atlaskit/ds-lib/noop';
// The public entry points, as a product modal imports them.
import { type ModalAttributes, ModalContext } from '@atlaskit/modal-dialog/context';
import { ScrollContext } from '@atlaskit/modal-dialog/scroll-context';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render } from '@atlassian/testing-library/testing-library/react';

import ModalBody from '../../modal-body';
import ModalFooter from '../../modal-footer';
import ModalHeader from '../../modal-header';
import ModalTitle from '../../modal-title';

jest.mock('raf-schd', () => (fn: Function) => fn);
jest.mock('@atlaskit/ds-lib/warn-once');

const MODAL_CONTEXT_ERROR =
	'@atlaskit/modal-dialog: Modal context unavailable – this component needs to be a child of ModalDialog.';
const SCROLL_CONTEXT_ERROR =
	'@atlaskit/modal-dialog: Scroll context unavailable – this component needs to be a child of ModalDialog.';

const parts: [name: string, element: React.ReactElement][] = [
	['ModalHeader', <ModalHeader>Lone header</ModalHeader>],
	['ModalTitle', <ModalTitle>Lone title</ModalTitle>],
	['ModalBody', <ModalBody>Lone body</ModalBody>],
	['ModalFooter', <ModalFooter>Lone footer</ModalFooter>],
];

/**
 * A modal that is not a `ModalDialog`. It gives the parts the two contexts that a `ModalDialog`
 * gives them. Both are public entry points.
 */
function ProductModal({
	children,
	onClose = noop,
	hasScrollContext = true,
}: {
	children: React.ReactNode;
	onClose?: ModalAttributes['onClose'];
	hasScrollContext?: boolean;
}) {
	const parts = hasScrollContext ? (
		<ScrollContext.Provider value={false}>{children}</ScrollContext.Provider>
	) : (
		children
	);

	return (
		<ModalContext.Provider
			value={{
				testId: 'product-modal',
				titleId: 'product-modal-title',
				onClose,
				hasProvidedOnClose: true,
				isFullScreen: false,
			}}
		>
			{parts}
		</ModalContext.Provider>
	);
}

/**
 * React logs the error that a render throws.
 */
function silenceConsoleError() {
	jest.spyOn(console, 'error').mockImplementation(noop);
}

describe('the parts of a modal outside a ModalDialog', () => {
	beforeEach(() => {
		skipA11yAudit();
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('with no modal context', () => {
		it.each(parts)('%s throws', (_name, element) => {
			silenceConsoleError();

			expect(() => render(element)).toThrow(MODAL_CONTEXT_ERROR);
		});
	});

	describe('in a modal that gives the modal context and the scroll context', () => {
		it('the parts get the test ids, the title id and the close handler, and the body scrolls', () => {
			const onClose = jest.fn();

			render(
				<ProductModal onClose={onClose}>
					<ModalHeader hasCloseButton>
						<ModalTitle>Title</ModalTitle>
					</ModalHeader>
					<ModalBody>Body</ModalBody>
					<ModalFooter>Footer</ModalFooter>
				</ProductModal>,
			);

			expect(screen.getByTestId('product-modal--header')).toBeInTheDocument();
			expect(screen.getByTestId('product-modal--footer')).toBeInTheDocument();
			expect(screen.getByTestId('product-modal--title-text')).toHaveAttribute(
				'id',
				'product-modal-title',
			);

			const body = screen.getByTestId('product-modal--body');
			expect(body).toHaveTextContent('Body');
			expect(screen.getByTestId('product-modal--scrollable')).toContainElement(body);

			fireEvent.click(screen.getByTestId('product-modal--close-button'));
			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('ModalBody throws when the modal gives no scroll context', () => {
			silenceConsoleError();

			expect(() =>
				render(
					<ProductModal hasScrollContext={false}>
						<ModalBody>Body</ModalBody>
					</ProductModal>,
				),
			).toThrow(SCROLL_CONTEXT_ERROR);
		});
	});
});
