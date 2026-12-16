import React from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';

import * as pmView from '@atlaskit/editor-prosemirror/view';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { mockCreateRange } from '../../mocks';
import { defaultAutocompleteProvider } from '../../src/plugins/autocomplete/constants';
import JQLEditor from '../../src/ui';
import { type HydratedValues } from '../../src/ui/jql-editor/types';

jest.mock('@atlaskit/editor-prosemirror/view', () => {
	const originalModule = jest.requireActual('@atlaskit/editor-prosemirror/view');

	return {
		__esModule: true,
		...originalModule,
	};
});

describe('JQLEditor', () => {
	beforeEach(() => {
		document.createRange = jest.fn(mockCreateRange);
	});

	afterEach(() => {
		jest.restoreAllMocks();
		//pmView.EditorView = originalEditorView;
	});

	it('should capture and report a11y violations', async () => {
		const { container } = render(
			<JQLEditor
				locale={'en'}
				analyticsSource={'test'}
				query={'issuetype = bug'}
				onUpdate={() => null}
				autocompleteProvider={defaultAutocompleteProvider}
			/>,
		);

		await expect(container).toBeAccessible();
	});

	it('should render without throwing', () => {
		const { queryByTestId } = render(
			<JQLEditor
				locale={'en'}
				analyticsSource={'test'}
				query={'issuetype = bug'}
				onUpdate={() => null}
				autocompleteProvider={defaultAutocompleteProvider}
			/>,
		);

		expect(queryByTestId('jql-editor-read-only')).not.toBeInTheDocument();
	});

	it('should render JQLEditorReadOnly when a child component throws an error', () => {
		// Override the prosemirror EditorView implementation to throw an error. To simulate our error handling.
		// @ts-ignore
		jest.spyOn(pmView, 'EditorView').mockReturnValue(() => {
			throw new Error("Ignore me, I'm just a simulated test error :)");
		});

		const { queryByTestId } = render(
			<JQLEditor
				locale={'en'}
				analyticsSource={'test'}
				query={'issuetype = bug'}
				onUpdate={() => null}
				autocompleteProvider={defaultAutocompleteProvider}
			/>,
		);

		expect(queryByTestId('jql-editor-read-only')).toBeInTheDocument();
	});

	describe.each([false, true])('expand toggle labels with visual refresh %s', (visualRefresh) => {
		const renderCompactEditor = (messages?: Record<string, string>) => {
			if (visualRefresh) {
				passGate('platform-component-visual-refresh');
			} else {
				failGate('platform-component-visual-refresh');
			}

			return render(
				<IntlProvider locale="en" messages={messages}>
					<JQLEditor
						analyticsSource={'test'}
						query={'issuetype = bug'}
						onUpdate={() => null}
						autocompleteProvider={defaultAutocompleteProvider}
						isCompact
					/>
				</IntlProvider>,
			);
		};

		it('names the button for its current action when enabled', async () => {
			mockExpEnabled('jql_editor_expand_toggle_accessible_label_exp');
			renderCompactEditor();

			const expand = await screen.findByRole('button', { name: 'Expand editor' });
			const editorId = screen.getByTestId('jql-editor-input').id;
			expect(expand).toHaveAttribute('aria-expanded', 'false');
			expect(expand).toHaveAttribute('aria-controls', editorId);
			fireEvent.click(expand);

			const collapse = await screen.findByRole('button', { name: 'Collapse editor' });
			expect(collapse).toHaveAttribute('aria-expanded', 'true');
			expect(collapse).toHaveAttribute('aria-controls', editorId);
			fireEvent.click(collapse);

			expect(await screen.findByRole('button', { name: 'Expand editor' })).toHaveAttribute(
				'aria-expanded',
				'false',
			);
		});

		it.each(['Expand editor', 'Collapse editor'])(
			'keeps the visible tooltip without a duplicate %s description on focus',
			async (action) => {
				mockExpEnabled('jql_editor_expand_toggle_accessible_label_exp');
				renderCompactEditor();

				if (action === 'Collapse editor') {
					fireEvent.click(await screen.findByRole('button', { name: 'Expand editor' }));
				}
				const toggle = await screen.findByRole('button', { name: action });
				act(() => toggle.focus());
				expect(await screen.findByRole('tooltip')).toHaveTextContent(action);
				expect(toggle).not.toHaveAccessibleDescription();
				expect(screen.queryByText(action, { selector: '[hidden] *' })).not.toBeInTheDocument();
			},
		);

		it('keeps the action label out of a live region when the button supports it', async () => {
			if (visualRefresh) {
				passGate('rovo_chat_accessible_responses');
			}
			mockExpEnabled('jql_editor_expand_toggle_accessible_label_exp');
			renderCompactEditor();

			const button = await screen.findByRole('button', { name: 'Expand editor' });
			expect(button).toHaveAttribute('aria-live', 'off');
			fireEvent.click(button);
			expect(await screen.findByRole('button', { name: 'Collapse editor' })).toHaveAttribute(
				'aria-live',
				'off',
			);
		});

		it('preserves the legacy name when disabled', async () => {
			mockExpDisabled('jql_editor_expand_toggle_accessible_label_exp');
			renderCompactEditor();

			const toggle = await screen.findByRole('button', { name: 'Editor' });
			expect(toggle).toHaveAttribute('aria-expanded', 'false');
			act(() => toggle.focus());
			expect(await screen.findByRole('tooltip')).toHaveTextContent('Expand editor');
			expect(screen.getByText('Expand editor', { selector: '[hidden] *' })).toBeInTheDocument();
			fireEvent.click(toggle);

			await waitFor(() =>
				expect(screen.getByRole('button', { name: 'Editor' })).toHaveAttribute(
					'aria-expanded',
					'true',
				),
			);
		});

		it('uses host-provided translations for both action labels', async () => {
			mockExpEnabled('jql_editor_expand_toggle_accessible_label_exp');
			renderCompactEditor({
				'jql-editor.ui.jql-editor-controls-content.expand-toggle.expand-tooltip':
					'Show JQL values completely',
				'jql-editor.ui.jql-editor-controls-content.expand-toggle.collapse-tooltip':
					'Show JQL values partially',
			});

			const expand = await screen.findByRole('button', {
				name: 'Show JQL values completely',
			});
			expect(expand).toHaveAttribute('aria-expanded', 'false');
			fireEvent.click(expand);

			const collapse = await screen.findByRole('button', {
				name: 'Show JQL values partially',
			});
			expect(collapse).toHaveAttribute('aria-expanded', 'true');
			fireEvent.click(collapse);

			expect(
				await screen.findByRole('button', { name: 'Show JQL values completely' }),
			).toHaveAttribute('aria-expanded', 'false');
		});
	});

	describe('Assets object rich inline nodes', () => {
		const OBJECT_ARI = 'ari:cloud:cmdb::object/ac72f855-c692-441a-8557-bb958b38f698/10';
		const AVATAR_URL = 'https://assets-media.example.com/icons48/printer.png';
		const ASSETS_QUERY = `Assets IN ("${OBJECT_ARI}")`;

		// Keyed as the API returns it, not as the query spells it — the casing difference matters.
		const onHydrate = async (): Promise<HydratedValues> => ({
			Assets: [
				{
					type: 'assets',
					id: OBJECT_ARI,
					name: 'Object 1 - DT-10',
					avatarUrl: AVATAR_URL,
				},
			],
		});

		const renderEditor = () =>
			render(
				<JQLEditor
					locale={'en'}
					analyticsSource={'test'}
					query={ASSETS_QUERY}
					onUpdate={() => null}
					autocompleteProvider={defaultAutocompleteProvider}
					enableRichInlineNodes
					onHydrate={onHydrate}
				/>,
			);

		it('replaces the ARI with the object name once hydration resolves', async () => {
			const { findByText, queryByText } = renderEditor();

			expect(await findByText('Object 1 - DT-10')).toBeVisible();
			expect(queryByText(OBJECT_ARI)).not.toBeInTheDocument();
		});

		it('shows the hydrated object icon, looked up under the field name the API returned', async () => {
			// The name rides on node attributes; only the icon goes through the store lookup.
			const { container, findByText } = renderEditor();
			await findByText('Object 1 - DT-10');

			await waitFor(() =>
				expect(container.querySelector('img')).toHaveAttribute('src', AVATAR_URL),
			);
		});
	});
});
