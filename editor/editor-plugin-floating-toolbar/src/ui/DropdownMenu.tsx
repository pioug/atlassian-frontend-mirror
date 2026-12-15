/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { memo, useCallback, useState } from 'react';
import type { ComponentType, FC } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
// eslint-disable-next-line @atlaskit/design-system/no-deprecated-imports
import type { WithIntlProps, WrappedComponentProps } from 'react-intl';
import { injectIntl, useIntl } from 'react-intl';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenuItem } from '@atlaskit/editor-common/DropdownMenuItem';
import { DropdownSeparator } from '@atlaskit/editor-common/DropdownSeparator';
import type { ExtensionAPI } from '@atlaskit/editor-common/extensions/extension-handler';
import type { ExtensionProvider } from '@atlaskit/editor-common/extensions/extension-provider';
import type {
	DropdownOptionT,
	FloatingToolbarOverflowDropdownOptions,
	OverflowDropdownGroup,
} from '@atlaskit/editor-common/types/floating-toolbar';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import HeadingItem from '@atlaskit/menu/heading-item';
import type { ButtonItemProps } from '@atlaskit/menu/types';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

export const menuItemDimensions = {
	width: 175,
	height: 32,
};

const headingStyles = css({
	padding: `${token('space.200')} 0 ${token('space.100')}`,
});

// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage/preview
const menuContainerStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values -- Ignored via go/DSP-18766
	minWidth: `${menuItemDimensions.width}px`,

	// temporary solution to retain spacing defined by @atlaskit/Item
	// eslint-disable-next-line @atlaskit/design-system/no-nested-styles, @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& button': {
		minHeight: token('space.400'),
		padding: `${token('space.100')} ${token('space.100')} 7px`,

		// eslint-disable-next-line @atlaskit/design-system/no-nested-styles, @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
		'& > [data-item-elem-before]': {
			marginRight: token('space.050'),
		},
	},
});

// itemSpacing is used in calculations expecting a number, hence not using a space token
export const itemSpacing = 4;
export interface Props {
	dispatchCommand: Function;
	editorView?: EditorView;
	hide: Function;
	items: Array<DropdownOptionT<Function>> | FloatingToolbarOverflowDropdownOptions<Function>;
	showSelected?: boolean;
}
export type ExtensionProps = {
	extensionApi?: ExtensionAPI;
	extensionProvider?: Promise<ExtensionProvider>;
};
// Extend the ButtonItem component type to allow mouse events to be accepted from the Typescript check
export interface DropdownButtonItemProps extends ButtonItemProps {
	onBlur?: (event: React.MouseEvent | React.KeyboardEvent) => void;
	onFocus?: (event: React.MouseEvent | React.KeyboardEvent) => void;
	onMouseEnter?: (event: React.MouseEvent | React.KeyboardEvent) => void;
	onMouseLeave?: (event: React.MouseEvent | React.KeyboardEvent) => void;
	onMouseOut?: (event: React.MouseEvent | React.KeyboardEvent) => void;
	onMouseOver?: (event: React.MouseEvent | React.KeyboardEvent) => void;
}

const Dropdown = memo((props: Props & WrappedComponentProps) => {
	const { hide, dispatchCommand, items, intl, editorView, showSelected = true } = props;

	return (
		<div css={menuContainerStyles} role="menu">
			{/* eslint-disable-next-line @atlassian/perf-linting/no-expensive-computations-in-render -- Ignored via go/ees017 (to be fixed) */}
			{items
				.filter((item) => item && (!('hidden' in item) || !item.hidden))
				.map((item, idx) => {
					if (!('type' in item)) {
						return (
							<DropdownMenuItem
								// Ignored via go/ees005
								// eslint-disable-next-line react/no-array-index-key
								key={idx}
								item={item}
								hide={hide}
								dispatchCommand={dispatchCommand}
								editorView={editorView}
								showSelected={showSelected}
								intl={intl}
							/>
						);
					}
					if (item.type === 'separator') {
						// eslint-disable-next-line react/no-array-index-key
						return <DropdownSeparator key={idx} />;
					}
					if (item.type === 'overflow-dropdown-heading') {
						return (
							<div key={item.title} css={headingStyles}>
								<HeadingItem>{item.title}</HeadingItem>
							</div>
						);
					}
					if (item.type === 'custom') {
						const dropdownMenuOptions = { hide, dispatchCommand, editorView, showSelected, intl };
						return item.render(editorView, dropdownMenuOptions);
					}
				})}
		</div>
	);
});

