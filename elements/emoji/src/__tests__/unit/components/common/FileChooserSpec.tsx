import React from 'react';

import { render } from '@testing-library/react';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { dropTargetForExternal } from '@atlaskit/pragmatic-drag-and-drop/adapter/drop-target-for-external';
import { getFiles } from '@atlaskit/pragmatic-drag-and-drop/utils/get-files';

import FileChooser, { dropzoneTestId } from '../../../../components/common/FileChooser';

jest.mock('@atlaskit/pragmatic-drag-and-drop/adapter/drop-target-for-external', () => ({
	...jest.requireActual('@atlaskit/pragmatic-drag-and-drop/adapter/drop-target-for-external'),
	dropTargetForExternal: jest.fn().mockReturnValue(jest.fn()),
}));

jest.mock('@atlaskit/pragmatic-drag-and-drop/utils/contains-files', () => ({
	...jest.requireActual('@atlaskit/pragmatic-drag-and-drop/utils/contains-files'),
	containsFiles: jest.fn().mockReturnValue(true),
}));
jest.mock('@atlaskit/pragmatic-drag-and-drop/utils/get-files', () => ({
	...jest.requireActual('@atlaskit/pragmatic-drag-and-drop/utils/get-files'),
	getFiles: jest.fn(),
}));

