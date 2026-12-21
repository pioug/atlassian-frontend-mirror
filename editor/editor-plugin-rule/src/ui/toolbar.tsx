import React from 'react';

import type { IntlShape } from 'react-intl';

import type { BodiedRuleAlignment } from '@atlaskit/adf-schema/bodied-rule';
import { alignmentMessages } from '@atlaskit/editor-common/alignment';
import { AlignmentIconMap } from '@atlaskit/editor-common/alignment-icon-map';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import type { Keymap } from '@atlaskit/editor-common/keymaps';
import { alignCenter, alignLeft, alignRight, tooltip } from '@atlaskit/editor-common/keymaps';
import commonMessages from '@atlaskit/editor-common/messages';
import { ruleMessages } from '@atlaskit/editor-common/messages/rule';
import { editorCommandToPMCommand } from '@atlaskit/editor-common/preset/editor-commands';
import { Shortcut } from '@atlaskit/editor-common/Shortcut';
import type { Command } from '@atlaskit/editor-common/types/command';
import type {
	FloatingToolbarConfig,
	FloatingToolbarItem,
} from '@atlaskit/editor-common/types/floating-toolbar';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { hexToEditorTextPaletteColor } from '@atlaskit/editor-palette/text';
import type { NodeType } from '@atlaskit/editor-prosemirror/model';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { findDomRefAtPos } from '@atlaskit/editor-prosemirror/utils';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { akEditorSelectedNodeClassName } from '@atlaskit/editor-shared-styles/constants';
import { AlignTextCenterIcon } from '@atlaskit/editor-toolbar/align-text-center-icon';
import { AlignTextLeftIcon } from '@atlaskit/editor-toolbar/align-text-left-icon';
import { AlignTextRightIcon } from '@atlaskit/editor-toolbar/align-text-right-icon';
import { FieldTextIcon } from '@atlaskit/editor-toolbar/field-text-icon';
import { getShortcutKeys } from '@atlaskit/editor-toolbar/toolbar-keyboard-shortcut-hint';
import CopyIcon from '@atlaskit/icon/core/copy';
import CustomizeIcon from '@atlaskit/icon/core/customize';
import DeleteIcon from '@atlaskit/icon/core/delete';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import {
	addTextToRule,
	getSelectedDivider,
	isBodiedRuleAlignmentEnabled,
	removeHorizontalRule,
	updateBodiedRuleAlignment,
	updateHorizontalRuleColor,
	updateHorizontalRuleStyle,
	updateHorizontalRuleWeight,
} from '../pm-plugins/commands';
import type { RulePlugin } from '../rulePluginType';
import type { DividerStyle, DividerWeight } from './constants';
import { dividerColorPalette } from './dividerColorPalette';
import { dividerPaletteTooltipMessages } from './dividerColorPaletteMessages';
import { DividerOptions } from './DividerOptions';

const dividerAlignmentIcons = {
	start: () => <AlignmentIconMap alignment="start" size="small" />,
	center: () => <AlignmentIconMap alignment="center" size="small" />,
	end: () => <AlignmentIconMap alignment="end" size="small" />,
};