const _default_1: FC<WithIntlProps<Props & WrappedComponentProps>> & {
	WrappedComponent: ComponentType<Props & WrappedComponentProps>;
} = injectIntl(Dropdown);
export default _default_1;

export const NewDropdownMenuItems = ({
	items,
	dispatchCommand,
	hide,
	editorView,
	showSelected = true,
}: Props): React.JSX.Element => {
	const intl = useIntl();
	const [visibleGroups, setVisibleGroups] = useState<Record<string, boolean>>({});
	const onGroupVisibilityChange = useCallback((id: string, isVisible: boolean) => {
		setVisibleGroups((current) =>
			(current[id] === true) === isVisible ? current : { ...current, [id]: isVisible },
		);
	}, []);
	const sections: {
		customGroup?: (group: OverflowDropdownGroup) => React.ReactNode;
		groupId?: string;
		items: React.ReactNode[];
		key: React.Key;
		title?: string;
	}[] = [{ key: -1, items: [] }];

	for (const [index, item] of items.entries()) {
		if (!item) {
			continue;
		}
		if ('type' in item) {
			switch (item.type) {
				case 'separator':
					sections.push({ key: index, items: [] });
					break;
				case 'overflow-dropdown-heading':
					sections.push({ key: index, title: item.title, items: [] });
					break;
				case 'custom': {
					if (item.hidden) {
						break;
					}
					const dropdownOptions = { hide, dispatchCommand, editorView, showSelected, intl };
					if (item.groupId) {
						sections.push(
							{
								key: item.groupId,
								groupId: item.groupId,
								items: [],
								customGroup: (group) => item.render(editorView, dropdownOptions, group),
							},
							{ key: index, items: [] },
						);
						break;
					}
					sections[sections.length - 1].items.push(
						<React.Fragment key={index}>{item.render(editorView, dropdownOptions)}</React.Fragment>,
					);
					break;
				}
			}
		} else if (!item.hidden) {
			const runCommands =
				(...commands: (typeof item.onMouseEnter)[]) =>
				() => {
					for (const command of commands) {
						if (command) {
							dispatchCommand(command);
						}
					}
				};
			const handleClick = () => {
				dispatchCommand(item.onClick);
				hide();
			};
			const menuItem = (
				<DropdownItem
					appearance={item.appearance}
					elemBefore={item.icon}
					elemAfter={item.elemAfter}
					shortcut={item.shortcut}
					isDisabled={item.disabled}
					isSelected={item.selected}
					shouldHideSelectionIndicator={!showSelected}
					description={item.description}
					testId={item.testId}
					role={item.domItemOptions?.type === 'item-checkbox' ? 'menuitemcheckbox' : 'menuitem'}
					aria-checked={item.domItemOptions?.type === 'item-checkbox' ? item.selected : undefined}
					onClick={handleClick}
					onMouseEnter={runCommands(item.onMouseOver, item.onMouseEnter)}
					onMouseLeave={runCommands(item.onMouseOut, item.onMouseLeave)}
					onFocus={runCommands(item.onFocus ?? item.onMouseOver)}
					onBlur={runCommands(item.onBlur ?? item.onMouseOut)}
				>
					{item.title}
				</DropdownItem>
			);
			const entry = item.tooltip ? <Tooltip content={item.tooltip}>{menuItem}</Tooltip> : menuItem;
			const key = item.id ?? item.testId ?? index;
			sections[sections.length - 1].items.push(
				item.onMouseDown ? (
					<div key={key} role="presentation" onMouseDown={runCommands(item.onMouseDown)}>
						{entry}
					</div>
				) : (
					<React.Fragment key={key}>{entry}</React.Fragment>
				),
			);
		}
	}

	const groups: React.JSX.Element[] = [];
	let hasPreviousGroup = false;
	for (const section of sections) {
		if (section.customGroup && section.groupId) {
			groups.push(
				<React.Fragment key={section.key}>
					{section.customGroup({
						id: section.groupId,
						hasSeparator: hasPreviousGroup,
						onVisibilityChange: onGroupVisibilityChange,
					})}
				</React.Fragment>,
			);
			hasPreviousGroup ||= visibleGroups[section.groupId] === true;
		} else if (section.title || section.items.length) {
			groups.push(
				<DropdownItemGroup key={section.key} title={section.title} hasSeparator={hasPreviousGroup}>
					{section.items}
				</DropdownItemGroup>,
			);
			hasPreviousGroup = true;
		}
	}
	return <React.Fragment>{groups}</React.Fragment>;
};