describe('File Chooser', () => {
	let user: ReturnType<typeof userEvent.setup>;
	let initializeCompletedSpy: jest.SpiedFunction<typeof FeatureGates.initializeCompleted>;
	let checkGateSpy: jest.SpiedFunction<typeof FeatureGates.checkGate>;

	beforeEach(() => {
		user = userEvent.setup();
		jest.clearAllMocks();
		initializeCompletedSpy = jest.spyOn(FeatureGates, 'initializeCompleted').mockReturnValue(true);
		checkGateSpy = jest.spyOn(FeatureGates, 'checkGate').mockReturnValue(false);
	});

	afterEach(() => {
		checkGateSpy.mockRestore();
		initializeCompletedSpy.mockRestore();
	});

	it('opens the named file chooser with the keyboard', async () => {
		const onFileDialogOpen = jest.fn();
		const { container } = render(<FileChooser label="Choose a file" onClick={onFileDialogOpen} />);
		const button = screen.getByRole('button', { name: 'Choose a file' });

		await user.tab();
		expect(button).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onFileDialogOpen).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('is displayed to the user', async () => {
		await render(<FileChooser label="click to upload" />);
		expect(await screen.findByText('click to upload')).toBeInTheDocument();
	});

	it('is disabled to the user', async () => {
		const onFileDialogOpen = jest.fn();

		const { container } = render(
			<FileChooser label="click to upload" isDisabled onClick={onFileDialogOpen} />,
		);

		const filePickerOpenButton = await screen.findByRole('button', { name: 'click to upload' });
		await expect(container).toBeAccessible();
		expect(filePickerOpenButton).toHaveAttribute('disabled');

		await user.click(filePickerOpenButton);

		expect(onFileDialogOpen).not.toHaveBeenCalled();
	});

	it('open the file dialog and calls the onClick prop', async () => {
		const onFileDialogOpen = jest.fn();

		await render(<FileChooser label="click to upload" onClick={onFileDialogOpen} />);

		const filePickerOpenButton = await screen.findByRole('button');
		await user.click(filePickerOpenButton);
		expect(onFileDialogOpen).toHaveBeenCalled();
	});

	it('omits drag highlighting and does not deliver files while dropping is disabled', () => {
		const onChange = jest.fn();
		render(<FileChooser label="drop a file" isDropDisabled onChange={onChange} />);
		// @ts-expect-error - TS2532 - Value may be undefined.
		const config = jest.mocked(dropTargetForExternal).mock.calls[0][0];
		type DropPayload = Parameters<NonNullable<typeof config.onDrop>>[0];
		const payload = { source: {} } as DropPayload;

		act(() => config.onDragEnter?.(payload));
		expect(screen.getByTestId(dropzoneTestId)).not.toHaveAttribute('data-dragging');

		act(() => config.onDrop?.(payload));
		expect(onChange).not.toHaveBeenCalled();
		expect(getFiles).not.toHaveBeenCalled();
	});

	it('cancels native file drag events on the dropzone', async () => {
		render(<FileChooser label="drop a file" />);

		const dropzone = await screen.findByTestId(dropzoneTestId);
		const dropEvent = new Event('drop', { bubbles: true, cancelable: true });
		Object.defineProperty(dropEvent, 'dataTransfer', {
			value: {
				types: ['Files'],
			},
		});

		const propagationSpy = jest.spyOn(dropEvent, 'stopPropagation');
		const dispatchResult = dropzone.dispatchEvent(dropEvent);

		expect(dispatchResult).toBe(false);
		expect(dropEvent.defaultPrevented).toBe(true);
		expect(propagationSpy).toHaveBeenCalled();
	});

	it('passes dropped files to onChange via the existing synthetic input event shape', async () => {
		const file = new File(['hello'], 'emoji.png', { type: 'image/png' });
		const onChange = jest.fn();
		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(file);
		jest.mocked(getFiles).mockReturnValue([file]);

		render(<FileChooser label="drop a file" onChange={onChange} />);

		const dropConfig = jest.mocked(dropTargetForExternal).mock.calls[0]?.[0];
		expect(dropConfig).toBeDefined();

		// @ts-expect-error - TS18048 - Value may be undefined.
		type DropPayload = Parameters<NonNullable<typeof dropConfig.onDrop>>[0];
		const dropPayload = {
			source: {} as DropPayload['source'],
		} as DropPayload;

		dropConfig?.onDrop?.(dropPayload);

		expect(onChange).toHaveBeenCalledTimes(1);
		const [event] = onChange.mock.calls[0];
		expect(Array.from(event.target.files)).toEqual(Array.from(dataTransfer.files));
	});

	it('highlights the dropzone until the file drag leaves the window', async () => {
		render(<FileChooser label="drop a file" />);

		const dropzone = await screen.findByTestId(dropzoneTestId);
		jest.spyOn(dropzone, 'getBoundingClientRect').mockReturnValue({
			bottom: 200,
			height: 100,
			left: 100,
			right: 200,
			top: 100,
			width: 100,
			x: 100,
			y: 100,
			toJSON: jest.fn(),
		});
		const dragOverEvent = new Event('dragover', { bubbles: true, cancelable: true });
		const dataTransfer = { types: ['Files'] };
		Object.defineProperty(dragOverEvent, 'dataTransfer', {
			value: dataTransfer,
		});
		Object.defineProperty(dragOverEvent, 'clientX', { value: 150 });
		Object.defineProperty(dragOverEvent, 'clientY', { value: 150 });

		act(() => {
			window.dispatchEvent(dragOverEvent);
		});

		expect(dragOverEvent.defaultPrevented).toBe(true);
		await waitFor(() => {
			expect(dropzone).toHaveAttribute('data-dragging', 'true');
		});

		// Native file drags carry DataTransfer data from outside the page.
		fireEvent(
			window,
			Object.assign(new Event('dragleave'), { dataTransfer, relatedTarget: dropzone }),
		);
		expect(dropzone).toHaveAttribute('data-dragging', 'true');

		fireEvent(window, Object.assign(new Event('dragleave'), { dataTransfer, relatedTarget: null }));
		expect(dropzone).not.toHaveAttribute('data-dragging');
	});

	it('passes files dropped on the window to onChange when the pointer is over the dropzone', async () => {
		const file = new File(['hello'], 'emoji.png', { type: 'image/png' });
		const onChange = jest.fn();
		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(file);

		render(<FileChooser label="drop a file" onChange={onChange} />);

		const dropzone = await screen.findByTestId(dropzoneTestId);
		jest.spyOn(dropzone, 'getBoundingClientRect').mockReturnValue({
			bottom: 200,
			height: 100,
			left: 100,
			right: 200,
			top: 100,
			width: 100,
			x: 100,
			y: 100,
			toJSON: jest.fn(),
		});
		const dropEvent = new Event('drop', { bubbles: true, cancelable: true });
		Object.defineProperty(dropEvent, 'dataTransfer', {
			value: {
				files: dataTransfer.files,
				types: ['Files'],
			},
		});
		Object.defineProperty(dropEvent, 'clientX', { value: 150 });
		Object.defineProperty(dropEvent, 'clientY', { value: 150 });

		act(() => {
			window.dispatchEvent(dropEvent);
		});

		expect(dropEvent.defaultPrevented).toBe(true);
		expect(onChange).toHaveBeenCalledTimes(1);
		const [event] = onChange.mock.calls[0];
		expect(Array.from(event.target.files)).toEqual(Array.from(dataTransfer.files));
	});

	it('does not pass files dropped outside the dropzone to onChange', async () => {
		const file = new File(['hello'], 'emoji.png', { type: 'image/png' });
		const onChange = jest.fn();
		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(file);

		render(<FileChooser label="drop a file" onChange={onChange} />);

		const dropzone = await screen.findByTestId(dropzoneTestId);
		jest.spyOn(dropzone, 'getBoundingClientRect').mockReturnValue({
			bottom: 200,
			height: 100,
			left: 100,
			right: 200,
			top: 100,
			width: 100,
			x: 100,
			y: 100,
			toJSON: jest.fn(),
		});
		const dropEvent = new Event('drop', { bubbles: true, cancelable: true });
		Object.defineProperty(dropEvent, 'dataTransfer', {
			value: {
				files: dataTransfer.files,
				types: ['Files'],
			},
		});
		Object.defineProperty(dropEvent, 'clientX', { value: 250 });
		Object.defineProperty(dropEvent, 'clientY', { value: 250 });

		act(() => {
			window.dispatchEvent(dropEvent);
		});

		expect(dropEvent.defaultPrevented).toBe(false);
		expect(onChange).not.toHaveBeenCalled();
	});

	it('leaves a non-file drop on the chooser to the browser', () => {
		const onChange = jest.fn();
		render(<FileChooser label="drop a file" onChange={onChange} />);
		const dropzone = screen.getByRole('region', { name: 'drop a file' });
		const drop = Object.assign(new Event('drop', { bubbles: true, cancelable: true }), {
			dataTransfer: { types: ['text/plain'] },
		});

		expect(fireEvent(dropzone, drop)).toBe(true);
		expect(onChange).not.toHaveBeenCalled();
	});

	it('releases the drop target and native window listeners when the chooser unmounts', () => {
		const cleanupDropTarget = jest.fn();
		jest.mocked(dropTargetForExternal).mockReturnValueOnce(cleanupDropTarget);
		const onChange = jest.fn();
		const { unmount } = render(<FileChooser label="drop a file" onChange={onChange} />);
		const dropzone = screen.getByRole('region', { name: 'drop a file' });
		jest.spyOn(dropzone, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 10, 100, 100));

		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(new File(['emoji'], 'emoji.png', { type: 'image/png' }));
		const drop = () =>
			Object.assign(new Event('drop', { cancelable: true }), {
				dataTransfer,
				clientX: 20,
				clientY: 20,
			});

		expect(fireEvent(window, drop())).toBe(false);
		expect(onChange).toHaveBeenCalledTimes(1);

		unmount();

		expect(cleanupDropTarget).toHaveBeenCalledTimes(1);
		expect(fireEvent(window, drop())).toBe(true);
		expect(onChange).toHaveBeenCalledTimes(1);
	});

	it('clears the drag highlight when the drop adapter returns no files', () => {
		jest.mocked(getFiles).mockReturnValueOnce([]);
		const onChange = jest.fn();
		render(<FileChooser label="drop a file" onChange={onChange} />);
		const dropzone = screen.getByRole('region', { name: 'drop a file' });
		// @ts-expect-error - TS2488 - Value may be undefined.
		const [target] = jest.mocked(dropTargetForExternal).mock.calls[0];
		type DropPayload = Parameters<NonNullable<typeof target.onDrop>>[0];
		const drop = { source: {} } as DropPayload;

		act(() => target.onDragEnter?.(drop));
		expect(dropzone).toHaveAttribute('data-dragging', 'true');

		act(() => target.onDrop?.(drop));

		expect(dropzone).not.toHaveAttribute('data-dragging');
		expect(onChange).not.toHaveBeenCalled();
	});
});
