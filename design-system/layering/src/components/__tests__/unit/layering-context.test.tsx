import React, { useCallback, useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Button from '@atlaskit/button/default/button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';

import { useLayering } from '../../../hooks/use-layering';
import { Layering } from '../../layering';

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('Layering', () => {
	const mockCallback = jest.fn();

	const Wrapper = ({
		callback = mockCallback,
	}: {
		callback?: (currentLevel: number, topLevel: number | null) => void;
	}) => {
		const { currentLevel, getTopLevel } = useLayering();

		const onClick = useCallback(() => {
			callback(currentLevel, getTopLevel?.() ?? null);
		}, [callback, currentLevel, getTopLevel]);

		return (
			<button type="button" onClick={onClick}>
				Get Layers
			</button>
		);
	};

	it('should have default context value if Layering is not provided', async () => {
		render(<Wrapper />);
		await userEvent.click(screen.getByRole('button', { name: 'Get Layers' }));
		expect(mockCallback).toHaveBeenCalledWith(0, null);
	});

	it('should have correct context value if 2 layers are provided', async () => {
		render(
			<Layering isDisabled={false}>
				<Layering isDisabled={false}>
					<Wrapper />
				</Layering>
			</Layering>,
		);
		await userEvent.click(screen.getByRole('button', { name: 'Get Layers' }));
		expect(mockCallback).toHaveBeenCalledWith(2, 2);
	});

	it('should have correct context value if 4 layers are provided', async () => {
		render(
			<Layering isDisabled={false}>
				<Layering isDisabled={false}>
					<Layering isDisabled={false}>
						<Layering isDisabled={false}>
							<Wrapper />
						</Layering>
					</Layering>
				</Layering>
			</Layering>,
		);
		await userEvent.click(screen.getByRole('button', { name: 'Get Layers' }));
		expect(mockCallback).toHaveBeenCalledWith(4, 4);
	});

	it('should have default context value if isDisabled is true by default', async () => {
		render(
			<Layering>
				<Wrapper />
			</Layering>,
		);
		await userEvent.click(screen.getByRole('button', { name: 'Get Layers' }));
		expect(mockCallback).toHaveBeenCalledWith(0, null);
	});

	it('should set topLevel correctly when parent re-rendered', async () => {
		const ChildModal = ({ onCancel, onClose }: { onCancel: () => void; onClose: () => void }) => {
			return (
				<Modal width={400} onClose={onCancel}>
					<ModalHeader hasCloseButton>
						<ModalTitle>Are you sure?</ModalTitle>
					</ModalHeader>
					<ModalBody>
						<Button onClick={onCancel}>Whoops go back!!!</Button>
						<Button onClick={onClose}>Yep shut it all down!</Button>
					</ModalBody>
				</Modal>
			);
		};
		const NestedModals = () => {
			const [isParentOpen, setIsParentOpen] = useState(false);
			const [isChildOpen, setIsChildOpen] = useState(false);
			return (
				<>
					<Button
						onClick={() => {
							setIsParentOpen(true);
						}}
					>
						Open Modal
					</Button>
					{isParentOpen && (
						<Modal
							onClose={() => {
								setIsChildOpen(true);
							}}
						>
							<ModalHeader hasCloseButton>
								<ModalTitle>Primary Modal</ModalTitle>
							</ModalHeader>
							<ModalBody>
								{isChildOpen && (
									<ChildModal
										onCancel={() => {
											setIsChildOpen(false);
										}}
										onClose={() => {
											setIsChildOpen(false);
											setIsParentOpen(false);
										}}
									/>
								)}
							</ModalBody>
						</Modal>
					)}
				</>
			);
		};
		const user = await userEvent.setup();
		render(<NestedModals />);
		await user.click(
			screen.getByRole('button', {
				name: 'Open Modal',
			}),
		);
		expect(
			screen.getByRole('dialog', {
				name: 'Primary Modal',
			}),
		).toBeInTheDocument();

		fireEvent.keyDown(document, { key: 'Escape' });

		expect(
			screen.getByRole('dialog', {
				name: 'Are you sure?',
			}),
		).toBeInTheDocument();

		fireEvent.keyDown(document, { key: 'Escape' });

		expect(
			screen.queryByRole('dialog', {
				name: 'Are you sure?',
			}),
		).not.toBeInTheDocument();

		expect(
			screen.getByRole('dialog', {
				name: 'Primary Modal',
			}),
		).toBeInTheDocument();
	});
});