const getToolbarItems = (
	formatMessage: IntlShape['formatMessage'],
	ruleNodeType: NodeType,
	isAlignmentEnabled: boolean,
	ruleAttrs: {
		alignment?: BodiedRuleAlignment;
		color?: string;
		style?: DividerStyle;
		weight?: DividerWeight;
	},
	api?: ExtractInjectionAPI<RulePlugin>,
): FloatingToolbarItem<Command>[] => {
	const editorAnalyticsAPI = api?.analytics?.actions;
	const hoverDecoration = api?.decorations?.actions.hoverDecoration;
	const hoverDecorationProps = (className?: string) => ({
		onMouseEnter: hoverDecoration?.(ruleNodeType, true, className),
		onMouseLeave: hoverDecoration?.(ruleNodeType, false, className),
		onFocus: hoverDecoration?.(ruleNodeType, true, className),
		onBlur: hoverDecoration?.(ruleNodeType, false, className),
	});

	const currentColor = ruleAttrs.color || token('color.border');

	const items: FloatingToolbarItem<Command>[] = [
		{
			id: 'divider-options',
			type: 'dropdown',
			testId: 'divider-options',
			title: formatMessage(ruleMessages.dividerOptions),
			iconBefore: CustomizeIcon,
			options: {
				width: 272,
				height: 184,
				render: ({ dispatchCommand }) =>
					React.createElement(DividerOptions, {
						style: ruleAttrs.style,
						weight: ruleAttrs.weight,
						onStyleChange: (style) =>
							dispatchCommand(updateHorizontalRuleStyle(style, editorAnalyticsAPI)),
						onWeightChange: (weight) =>
							dispatchCommand(updateHorizontalRuleWeight(weight, editorAnalyticsAPI)),
					}),
			},
		},
		{
			id: 'divider-color-picker',
			type: 'select',
			selectType: 'color',
			title: formatMessage(ruleMessages.dividerColors),
			isAriaExpanded: true,
			hideExpandIcon: true,
			defaultValue: dividerColorPalette.find((color) => color.value === currentColor) || {
				label: formatMessage(ruleMessages.customDividerColor),
				value: currentColor,
				// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
				border: dividerColorPalette[0].border,
			},
			options: dividerColorPalette,
			cols: 10,
			hexToPaletteColor: (color) =>
				color === token('color.border') ? color : hexToEditorTextPaletteColor(color),
			paletteColorTooltipMessages: dividerPaletteTooltipMessages,
			onChange: (option) => updateHorizontalRuleColor(option.value, editorAnalyticsAPI),
		},
		{
			type: 'separator',
			fullHeight: true,
		},
	];

	if (isExperimentEnabled('platform_editor_lovability_dividers_m2')) {
		const currentAlignment = ruleAttrs.alignment ?? 'center';
		const useNewMenu = fg('platform-dst-new-menu');
		const getAlignmentShortcut = (keymap: Keymap) => {
			const shortcutLabel = tooltip(keymap);
			return useNewMenu
				? { shortcut: getShortcutKeys(shortcutLabel) }
				: { elemAfter: <Shortcut>{shortcutLabel}</Shortcut> };
		};
		items.push({
			id: 'divider-add-text',
			testId: 'divider-add-text',
			type: 'button',
			showTitle: true,
			title: formatMessage(ruleMessages.addText),
			ariaLabel: formatMessage(ruleMessages.addText),
			icon: FieldTextIcon,
			onClick: addTextToRule(api?.analytics?.actions),
		});
		items.push({
			id: 'divider-align-text',
			testId: 'divider-align-text',
			type: 'dropdown',
			title: formatMessage(ruleMessages.alignText),
			disabled: !isAlignmentEnabled,
			icon: dividerAlignmentIcons[currentAlignment],
			showSelected: false,
			options: [
				{
					id: 'divider-align-left',
					title: formatMessage(alignmentMessages.alignLeft),
					icon: <AlignTextLeftIcon label="" size="small" />,
					domItemOptions: { type: 'item-checkbox' },
					selected: currentAlignment === 'start',
					...getAlignmentShortcut(alignLeft),
					onClick: editorCommandToPMCommand(updateBodiedRuleAlignment('start', editorAnalyticsAPI)),
				},
				{
					id: 'divider-align-center',
					title: formatMessage(alignmentMessages.alignCenter),
					icon: <AlignTextCenterIcon label="" size="small" />,
					domItemOptions: { type: 'item-checkbox' },
					selected: currentAlignment === 'center',
					...getAlignmentShortcut(alignCenter),
					onClick: editorCommandToPMCommand(
						updateBodiedRuleAlignment('center', editorAnalyticsAPI),
					),
				},
				{
					id: 'divider-align-right',
					title: formatMessage(alignmentMessages.alignRight),
					icon: <AlignTextRightIcon label="" size="small" />,
					domItemOptions: { type: 'item-checkbox' },
					selected: currentAlignment === 'end',
					...getAlignmentShortcut(alignRight),
					onClick: editorCommandToPMCommand(updateBodiedRuleAlignment('end', editorAnalyticsAPI)),
				},
			],
		});
	}

	const overflowMenuItems: FloatingToolbarItem<Command>[] = [
		{
			type: 'overflow-dropdown',
			options: [
				{
					title: formatMessage(commonMessages.copyToClipboard),
					icon: <CopyIcon label="" />,
					onClick: () => {
						api?.core?.actions.execute(
							api?.floatingToolbar?.commands.copyNode(ruleNodeType, INPUT_METHOD.FLOATING_TB),
						);
						return true;
					},
					...hoverDecorationProps(akEditorSelectedNodeClassName),
				},
				{
					title: formatMessage(commonMessages.delete),
					appearance: fg('platform-dst-new-menu') ? 'danger' : undefined,
					icon: <DeleteIcon label="" />,
					onClick: removeHorizontalRule(editorAnalyticsAPI),
					...hoverDecorationProps(),
				},
			],
		},
	];

	items.push(...overflowMenuItems);

	return items;
};

export const getToolbarConfig = (
	state: EditorState,
	intl: IntlShape,
	api?: ExtractInjectionAPI<RulePlugin>,
): FloatingToolbarConfig | undefined => {
	const { formatMessage } = intl;

	const ruleNode = getSelectedDivider(state);
	if (!ruleNode) {
		return undefined;
	}

	const getDomRef = (editorView: EditorView) => {
		const domAtPos = editorView.domAtPos.bind(editorView);
		const element = findDomRefAtPos(ruleNode.pos, domAtPos) as HTMLDivElement;
		return element;
	};

	return {
		title: formatMessage(ruleMessages.dividerFloatingControls),
		getDomRef,
		nodeType: [ruleNode.node.type],
		items: getToolbarItems(
			formatMessage,
			ruleNode.node.type,
			isBodiedRuleAlignmentEnabled(ruleNode.node),
			ruleNode.node.attrs,
			api,
		),
		scrollable: true,
	};
};
