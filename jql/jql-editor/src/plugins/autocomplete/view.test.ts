import { EditorState } from '@atlaskit/editor-prosemirror/state';

import { JQLEditorSchema } from '../../schema';
import { type SelectableAutocompleteOption } from './components/types';
import { shouldInsertOpeningParenthesis } from './shouldInsertOpeningParenthesis';
import AutocompletePluginView from './view';

const createOption = (
	overrides: Partial<SelectableAutocompleteOption> = {},
): SelectableAutocompleteOption => ({
	id: 'dc3404f8-af7b-44e3-b582-eb74d0989d80',
	name: 'Team Rocket',
	value: 'team-rocket',
	replacePosition: [0, 0],
	context: {
		operator: 'in',
	},
	matchedText: '',
	type: 'value',
	...overrides,
});

describe('shouldInsertOpeningParenthesis', () => {
	it('returns false for function argument suggestions', () => {
		expect(
			shouldInsertOpeningParenthesis(
				createOption({
					type: 'functionArgument',
				}),
			),
		).toBe(false);
	});

	it('inserts an opening parenthesis for list operator values when not already in a list', () => {
		expect(shouldInsertOpeningParenthesis(createOption())).toBe(true);
	});

	it('still inserts an opening parenthesis for non-function-argument value contexts', () => {
		expect(
			shouldInsertOpeningParenthesis(
				createOption({
					context: {
						functionName: 'currentuser',
						operator: 'in',
					},
				}),
			),
		).toBe(true);
	});
});

describe('AutocompletePluginView', () => {
	const portalActions = {
		onCreatePortal: jest.fn(),
		onDestroyPortal: jest.fn(),
		onRegisterPluginContainer: jest.fn(),
	};

	const createPluginView = (enableRichInlineNodes = true) =>
		new AutocompletePluginView(
			{
				state: EditorState.create({ schema: JQLEditorSchema }),
			} as any,
			{} as any,
			portalActions,
			enableRichInlineNodes,
		);

	it.each([
		{ valueType: 'unit' as const, nodeType: JQLEditorSchema.nodes.unit },
		{ valueType: 'site' as const, nodeType: JQLEditorSchema.nodes.site },
	])('inserts $valueType rich inline nodes when rich inline nodes are enabled', (fixture) => {
		const slice = createPluginView().getSliceForSuggestion(
			createOption({
				name: 'Engineering',
				value: 'entity-1',
				valueType: fixture.valueType,
				context: { field: fixture.valueType, operator: '=' },
			}),
		);

		const node = slice.content.firstChild;
		expect(node?.type).toBe(fixture.nodeType);
		expect(node?.attrs).toMatchObject({
			id: 'entity-1',
			name: 'Engineering',
			fieldName: fixture.valueType,
		});
	});

	const createDispatchingPluginView = (enableRichInlineNodes = true) => {
		const dispatch = jest.fn();
		const pluginView = new AutocompletePluginView(
			{
				state: EditorState.create({ schema: JQLEditorSchema }),
				focus: jest.fn(),
				dispatch,
			} as any,
			{} as any,
			portalActions,
			enableRichInlineNodes,
		);
		return { pluginView, dispatch };
	};

	it.each(['unit', 'site'] as const)(
		'requests hydration when a %s suggestion is selected',
		(valueType) => {
			const { pluginView, dispatch } = createDispatchingPluginView();

			pluginView.onReplaceSuggestion(
				createOption({
					name: 'Engineering',
					value: 'entity-1',
					valueType,
					context: { field: valueType, operator: '=' },
				}),
			);

			expect(dispatch).toHaveBeenCalledTimes(1);
			expect(dispatch.mock.calls[0][0].getMeta('hydrate')).toBe(true);
		},
	);

	it('does not request hydration for unit suggestions when rich inline nodes are disabled', () => {
		const { pluginView, dispatch } = createDispatchingPluginView(false);

		pluginView.onReplaceSuggestion(
			createOption({
				value: 'unit-1',
				valueType: 'unit',
				context: { field: 'unit', operator: '=' },
			}),
		);

		expect(dispatch).toHaveBeenCalledTimes(1);
		expect(dispatch.mock.calls[0][0].getMeta('hydrate')).toBeUndefined();
	});

	it('keeps unit suggestions as plain text when rich inline nodes are disabled', () => {
		const slice = createPluginView(false).getSliceForSuggestion(
			createOption({
				context: { operator: '=' },
				value: 'unit-1',
				valueType: 'unit',
			}),
		);

		expect(slice.content.firstChild?.isText).toBe(true);
		expect(slice.content.textBetween(0, slice.content.size)).toBe('unit-1');
	});
});
