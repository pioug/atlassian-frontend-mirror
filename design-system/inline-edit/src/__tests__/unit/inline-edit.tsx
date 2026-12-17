import React, { useState } from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import selectEvent from 'react-select-event';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import Select from '@atlaskit/select/default';
import type { OptionType, ValueType } from '@atlaskit/select/types';
import Textfield from '@atlaskit/textfield/text-field';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import InlineEdit from '../../inline-edit';
import InlineEditableTextfield from '../../inline-editable-textfield';

const packageName = process.env._PACKAGE_NAME_ as string;
const packageVersion = process.env._PACKAGE_VERSION_ as string;

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('InlineEdit component', () => {
	describe('Simple render', () => {
		it('should render read view component by default', () => {
			const defaultValue = 'Some text';
			const onConfirm = jest.fn();

			render(
				<InlineEdit
					defaultValue={defaultValue}
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield testId="edit-view" {...fieldProps} />
					)}
					readView={() => (
						<div data-testid="read-view">{defaultValue || 'Click to enter value'}</div>
					)}
					onConfirm={onConfirm}
				/>,
			);

			const read = screen.queryByTestId('read-view');
			expect(read).toBeInTheDocument();
		});

		it('should render edit component when user clicked', () => {
			const defaultValue = 'Some text';
			const onConfirm = jest.fn();
			const onEdit = jest.fn();

			render(
				<InlineEdit
					defaultValue={defaultValue}
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield testId="edit-view" {...fieldProps} />
					)}
					readView={() => (
						<div data-testid="read-view">{defaultValue || 'Click to enter value'}</div>
					)}
					onConfirm={onConfirm}
					onEdit={onEdit}
				/>,
			);

			const read = screen.getByTestId('read-view');
			const edit = screen.queryByTestId('edit-view');

			expect(read).toBeInTheDocument();
			expect(edit).not.toBeInTheDocument();

			//enter edit mode
			fireEvent.click(read);

			expect(onEdit).toHaveBeenCalledTimes(1);

			const textField = screen.getByTestId('edit-view');
			const confirm = screen.queryByText('Confirm');
			const cancel = screen.queryByText('Cancel');

			expect(textField).toBeInTheDocument();
			expect(confirm).toBeInTheDocument();
			expect(cancel).toBeInTheDocument();
		});

		it('should edit the content', () => {
			const defaultValue = 'Some text';
			const onConfirm = jest.fn();

			render(
				<InlineEdit
					defaultValue={defaultValue}
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield testId="edit-view" {...fieldProps} />
					)}
					readView={() => (
						<div data-testid="read-view">{defaultValue || 'Click to enter value'}</div>
					)}
					onConfirm={onConfirm}
				/>,
			);

			const read = screen.getByTestId('read-view');
			const edit = screen.queryByTestId('edit-view');

			expect(read).toBeInTheDocument();
			expect(edit).not.toBeInTheDocument();

			//enter edit mode
			fireEvent.click(read);

			const textField = screen.getByTestId('edit-view');
			const confirm = screen.getByText('Confirm');

			fireEvent.change(textField, { target: { value: 'New content' } });
			fireEvent.click(confirm);

			expect(onConfirm).toHaveBeenCalledWith('New content', expect.objectContaining({}));
		});

		it('should be able to update the content - integration', () => {
			const InlineEditExample = () => {
				const [editValue, setEditValue] = useState('Old content');

				return (
					<InlineEdit
						defaultValue={editValue}
						label="Inline edit"
						editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
							<Textfield testId="edit-view" {...fieldProps} />
						)}
						readView={() => (
							<div data-testid="read-view">{editValue || 'Click to enter value'}</div>
						)}
						onConfirm={(value) => setEditValue(value)}
					/>
				);
			};

			render(<InlineEditExample />);

			const read = screen.getByTestId('read-view');
			expect(read).toBeInTheDocument();
			expect(read).toHaveTextContent('Old content');

			//enter edit mode
			fireEvent.click(read);

			const textField = screen.getByTestId('edit-view');
			const confirm = screen.getByText('Confirm');

			fireEvent.change(textField, { target: { value: 'New content' } });
			fireEvent.click(confirm);

			expect(screen.getByTestId('read-view')).toHaveTextContent('New content');
		});

		it('Should return to default value on click of Cancel', () => {
			const defaultValue = 'Some text';
			const editedValue = 'Edited text';
			const onConfirm = jest.fn();

			render(
				<InlineEdit
					defaultValue={defaultValue}
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield testId="edit-view" {...fieldProps} />
					)}
					readView={() => (
						<div data-testid="read-view">{defaultValue || 'Click to enter value'}</div>
					)}
					onConfirm={onConfirm}
					testId="inline-edit"
				/>,
			);

			const read = screen.queryByTestId('read-view') as HTMLElement;
			expect(read).toBeInTheDocument();
			expect(read).toHaveTextContent(defaultValue);

			fireEvent.click(read);

			const textField = screen.getByTestId('edit-view');
			fireEvent.change(textField, { target: { value: editedValue } });
			expect(textField).toHaveValue(editedValue);

			const cancel = screen.getByTestId(/--cancel/i);
			expect(cancel).toBeInTheDocument();

			fireEvent.click(cancel);
			expect(read).toHaveTextContent(defaultValue);
		});
	});

	describe('Reset on escape key press', () => {
		const onConfirmMock = jest.fn();
		const InlineEditExample = ({
			onConfirmMock,
			defaultValue,
		}: {
			onConfirmMock: jest.Mock;
			defaultValue: string;
		}) => {
			return (
				<InlineEdit
					defaultValue={defaultValue}
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield testId="edit-view" {...fieldProps} />
					)}
					readView={() => (
						<div data-testid="read-view">{defaultValue || 'Click to enter value'}</div>
					)}
					onConfirm={onConfirmMock}
					hideActionButtons={true}
				/>
			);
		};

		beforeEach(() => {
			jest.clearAllMocks();
		});

		it('should reset to default value on escape key press', async () => {
			render(<InlineEditExample onConfirmMock={onConfirmMock} defaultValue="Initial content" />);

			const read = screen.getByTestId('read-view');
			expect(read).toBeInTheDocument();
			expect(read).toHaveTextContent('Initial content');

			fireEvent.click(read);

			const textField = screen.getByTestId('edit-view');

			fireEvent.change(textField, { target: { value: 'New content' } });

			// Edit view should have value updated
			expect(textField).toHaveValue('New content');

			fireEvent.keyDown(textField, {
				key: 'Escape',
				code: 'Escape',
				keyCode: 27,
				charCode: 27,
			});

			// Should switch back to read view and the original value
			expect(screen.getByTestId('read-view')).toHaveTextContent('Initial content');

			fireEvent.click(screen.getByTestId('read-view'));

			// Value displayed in edit view when reopened should be reset
			const reopenedTextField = screen.getByTestId('edit-view');
			expect(reopenedTextField).toHaveValue('Initial content');
		});
	});

	/**
	 * Smoke tests. The browser tests in
	 * `__tests__/playwright/ff-testing/platform-dst-top-layer/escape-in-layer.spec.tsx` cover the
	 * layers around and inside the inline edit.
	 */
	describe('Escape takes part in the layer stack', () => {
		function InlineEditForEscape({
			shouldPreventEscape = false,
			onCancel,
		}: {
			shouldPreventEscape?: boolean;
			onCancel?: () => void;
		}) {
			return (
				<InlineEdit
					defaultValue="Initial content"
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield
							testId="edit-view"
							{...fieldProps}
							onKeyDown={(event) => {
								if (shouldPreventEscape && event.key === 'Escape') {
									event.preventDefault();
								}
							}}
						/>
					)}
					readView={() => <div data-testid="read-view">Initial content</div>}
					onConfirm={jest.fn()}
					onCancel={onCancel}
				/>
			);
		}

		function pressEscape(target: HTMLElement): boolean {
			// `false` when a handler called `preventDefault()`.
			return fireEvent.keyDown(target, { key: 'Escape' });
		}

		it('top layer: cancelling the edit takes the Escape', () => {
			passGate('platform-dst-top-layer');
			const onCancel = jest.fn();
			render(<InlineEditForEscape onCancel={onCancel} />);
			fireEvent.click(screen.getByTestId('read-view'));

			const isNotPrevented = pressEscape(screen.getByTestId('edit-view'));

			expect(isNotPrevented).toBe(false);
			expect(screen.getByTestId('read-view')).toBeInTheDocument();
			expect(onCancel).toHaveBeenCalledTimes(1);
		});

		it('top layer: in read view, Escape is not taken and nothing is cancelled', () => {
			passGate('platform-dst-top-layer');
			const onCancel = jest.fn();
			render(<InlineEditForEscape onCancel={onCancel} />);

			const isNotPrevented = pressEscape(screen.getByRole('button', { name: /edit/ }));

			expect(isNotPrevented).toBe(true);
			expect(onCancel).not.toHaveBeenCalled();
		});

		it('top layer: an Escape that an inner handler took keeps the edit open', () => {
			passGate('platform-dst-top-layer');
			render(<InlineEditForEscape shouldPreventEscape />);
			fireEvent.click(screen.getByTestId('read-view'));

			pressEscape(screen.getByTestId('edit-view'));

			expect(screen.getByTestId('edit-view')).toBeInTheDocument();
		});

		it('top layer: a held Escape is taken but does not cancel the edit or reset the draft', () => {
			passGate('platform-dst-top-layer');
			const onCancel = jest.fn();
			render(<InlineEditForEscape onCancel={onCancel} />);
			fireEvent.click(screen.getByTestId('read-view'));
			const input = screen.getByRole('textbox');
			fireEvent.change(input, { target: { value: 'New content' } });

			const isNotPrevented = fireEvent.keyDown(input, { key: 'Escape', repeat: true });

			expect(isNotPrevented).toBe(false);
			expect(onCancel).not.toHaveBeenCalled();
			expect(screen.getByRole('textbox')).toHaveValue('New content');
		});

		it('top layer: after Escape closes a Select menu, a held Escape keeps the edit open', async () => {
			passGate('platform-dst-top-layer');
			const onCancel = jest.fn();
			render(
				<InlineEdit<ValueType<OptionType>>
					defaultValue={null}
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Select
							{...fieldProps}
							inputId="inline-edit-select"
							defaultMenuIsOpen
							options={[
								{ label: 'Apple', value: 'apple' },
								{ label: 'Banana', value: 'banana' },
							]}
						/>
					)}
					readView={() => <div data-testid="read-view">None</div>}
					onConfirm={jest.fn()}
					onCancel={onCancel}
				/>,
			);
			fireEvent.click(screen.getByTestId('read-view'));
			const input = screen.getByRole('combobox');
			expect(screen.getByRole('listbox')).toBeInTheDocument();

			// The first press closes the menu and leaves the edit open.
			fireEvent.keyDown(input, { key: 'Escape' });
			await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
			expect(screen.getByRole('combobox')).toBeInTheDocument();

			// The key is still held, so the edit stays open.
			const isNotPrevented = fireEvent.keyDown(input, { key: 'Escape', repeat: true });
			expect(isNotPrevented).toBe(false);
			expect(screen.getByRole('combobox')).toBeInTheDocument();
			expect(onCancel).not.toHaveBeenCalled();

			// A new press cancels the edit.
			fireEvent.keyDown(input, { key: 'Escape' });
			expect(screen.getByTestId('read-view')).toBeInTheDocument();
			expect(onCancel).toHaveBeenCalledTimes(1);
		});

		function ControlledInlineEdit({ onCancel }: { onCancel?: () => void }) {
			return (
				<InlineEdit
					isEditing
					defaultValue="Initial content"
					label="Inline edit"
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield testId="edit-view" {...fieldProps} />
					)}
					readView={() => <div data-testid="read-view">Initial content</div>}
					onConfirm={jest.fn()}
					onCancel={onCancel}
				/>
			);
		}

		it('top layer: a controlled edit without onCancel cannot end, so Escape is not taken', () => {
			passGate('platform-dst-top-layer');
			render(<ControlledInlineEdit />);

			const isNotPrevented = pressEscape(screen.getByTestId('edit-view'));

			expect(isNotPrevented).toBe(true);
			expect(screen.getByTestId('edit-view')).toBeInTheDocument();
		});

		it('top layer: a controlled edit with onCancel takes the Escape and asks to cancel', () => {
			passGate('platform-dst-top-layer');
			const onCancel = jest.fn();
			render(<ControlledInlineEdit onCancel={onCancel} />);

			const isNotPrevented = pressEscape(screen.getByTestId('edit-view'));

			expect(isNotPrevented).toBe(false);
			expect(onCancel).toHaveBeenCalledTimes(1);
		});

		it('legacy: in read view, Escape is not taken and calls onCancel', () => {
			failGate('platform-dst-top-layer');
			const onCancel = jest.fn();
			render(<InlineEditForEscape onCancel={onCancel} />);

			const isNotPrevented = pressEscape(screen.getByRole('button', { name: /edit/ }));

			expect(isNotPrevented).toBe(true);
			expect(onCancel).toHaveBeenCalledTimes(1);
		});

		it('legacy: cancelling the edit does not take the Escape', () => {
			failGate('platform-dst-top-layer');
			render(<InlineEditForEscape shouldPreventEscape={false} />);
			fireEvent.click(screen.getByTestId('read-view'));

			const isNotPrevented = pressEscape(screen.getByTestId('edit-view'));

			expect(isNotPrevented).toBe(true);
			expect(screen.getByTestId('read-view')).toBeInTheDocument();
		});

		it('legacy: an Escape that an inner handler took still cancels the edit', () => {
			failGate('platform-dst-top-layer');
			render(<InlineEditForEscape shouldPreventEscape />);
			fireEvent.click(screen.getByTestId('read-view'));

			pressEscape(screen.getByTestId('edit-view'));

			expect(screen.getByTestId('read-view')).toBeInTheDocument();
		});
	});

	describe('accessible edit button label', () => {
		it('omits a non-string default value from the accessible name', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEditableTextfield
					defaultValue={['Design System Team']}
					inputLabel="Team name"
					onConfirm={() => {}}
					placeholder="Enter team name"
				/>,
			);

			expect(screen.getByRole('button', { name: 'Team name, edit' })).toBeInTheDocument();
		});

		it('announces the visible placeholder when the textfield value is empty', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEditableTextfield
					defaultValue=""
					inputLabel="Team name"
					onConfirm={() => {}}
					placeholder="Enter team name"
				/>,
			);

			expect(
				screen.getByRole('button', { name: 'Enter team name, Team name, edit' }),
			).toBeInTheDocument();
		});

		it('preserves the legacy edit button label when the gate is enabled', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEditableTextfield
					defaultValue="Design System Team"
					editButtonLabel="Edit the team"
					inputLabel="Team name"
					onConfirm={() => {}}
					placeholder="Enter team name"
				/>,
			);

			expect(
				screen.getByRole('button', { name: 'Edit the team, Team name, edit' }),
			).toBeInTheDocument();
		});

		it('uses semantic labels when the accessible-name API gate is enabled', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					valueLabel="Design System Team"
					inputLabel="Team name"
					editInstructionLabel="Edit"
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(
				screen.getByRole('button', { name: 'Design System Team, Team name, Edit' }),
			).toBeInTheDocument();
		});

		it('prefers semantic labels and omits empty segments when the gate is enabled', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					valueLabel=""
					inputLabel="Team name"
					editInstructionLabel=""
					editButtonLabel="Legacy value"
					label="Legacy input"
					editLabel="Legacy instruction"
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button', { name: 'Team name' })).toBeInTheDocument();
		});

		it('falls back to the default edit label when no labels are supplied and the gate is enabled', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button', { name: 'Edit, edit' })).toBeInTheDocument();
		});

		it.each([
			['inputLabel', { inputLabel: 'Team name' }],
			['label', { label: 'Team name' }],
		])('adds the default edit instruction when only %s is supplied', (_, inputProps) => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					{...inputProps}
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button', { name: 'Team name, edit' })).toBeInTheDocument();
		});

		it('gives the same name whether valueLabel is omitted or empty', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<>
					<InlineEdit
						inputLabel="Team name"
						defaultValue=""
						onConfirm={() => {}}
						readView={() => <div>Read view</div>}
						editView={() => <div>Edit view</div>}
					/>
					<InlineEdit
						inputLabel="Team name"
						valueLabel=""
						defaultValue=""
						onConfirm={() => {}}
						readView={() => <div>Read view</div>}
						editView={() => <div>Edit view</div>}
					/>
				</>,
			);

			expect(screen.getAllByRole('button', { name: 'Team name, edit' })).toHaveLength(2);
		});

		it('omits the edit instruction only when editInstructionLabel is explicitly empty', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					inputLabel="Team name"
					editInstructionLabel=""
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button', { name: 'Team name' })).toBeInTheDocument();
		});

		it('keeps an explicit edit instruction when only an input label is supplied', () => {
			passGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					inputLabel="Team name"
					editInstructionLabel="Modifier"
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button', { name: 'Team name, Modifier' })).toBeInTheDocument();
		});

		it.each([
			['editInstructionLabel', { editInstructionLabel: 'Modifier' }],
			['editLabel', { editLabel: 'Modifier' }],
		])(
			'keeps a supplied %s in the fallback name when no value or input label is supplied',
			(_, instructionProps) => {
				passGate('platform_inline_edit_accessible_name');

				render(
					<InlineEdit
						{...instructionProps}
						defaultValue=""
						onConfirm={() => {}}
						readView={() => <div>Read view</div>}
						editView={() => <div>Edit view</div>}
					/>,
				);

				expect(screen.getByRole('button', { name: 'Edit, Modifier' })).toBeInTheDocument();
			},
		);

		it('uses legacy labels when the accessible-name API gate is disabled', () => {
			failGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					valueLabel="Semantic value"
					inputLabel="Semantic input"
					editInstructionLabel="Semantic instruction"
					editButtonLabel="Legacy value"
					label="Legacy input"
					editLabel="Legacy instruction"
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(
				screen.getByRole('button', { name: 'Legacy value, Legacy input, Legacy instruction' }),
			).toBeInTheDocument();
		});

		it('uses the legacy input label in the edit field when the gate is disabled', async () => {
			failGate('platform_inline_edit_accessible_name');

			const user = userEvent.setup();
			render(
				<InlineEditableTextfield
					label="Legacy input"
					inputLabel="Semantic input"
					defaultValue="Design System Team"
					onConfirm={() => {}}
					placeholder="Enter team name"
				/>,
			);

			await user.click(screen.getByRole('button', { name: 'Edit, Legacy input, edit' }));

			expect(screen.getByRole('textbox', { name: 'Legacy input' })).toBeInTheDocument();
		});

		it('uses semantic labels as a gate-off fallback after the codemod removes legacy labels', () => {
			failGate('platform_inline_edit_accessible_name');

			render(
				<InlineEdit
					valueLabel="Design System Team"
					inputLabel="Team name"
					editInstructionLabel="Edit"
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(
				screen.getByRole('button', { name: 'Design System Team, Team name, Edit' }),
			).toBeInTheDocument();
		});
		it('should contain the default label', () => {
			render(
				<InlineEdit
					label="Inline edit"
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button', { name: 'Edit, Inline edit, edit' })).toBeInTheDocument();
		});

		it('should use the custom label', () => {
			render(
				<InlineEdit
					label="Inline edit"
					defaultValue=""
					editButtonLabel="my custom edit button label"
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(
				screen.getByRole('button', { name: 'my custom edit button label, Inline edit, edit' }),
			).toBeInTheDocument();
		});

		it('should extract text from a ReactNode label', () => {
			render(
				<InlineEdit
					label={<>Team name ReactNode</>}
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(
				screen.getByRole('button', { name: 'Edit, Team name ReactNode, edit' }),
			).toBeInTheDocument();
		});

		it('should extract text from a nested ReactNode label', () => {
			render(
				<InlineEdit
					label={
						<span>
							Team <strong>name</strong>
						</span>
					}
					defaultValue=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button', { name: 'Edit, Team name, edit' })).toBeInTheDocument();
		});

		it('should keep the trailing separator for an empty edit label when the gate is off', () => {
			failGate('platform_inline_edit_accessible_name');
			failGate('platform-dst-inline-edit-empty-edit-label');
			render(
				<InlineEdit
					defaultValue=""
					editButtonLabel="Edit team name"
					editLabel=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Edit team name, ');
		});

		it('should omit the trailing separator for an empty edit label when the gate is on', () => {
			failGate('platform_inline_edit_accessible_name');
			passGate('platform-dst-inline-edit-empty-edit-label');
			render(
				<InlineEdit
					defaultValue=""
					editButtonLabel="Edit team name"
					editLabel=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Edit team name');
		});

		it('should omit the trailing separator after the field label for an empty edit label when the gate is on', () => {
			failGate('platform_inline_edit_accessible_name');
			passGate('platform-dst-inline-edit-empty-edit-label');
			render(
				<InlineEdit
					label="Team name"
					defaultValue=""
					editLabel=""
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Edit, Team name');
		});

		it('should keep a provided edit label when the gate is on', () => {
			failGate('platform_inline_edit_accessible_name');
			passGate('platform-dst-inline-edit-empty-edit-label');
			render(
				<InlineEdit
					defaultValue=""
					editButtonLabel="Team name"
					editLabel="edit"
					onConfirm={() => {}}
					readView={() => <div>Read view</div>}
					editView={() => <div>Edit view</div>}
				/>,
			);

			expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Team name, edit');
		});
	});

	describe('generic types', () => {
		const selectOptions = [
			{ label: 'Apple', value: 'Apple' },
			{ label: 'Banana', value: 'Banana' },
			{ label: 'Cherry', value: 'Cherry' },
		];

		it('should be able to handle different types', () => {
			const onConfirm = jest.fn();
			const InlineEditWithDropdown = () => {
				const [editValue] = useState<OptionType[]>([]);

				return (
					<InlineEdit<ValueType<OptionType, true>>
						defaultValue={editValue}
						label="Inline edit"
						editView={(fieldProps) => (
							<Select<OptionType, true>
								{...fieldProps}
								options={selectOptions}
								isMulti
								autoFocus
								openMenuOnFocus
							/>
						)}
						readView={() => (
							<div data-testid="read-view">
								{editValue.length > 0
									? editValue.map((option) => option.label).join(', ')
									: 'Click to enter value'}
							</div>
						)}
						onConfirm={onConfirm}
					/>
				);
			};

			render(<InlineEditWithDropdown />);

			const readView = screen.getByTestId('read-view');
			expect(readView).toBeInTheDocument();

			fireEvent.click(readView);

			selectEvent.openMenu(screen.getByRole('combobox'));
			const firstOption = screen.getByText('Apple');
			fireEvent.click(firstOption);
			const submitButton = screen.getByRole('button', {
				name: 'Confirm',
			});
			fireEvent.click(submitButton);

			expect(onConfirm).toHaveBeenCalledWith(
				expect.arrayContaining([expect.objectContaining({ label: 'Apple', value: 'Apple' })]),
				expect.anything(),
			);
		});
	});

	describe('analytics', () => {
		it('should send event to atlaskit/analytics', () => {
			const defaultValue = '';
			const newValue = 'new value';
			const onConfirm = jest.fn();
			const onAnalyticsEvent = jest.fn();

			render(
				<AnalyticsListener channel="atlaskit" onEvent={onAnalyticsEvent}>
					<InlineEdit
						defaultValue={defaultValue}
						label="Inline edit"
						editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
							<Textfield {...fieldProps} autoFocus />
						)}
						readView={() => <span>{defaultValue || 'Click to enter value'}</span>}
						onConfirm={onConfirm}
						testId="test"
					/>
				</AnalyticsListener>,
			);

			const button = screen.getByTestId('test--edit-button');
			fireEvent.click(button);
			const input = screen.getByRole('textbox', { name: /inline edit/i });
			fireEvent.change(input, { target: { value: newValue } });

			const confirm = screen.getByTestId('test--confirm');
			fireEvent.click(confirm);

			expect(onConfirm).toHaveBeenCalled();
			expect(onAnalyticsEvent.mock.calls[onAnalyticsEvent.mock.calls.length - 1]).toEqual(
				expect.arrayContaining([
					expect.objectContaining({
						payload: {
							action: 'confirmed',
							actionSubject: 'inlineEdit',
							attributes: {
								componentName: 'inlineEdit',
								packageName,
								packageVersion,
							},
						},
					}),
				]),
			);
		});
	});

	describe('Space for the focus ring of the action buttons', () => {
		const gate = 'platform-dst-inline-edit-focus-ring-space';

		const renderInEditView = () => {
			render(
				<InlineEdit
					testId="test"
					defaultValue="Some text"
					label="Inline edit"
					startWithEditViewOpen
					editView={({ errorMessage: _errorMessage, ...fieldProps }) => (
						<Textfield {...fieldProps} />
					)}
					readView={() => <div>Some text</div>}
					onConfirm={jest.fn()}
				/>,
			);
			// The container around both button wrappers.
			// eslint-disable-next-line testing-library/no-node-access
			return screen.getByTestId('test--confirm').parentElement?.parentElement;
		};

		it('should add space below the buttons when the gate is on', () => {
			passGate(gate);

			expect(renderInEditView()).toHaveCompiledCss('padding-block-end', 'var(--ds-space-050,4px)');
		});

		it('should not add space below the buttons when the gate is off', () => {
			failGate(gate);

			expect(renderInEditView()).not.toHaveCompiledCss(
				'padding-block-end',
				'var(--ds-space-050,4px)',
			);
		});
	});
});
