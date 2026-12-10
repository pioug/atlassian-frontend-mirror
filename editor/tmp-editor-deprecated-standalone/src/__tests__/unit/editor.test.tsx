// Fake timers stop the `setInterval` started by ComposableEditor from keeping the test open.
jest.useFakeTimers();

import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import type { EditorActions } from '@atlaskit/editor-core/actions';
import CoreEditor from '@atlaskit/editor-core/editor';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import Editor from '../../entry-points/editor';
import StandaloneEditor from '../../legacy/editor';

const GATE = 'platform_editor_standalone_use_copy';

const implementations = [
	{ gate: 'off', setGate: () => failGate(GATE), Used: CoreEditor, Unused: StandaloneEditor },
	{ gate: 'on', setGate: () => passGate(GATE), Used: StandaloneEditor, Unused: CoreEditor },
] as const;

const defaultValue = {
	version: 1,
	type: 'doc',
	content: [
		{ type: 'paragraph', content: [{ type: 'text', text: 'Hello from the legacy Editor' }] },
	],
};

describe('Editor', () => {
	beforeEach(() => {
		jest.spyOn(console, 'error').mockImplementation();
		jest.spyOn(console, 'warn').mockImplementation();
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('static API', () => {
		it('has the same defaultProps as the editor-core original', () => {
			expect(Editor.defaultProps).toEqual(CoreEditor.defaultProps);
		});

		it('has the same defaultProps as the copy', () => {
			expect(Editor.defaultProps).toEqual(StandaloneEditor.defaultProps);
		});

		it('is a class component, like the editor-core original', () => {
			expect(Editor.prototype).toBeInstanceOf(React.Component);
			expect(CoreEditor.prototype).toBeInstanceOf(React.Component);
		});
	});

	describe.each(implementations)('with the gate $gate', ({ setGate, Used, Unused }) => {
		beforeEach(() => {
			setGate();
		});

		it('renders only the expected implementation', () => {
			const used = jest.spyOn(Used.prototype, 'render');
			const unused = jest.spyOn(Unused.prototype, 'render');

			render(<Editor />);

			expect(used).toHaveBeenCalled();
			expect(unused).not.toHaveBeenCalled();
		});

		it('passes its default props to the implementation', () => {
			const used = jest.spyOn(Used.prototype, 'render');

			render(<Editor />);

			expect(used.mock.contexts[0].props).toEqual(CoreEditor.defaultProps);
		});

		it('forwards every prop, including initialPluginConfiguration, to the implementation', () => {
			const used = jest.spyOn(Used.prototype, 'render');
			const onChange = jest.fn();
			const initialPluginConfiguration = { emojiPlugin: { disableAutoformat: true } };

			render(
				<Editor
					appearance="full-page"
					allowTables
					placeholder="Type something"
					onChange={onChange}
					initialPluginConfiguration={initialPluginConfiguration}
				/>,
			);

			expect(used.mock.contexts[0].props).toEqual({
				...CoreEditor.defaultProps,
				appearance: 'full-page',
				allowTables: true,
				placeholder: 'Type something',
				onChange,
				initialPluginConfiguration,
			});
		});

		it('renders an editable document with the comment appearance by default', () => {
			const { container } = render(<Editor />);

			expect(container.getElementsByClassName('akEditor')).toHaveLength(1);
			expect(container.querySelector('.ProseMirror')).toHaveAttribute('contenteditable', 'true');
		});

		it('renders the requested appearance', () => {
			render(<Editor appearance="chromeless" />);

			expect(screen.getByTestId('chromeless-editor')).toBeInTheDocument();
		});

		it('renders the default value', () => {
			render(<Editor defaultValue={defaultValue} />);

			expect(screen.getByText('Hello from the legacy Editor')).toBeInTheDocument();
		});

		it('is not editable when disabled', () => {
			const { container } = render(<Editor disabled />);

			expect(container.querySelector('.ProseMirror')).toHaveAttribute('contenteditable', 'false');
		});

		it('calls onEditorReady with editor actions and onChange when the document changes', () => {
			let actions: EditorActions | undefined;
			const onChange = jest.fn();

			render(
				<Editor
					onChange={onChange}
					onEditorReady={(editorActions) => {
						actions = editorActions;
					}}
				/>,
			);
			actions?.appendText('hello');

			expect(actions).toBeDefined();
			expect(onChange).toHaveBeenCalled();
			expect(screen.getByText('hello')).toBeInTheDocument();
		});

		it('calls onSave and onCancel from the comment appearance buttons', () => {
			const onSave = jest.fn();
			const onCancel = jest.fn();

			render(<Editor appearance="comment" onSave={onSave} onCancel={onCancel} />);
			fireEvent.click(screen.getByRole('button', { name: 'Save' }));
			fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

			expect(onSave).toHaveBeenCalledTimes(1);
			expect(onCancel).toHaveBeenCalledTimes(1);
		});

		it('adds the plugins for the feature props it is given', () => {
			let actions: EditorActions | undefined;

			render(
				<Editor
					allowTables
					allowPanel
					onEditorReady={(editorActions) => {
						actions = editorActions;
					}}
				/>,
			);
			const nodes = actions?._privateGetEditorView()?.state.schema.nodes ?? {};

			expect(nodes).toHaveProperty('table');
			expect(nodes).toHaveProperty('panel');
			expect(nodes).not.toHaveProperty('date');
		});

		it('calls onDestroy when unmounted', () => {
			const onDestroy = jest.fn();

			const { unmount } = render(<Editor onDestroy={onDestroy} />);
			unmount();

			expect(onDestroy).toHaveBeenCalledTimes(1);
		});

		it('is accessible', async () => {
			// axe schedules its work with timers, so it needs the real ones.
			jest.useRealTimers();
			try {
				const { container } = render(<Editor defaultValue={defaultValue} />);

				await expect(container).toBeAccessible();
			} finally {
				jest.useFakeTimers();
			}
		});

		it('renders the same markup as the implementation rendered directly', () => {
			const wrapper = render(
				<Editor appearance="full-page" allowTables defaultValue={defaultValue} />,
			);
			const direct = render(
				<Used appearance="full-page" allowTables defaultValue={defaultValue} />,
			);

			expect(normalise(wrapper.container.innerHTML)).toEqual(normalise(direct.container.innerHTML));
		});
	});

	it('keeps the implementation it mounted with when the gate changes', () => {
		const copy = jest.spyOn(StandaloneEditor.prototype, 'render');
		const core = jest.spyOn(CoreEditor.prototype, 'render');

		// Editor gates default to on in unit tests, so this editor mounts with the copy.
		const first = render(<Editor />);
		const editable = first.container.querySelector('.ProseMirror');
		expect(copy).toHaveBeenCalled();

		failGate(GATE);
		first.rerender(<Editor placeholder="Changed" />);

		// Still the copy, and the same editor rather than a remounted one.
		expect(core).not.toHaveBeenCalled();
		expect(first.container.querySelector('.ProseMirror')).toBe(editable);

		// An editor mounted after the change uses the new value.
		render(<Editor />);
		expect(core).toHaveBeenCalled();
	});

	it('the copy renders the same markup as the editor-core original', () => {
		const original = render(
			<CoreEditor appearance="full-page" allowTables allowPanel defaultValue={defaultValue} />,
		);
		const copy = render(
			<StandaloneEditor
				appearance="full-page"
				allowTables
				allowPanel
				defaultValue={defaultValue}
			/>,
		);

		expect(normalise(copy.container.innerHTML)).toEqual(normalise(original.container.innerHTML));
	});
});

// Two renders of the same component differ in generated ids, and in which of them the table
// scroll container is registered for drag auto-scroll. Only attributes that hold an id are
// blanked, so every other attribute, including the other ARIA ones, is still compared.
const GENERATED_IDS =
	/ (id|for|aria-(?:activedescendant|controls|describedby|labelledby|owns)|data-[a-z-]+-id)="[^"]*"/gu;
const AUTO_SCROLLABLE = / data-auto-scrollable="true"/gu;
function normalise(html: string): string {
	return html.replace(GENERATED_IDS, ' $1=""').replace(AUTO_SCROLLABLE, '');
}
