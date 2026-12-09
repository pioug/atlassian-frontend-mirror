import React, { type MouseEvent, type ReactNode } from 'react';

import { bind } from 'bind-event-listener';

import HomeIcon from '@atlaskit/icon/core/home';
import { screen } from '@atlassian/testing-library/screen';
import { render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import { ButtonMenuItem } from '../../button-menu-item';
import { FlyoutBody } from '../../flyout-menu-item/flyout-body';
import { FlyoutFooter } from '../../flyout-menu-item/flyout-footer';
import { FlyoutHeader } from '../../flyout-menu-item/flyout-header';
import { FlyoutMenuItem } from '../../flyout-menu-item/flyout-menu-item';
import { FlyoutMenuItemContent } from '../../flyout-menu-item/flyout-menu-item-content';
import { FlyoutMenuItemTrigger } from '../../flyout-menu-item/flyout-menu-item-trigger';
import { LinkMenuItem } from '../../link-menu-item';
import { List } from '../../list';

describe('FlyoutMenuItem', () => {
	describe('accessibility', () => {
		it('should pass a11y checks when popup is closed', async () => {
			const { baseElement } = setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await expect(baseElement).toBeAccessible();
		});

		it('should pass a11y checks when popup is open', async () => {
			const { baseElement } = setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<FlyoutHeader title="Title" closeButtonLabel="Close flyout menu" />
						<FlyoutBody>
							<NavWrapper label="secondary">
								<ButtonMenuItem>Item 1</ButtonMenuItem>
							</NavWrapper>
						</FlyoutBody>
						<FlyoutFooter />
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await expect(baseElement).toBeAccessible();
		});

		it('should have the correct aria attributes for the trigger', async () => {
			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(screen.getByRole('button', { name: 'Trigger' })).toHaveAttribute(
				'aria-haspopup',
				'dialog',
			);
			expect(screen.getByRole('button', { name: 'Trigger' })).toHaveAttribute(
				'aria-expanded',
				'false',
			);
		});

		it('should have role set to dialog for the flyout menu container', async () => {
			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));

			const dialog = await screen.findByRole('dialog');
			expect(dialog).toBeInTheDocument();
		});

		it('should have aria-labelledby set to the title id for the flyout menu container', async () => {
			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent containerTestId="container-test">
						<FlyoutHeader title="Title" closeButtonLabel="Close flyout menu" />
						<FlyoutBody>
							<List>
								<ButtonMenuItem>Item 1</ButtonMenuItem>
							</List>
						</FlyoutBody>
						<FlyoutFooter />
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));

			// Query by role: on the top-layer path the role and `aria-labelledby` are on the popover
			// host, which contains the element with the container test id.
			const container = screen.getByRole('dialog');
			expect(container).toContainElement(screen.getByTestId('container-test'));

			const title = within(container).getByText('Title');
			expect(title).toHaveAttribute('id');
			const titleId = title.getAttribute('id') as string;

			expect(container).toHaveAttribute('aria-labelledby', titleId);
		});

		it('should set aria-labelledby on the outer Popup dialog', async () => {
			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent containerTestId="dialog">
						<FlyoutHeader title="Title" closeButtonLabel="Close flyout menu" />
						<FlyoutBody>
							<List>
								<ButtonMenuItem>Item 1</ButtonMenuItem>
							</List>
						</FlyoutBody>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));

			// Query by name to avoid ambiguity when multiple elements with role="dialog" exist. On the
			// top-layer path the role is on the popover host, not on the element with the test id.
			const dialog = await screen.findByRole('dialog', { name: 'Title' });
			expect(dialog).toContainElement(screen.getByTestId('dialog'));
			expect(dialog).toHaveAttribute('aria-labelledby');

			const titleId = dialog.getAttribute('aria-labelledby') as string;
			expect(titleId).toBeTruthy();

			// The aria-labelledby should point to the heading element
			const heading = screen.getByText('Title');
			expect(heading).toHaveAttribute('id', titleId);
		});

		it('dismisses dialog on escape and returns focus to the trigger', async () => {
			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			const trigger = screen.getByRole('button', { name: 'Trigger' });
			expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
			await userEvent.click(trigger);

			const dialog = await screen.findByRole('dialog');
			expect(dialog).toBeInTheDocument();

			await userEvent.keyboard('{Escape}');

			await waitFor(() => {
				expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
			});

			expect(trigger).toHaveFocus();
		});
	});

	it('should only render the trigger by default', () => {
		setupComponent(
			<FlyoutMenuItem>
				<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
				<FlyoutMenuItemContent>
					<List>
						<ButtonMenuItem>Item 1</ButtonMenuItem>
					</List>
				</FlyoutMenuItemContent>
			</FlyoutMenuItem>,
		);

		expect(screen.getByRole('button', { name: 'Trigger' })).toBeVisible();
		expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
	});

	it('should render the trigger and popup content when defaultOpen is true', () => {
		setupComponent(
			<FlyoutMenuItem isDefaultOpen>
				<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
				<FlyoutMenuItemContent>
					<List>
						<ButtonMenuItem>Item 1</ButtonMenuItem>
					</List>
				</FlyoutMenuItemContent>
			</FlyoutMenuItem>,
		);

		expect(screen.getByRole('button', { name: 'Trigger' })).toBeVisible();
		expect(screen.getByText('Item 1')).toBeVisible();
	});

	it('should render the popup when the trigger is clicked', async () => {
		setupComponent(
			<FlyoutMenuItem>
				<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
				<FlyoutMenuItemContent>
					<List>
						<ButtonMenuItem>Item 1</ButtonMenuItem>
					</List>
				</FlyoutMenuItemContent>
			</FlyoutMenuItem>,
		);

		await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));

		expect(screen.getByText('Item 1')).toBeVisible();
	});

	it('should close the popup when the trigger is clicked and the popup is open', async () => {
		setupComponent(
			<FlyoutMenuItem isDefaultOpen>
				<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
				<FlyoutMenuItemContent>
					<List>
						<ButtonMenuItem>Item 1</ButtonMenuItem>
					</List>
				</FlyoutMenuItemContent>
			</FlyoutMenuItem>,
		);

		expect(screen.queryByText('Item 1')).toBeVisible();

		await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));

		expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
	});

	describe('flyout content should close when clicking outside of popup', () => {
		test('no event stopping', async () => {
			setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(screen.queryByText('Item 1')).toBeVisible();

			await userEvent.click(document.body);

			expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
		});
	});

	describe('Click outside of flyout', () => {
		test('bubble phase event listener stops event', async () => {
			const cleanup = bind(window, {
				type: 'click',
				listener(event) {
					event.stopImmediatePropagation();
				},
				// bubble phase listener
				options: { capture: false },
			});

			setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(screen.queryByText('Item 1')).toBeVisible();

			await userEvent.click(document.body);

			expect(screen.queryByText('Item 1')).not.toBeInTheDocument();

			cleanup();
		});

		test('high capture phase event listener stops event', async () => {
			// not adding to `window` as this event listener would be added
			// before the Popup one is added, and would stop the event before
			// the Popup could process it
			const cleanup1 = bind(document.body, {
				type: 'click',
				listener(event) {
					event.stopImmediatePropagation();
				},
				// capture phase listener
				options: { capture: true, once: true },
			});
			setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);
			// Let the popup register its deferred window listener first.
			await new Promise((resolve) => setTimeout(resolve, 0));
			// This will be added after the added window capture listener
			// used to close outside clicks, so we can add to the window
			const cleanup2 = bind(window, {
				type: 'click',
				listener(event) {
					event.stopImmediatePropagation();
				},
				// capture phase listener
				options: { capture: true, once: true },
			});

			expect(screen.queryByText('Item 1')).toBeVisible();

			await userEvent.click(document.body);

			expect(screen.queryByText('Item 1')).not.toBeInTheDocument();

			cleanup1();
			cleanup2();
		});

		test('react bubble event listener stops event', async () => {
			const onClick = jest.fn((event: MouseEvent) => event.stopPropagation());
			setupComponent(
				<>
					<div role="listitem">
						<button type="button" data-testid="my-button" onClick={onClick}>
							Hi there
						</button>
					</div>
					<FlyoutMenuItem isDefaultOpen>
						<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
						<FlyoutMenuItemContent>
							<List>
								<ButtonMenuItem>Item 1</ButtonMenuItem>
							</List>
						</FlyoutMenuItemContent>
					</FlyoutMenuItem>
				</>,
			);

			expect(screen.queryByText('Item 1')).toBeVisible();

			await userEvent.click(screen.getByTestId('my-button'));

			expect(onClick).toHaveBeenCalled();
			expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
		});

		test('react capture event listener stops event', async () => {
			const onClick = jest.fn((event: MouseEvent) => event.stopPropagation());
			setupComponent(
				<>
					<div role="listitem">
						<button type="button" data-testid="my-button" onClickCapture={onClick}>
							Hi there
						</button>
					</div>
					<FlyoutMenuItem isDefaultOpen>
						<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
						<FlyoutMenuItemContent>
							<List>
								<ButtonMenuItem>Item 1</ButtonMenuItem>
							</List>
						</FlyoutMenuItemContent>
					</FlyoutMenuItem>
				</>,
			);

			expect(screen.queryByText('Item 1')).toBeVisible();

			await userEvent.click(screen.getByTestId('my-button'));

			expect(onClick).toHaveBeenCalled();
			// The handler stops the `click` before it reaches the window. The top layer then closes in a
			// task after the press, not in the `click` (`useManualLightDismiss`).
			await waitFor(() => expect(screen.queryByText('Item 1')).not.toBeInTheDocument());
		});
	});

	it('should close the popup when the escape key is pressed', async () => {
		setupComponent(
			<FlyoutMenuItem isDefaultOpen>
				<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
				<FlyoutMenuItemContent>
					<List>
						<ButtonMenuItem>Item 1</ButtonMenuItem>
					</List>
				</FlyoutMenuItemContent>
			</FlyoutMenuItem>,
		);

		expect(screen.queryByText('Item 1')).toBeVisible();

		await userEvent.keyboard('{Escape}');

		expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
	});

	describe('onOpenChange', () => {
		it('should not call onOpenChange on initial render', () => {
			const onOpenChange = jest.fn();

			setupComponent(
				<FlyoutMenuItem onOpenChange={onOpenChange}>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(onOpenChange).not.toHaveBeenCalled();
		});

		it('should call onOpenChange when the trigger is clicked and the popup is open', async () => {
			const onOpenChange = jest.fn();

			setupComponent(
				<FlyoutMenuItem onOpenChange={onOpenChange} isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));

			expect(onOpenChange).toHaveBeenCalledWith(false);
		});

		it('should call onOpenChange when the popup is open and the escape key is pressed', async () => {
			const onOpenChange = jest.fn();

			setupComponent(
				<FlyoutMenuItem onOpenChange={onOpenChange} isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await userEvent.keyboard('{Escape}');

			expect(onOpenChange).toHaveBeenCalledWith(false);
		});

		it('should call onOpenChange when the popup is open and a click occurs outside of the popup', async () => {
			const onOpenChange = jest.fn();

			setupComponent(
				<FlyoutMenuItem onOpenChange={onOpenChange} isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await userEvent.click(document.body);

			expect(onOpenChange).toHaveBeenCalledWith(false);
		});
	});

	it('should set the correct attributes when an id is provided', () => {
		setupComponent(
			<FlyoutMenuItem id="my-id" isDefaultOpen>
				<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
				<FlyoutMenuItemContent containerTestId="container">
					<List>
						<ButtonMenuItem>Item 1</ButtonMenuItem>
					</List>
				</FlyoutMenuItemContent>
			</FlyoutMenuItem>,
		);

		expect(screen.getByRole('button', { name: 'Trigger' })).toHaveAttribute(
			'aria-controls',
			'my-id',
		);
		// Legacy puts the id on the content container. On the top layer it is on the layer host around it.
		expect(document.getElementById('my-id')).toContainElement(screen.getByTestId('container'));
	});

	describe('trigger', () => {
		it('should be accessible', async () => {
			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await expect(screen.getByRole('button', { name: 'Trigger' })).toBeAccessible();
		});

		it('should render the elemBefore when provided', () => {
			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger
						elemBefore={
							<HomeIcon
								label=""
								testId="navigation-system.ui.menu-item.test-icon"
								color="currentColor"
							/>
						}
					>
						Trigger
					</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(screen.getByTestId('navigation-system.ui.menu-item.test-icon')).toBeVisible();
		});

		it('should call onClick when the trigger is clicked', async () => {
			const onClick = jest.fn();

			setupComponent(
				<FlyoutMenuItem>
					<FlyoutMenuItemTrigger onClick={onClick}>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));

			expect(onClick).toHaveBeenCalled();
		});

		it('should have the correct aria attributes when the popup is open', async () => {
			setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(screen.getByRole('button', { name: 'Trigger' })).toHaveAttribute(
				'aria-expanded',
				'true',
			);
		});
	});

	describe('popup content', () => {
		it('should close the popup when a menu item button inside the popup is clicked', async () => {
			setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(screen.queryByText('Item 1')).toBeVisible();

			await userEvent.click(screen.getByRole('button', { name: 'Item 1' }));

			expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
		});

		it('should close the popup when a menu item link inside the popup is clicked', async () => {
			setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<LinkMenuItem href="#">Item 1</LinkMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);

			expect(screen.queryByText('Item 1')).toBeVisible();

			await userEvent.click(screen.getByRole('link', { name: 'Item 1' }));

			expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
		});
	});

	describe('isOpen', () => {
		it('should render the content when isOpen is true', () => {
			setupComponent(
				<FlyoutMenuItem isOpen={true}>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);
			expect(screen.getByRole('button', { name: 'Trigger' })).toBeVisible();
			expect(screen.getByText('Item 1')).toBeVisible();
		});

		it('should not render the content when isOpen is false', () => {
			setupComponent(
				<FlyoutMenuItem isOpen={false} isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);
			expect(screen.getByRole('button', { name: 'Trigger' })).toBeVisible();
			expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
		});

		it('should remove the content from the document when isOpen is updated to false after the initial render', async () => {
			const { rerender } = setupComponent(
				<FlyoutMenuItem isDefaultOpen>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);
			// Initially, the content should be visible
			expect(screen.getByRole('button', { name: 'Trigger' })).toBeVisible();
			expect(screen.getByText('Item 1')).toBeVisible();
			// Update the isOpen prop to false
			rerender(
				<FlyoutMenuItem isDefaultOpen isOpen={false}>
					<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
					<FlyoutMenuItemContent>
						<List>
							<ButtonMenuItem>Item 1</ButtonMenuItem>
						</List>
					</FlyoutMenuItemContent>
				</FlyoutMenuItem>,
			);
			// Now, the content should disappear from the document.
			// The top-layer flyout stays mounted until its exit animation ends.
			expect(screen.getByRole('button', { name: 'Trigger' })).toBeVisible();
			await waitFor(() => expect(screen.queryByText('Item 1')).not.toBeInTheDocument());
		});
	});

	describe('includes updates to flyout menu to have slots and close button', () => {
		describe('maxHeight', () => {
			it('should use the provided maxHeight value when maxHeight prop is provided', () => {
				const customMaxHeight = 500;

				setupComponent(
					<FlyoutMenuItem isDefaultOpen>
						<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
						<FlyoutMenuItemContent maxHeight={customMaxHeight} containerTestId="content">
							<FlyoutHeader title="Title" closeButtonLabel="Close" />
							<FlyoutBody>
								<List>
									<ButtonMenuItem>Item 1</ButtonMenuItem>
									<ButtonMenuItem>Item 2</ButtonMenuItem>
									<ButtonMenuItem>Item 3</ButtonMenuItem>
								</List>
							</FlyoutBody>
						</FlyoutMenuItemContent>
					</FlyoutMenuItem>,
				);

				// Popup's motion container also uses `content--container`, so look inside the popup.
				expect(within(screen.getByTestId('content')).getByTestId('content--container')).toHaveStyle(
					{
						'--max-height': `min(calc(100vh - 26px - var(--n_tNvM, 0px) - var(--n_bnrM, 0px)), ${customMaxHeight}px)`,
					},
				);
			});

			it('should use the default maxHeight value (760px) when maxHeight prop is not provided', () => {
				const defaultMaxHeight = 760;

				setupComponent(
					<FlyoutMenuItem isDefaultOpen>
						<FlyoutMenuItemTrigger>Trigger</FlyoutMenuItemTrigger>
						<FlyoutMenuItemContent containerTestId="content">
							<FlyoutHeader title="Title" closeButtonLabel="Close" />
							<FlyoutBody>
								<List>
									<ButtonMenuItem>Item 1</ButtonMenuItem>
									<ButtonMenuItem>Item 2</ButtonMenuItem>
									<ButtonMenuItem>Item 3</ButtonMenuItem>
								</List>
							</FlyoutBody>
						</FlyoutMenuItemContent>
					</FlyoutMenuItem>,
				);

				expect(within(screen.getByTestId('content')).getByTestId('content--container')).toHaveStyle(
					{
						'--max-height': `min(calc(100vh - 26px - var(--n_tNvM, 0px) - var(--n_bnrM, 0px)), ${defaultMaxHeight}px)`,
					},
				);
			});
		});
	});
});

function NavWrapper({ children, label = 'main' }: { children: React.ReactNode; label?: string }) {
	return (
		<nav aria-label={label}>
			<div role="list">{children}</div>
		</nav>
	);
}

function setupComponent(content: ReactNode) {
	return render(<NavWrapper>{content}</NavWrapper>);
}
