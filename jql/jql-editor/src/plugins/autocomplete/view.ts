import { type FunctionComponent } from 'react';

import { Fragment, type Node, Slice } from '@atlaskit/editor-prosemirror/model';
import { type EditorState, TextSelection } from '@atlaskit/editor-prosemirror/state';
import { type EditorView } from '@atlaskit/editor-prosemirror/view';
import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { type PortalActions } from '../../ui/jql-editor-portal-provider/types';
import getDocumentPosition from '../common/get-document-position';
import { type PluginKeymap } from '../common/plugin-keymap';
import ReactPluginView from '../common/react-plugin-view';
import Autocomplete from './components/autocomplete';
import { type AutocompleteProps, type SelectableAutocompleteOption } from './components/types';
import { AUTOCOMPLETE_PLUGIN_NAME, JQLAutocompletePluginKey } from './constants';
import { shouldInsertOpeningParenthesis } from './shouldInsertOpeningParenthesis';

const isRichInlineOperandOption = (type: SelectableAutocompleteOption['type']): boolean =>
	type === 'value' || type === 'functionArgument';

export default class AutocompletePluginView extends ReactPluginView<AutocompleteProps> {
	private readonly view: EditorView;
	private readonly keymap: PluginKeymap;
	private readonly enableRichInlineNodes: boolean;

	constructor(
		view: EditorView,
		keymap: PluginKeymap,
		portalActions: PortalActions,
		enableRichInlineNodes: boolean,
	) {
		super(portalActions, AUTOCOMPLETE_PLUGIN_NAME, 'main');
		this.view = view;
		this.keymap = keymap;
		this.enableRichInlineNodes = enableRichInlineNodes;
	}

	getComponent = (): FunctionComponent<AutocompleteProps> => {
		return Autocomplete;
	};

	getInitialComponentProps = (): AutocompleteProps => {
		return {
			keymap: this.keymap,
			onClick: this.onReplaceSuggestion,
		};
	};

	isSameState(state: EditorState, prevState: EditorState): boolean {
		return prevState.doc.eq(state.doc) && prevState.selection.eq(state.selection);
	}

	onReplaceSuggestion = (option: SelectableAutocompleteOption): void => {
		const [from, to] = option.replacePosition;

		const transaction = this.view.state.tr;

		transaction.setMeta(JQLAutocompletePluginKey, true);

		// Request query hydration if we are inserting a user node
		if (
			this.enableRichInlineNodes &&
			isRichInlineOperandOption(option.type) &&
			option.valueType === 'user'
		) {
			transaction.setMeta('hydrate', true);
		}

		if (
			this.enableRichInlineNodes &&
			isRichInlineOperandOption(option.type) &&
			(option.valueType === 'team' ||
				(option.valueType === 'focusArea' && isExperimentEnabled('focus_in_jira_m1')) ||
				option.valueType === 'unit' ||
				option.valueType === 'site' ||
				(option.valueType === 'goal' &&
					FeatureGates.getExperimentValue(
						'anip-1095-goals-in-harmonised-filter',
						'isEnabled',
						false,
					)) ||
				(option.valueType === 'project' &&
					FeatureGates.getExperimentValue(
						'atlassian_projects_-_native_integration',
						'releaseVersion',
						-1,
					) >= 1) ||
				option.valueType === 'assets')
		) {
			transaction.setMeta('hydrate', true);
		}

		const documentFrom = getDocumentPosition(transaction.doc, from);
		const documentTo = getDocumentPosition(transaction.doc, to);

		// Change current selection to the mapped replace position
		transaction.setSelection(TextSelection.create(transaction.doc, documentTo, documentFrom));

		// Replace selected range with the selected autocomplete option
		transaction.replaceSelection(this.getSliceForSuggestion(option));

		this.view.focus();
		this.view.dispatch(transaction);
	};

	getSliceForSuggestion = (option: SelectableAutocompleteOption): Slice => {
		const { value, name, nameOnRichInlineNode, valueType, context } = option;

		const nodes: Node[] = [];

		if (shouldInsertOpeningParenthesis(option)) {
			nodes.push(this.view.state.schema.text('('));
		}

		const textContent = this.view.state.schema.text(value);

		if (!this.enableRichInlineNodes) {
			nodes.push(textContent);
		} else {
			switch (valueType) {
				case 'user': {
					const attributes = {
						type: 'user',
						id: value,
						name: nameOnRichInlineNode ?? name,
						fieldName: context?.field,
					};
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					nodes.push(this.view.state.schema.nodes.user.create(attributes, textContent));
					break;
				}
				case 'team': {
					const attributes = {
						type: 'team',
						id: value,
						name: nameOnRichInlineNode ?? name,
						fieldName: context?.field,
					};
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					nodes.push(this.view.state.schema.nodes.team.create(attributes, textContent));
					break;
				}
				case 'project': {
					if (
						FeatureGates.getExperimentValue(
							'atlassian_projects_-_native_integration',
							'releaseVersion',
							-1,
						) >= 1
					) {
						const attributes = {
							type: 'project',
							id: value,
							name: nameOnRichInlineNode ?? name,
							fieldName: context?.field,
						};
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						nodes.push(this.view.state.schema.nodes.project.create(attributes, textContent));
					} else {
						nodes.push(textContent);
					}
					break;
				}
				case 'focusArea': {
					if (isExperimentEnabled('focus_in_jira_m1')) {
						const attributes = {
							type: 'focusArea',
							id: value,
							name: nameOnRichInlineNode ?? name,
							fieldName: context?.field,
						};
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						nodes.push(this.view.state.schema.nodes.focusArea.create(attributes, textContent));
					} else {
						nodes.push(textContent);
					}
					break;
				}
				case 'goal': {
					if (
						FeatureGates.getExperimentValue(
							'anip-1095-goals-in-harmonised-filter',
							'isEnabled',
							false,
						)
					) {
						const attributes = {
							type: 'goal',
							id: value,
							name: nameOnRichInlineNode ?? name,
							fieldName: context?.field,
						};
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						nodes.push(this.view.state.schema.nodes.goal.create(attributes, textContent));
					} else {
						nodes.push(textContent);
					}
					break;
				}
				case 'assets': {
					const attributes = {
						type: 'assets',
						id: value,
						name: nameOnRichInlineNode ?? name,
						fieldName: context?.field,
					};
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					nodes.push(this.view.state.schema.nodes.assets.create(attributes, textContent));
					break;
				}
				case 'unit': {
					const attributes = {
						type: 'unit',
						id: value,
						name: nameOnRichInlineNode ?? name,
						fieldName: context?.field,
					};
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					nodes.push(this.view.state.schema.nodes.unit.create(attributes, textContent));
					break;
				}
				case 'site': {
					const attributes = {
						type: 'site',
						id: value,
						name: nameOnRichInlineNode ?? name,
						fieldName: context?.field,
					};
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					nodes.push(this.view.state.schema.nodes.site.create(attributes, textContent));
					break;
				}
				default: {
					nodes.push(textContent);
					break;
				}
			}
		}

		return new Slice(Fragment.from(nodes), 0, 0);
	};
}
