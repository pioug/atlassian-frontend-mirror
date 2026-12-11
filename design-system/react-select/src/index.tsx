import useStateManager from './use-state-manager';

export { default } from './state-manager';
export { mergeStyles } from './styles';
export { createFilter, type FilterOptionOption } from './filters';
export { components } from './components';
export type { StateManagerProps as Props } from './use-state-manager';
export { useStateManager };

export type { SelectComponentsConfig, SelectComponents } from './components';
export type { ContainerProps } from './components/containers/select-container';
export type { IndicatorsContainerProps } from './components/containers/indicators-container';
export type { ValueContainerProps } from './components/containers/value-container';
export type { ControlProps } from './components/control';
export type { GroupProps } from './components/group';
export type { GroupHeadingProps } from './components/group-heading';
export type { ClearIndicatorProps } from './components/indicators/clear-indicator';
export type { DropdownIndicatorProps } from './components/indicators/dropdown-indicator';
export type { LoadingIndicatorProps } from './components/indicators/loading-indicator';
export type { InputProps } from './components/input';
export type { MenuListProps } from './components/menu-list';
export type { MenuProps } from './components/menu';
export type { MenuPortalProps } from './components/menu-portal';
export type { NoticeProps, MultiValueGenericProps, SelectInstance } from './types';
export type { MultiValueProps } from './components/multi-value';
export type { MultiValueRemoveProps } from './components/multi-value-remove';
export type { OptionProps } from './components/option';
export type { PlaceholderProps } from './components/placeholder';
export type { SingleValueProps } from './components/single-value';
export type { ClassNamesConfig, StylesConfig } from './styles';
export type {
	GroupBase,
	OptionsOrGroups,
	Options,
	SingleValue,
	MultiValue,
	PropsValue,
	OnChangeValue,
	Colors,
	ThemeSpacing,
	Theme,
	ClassNamesState,
	CX,
	GetStyles,
	CommonProps,
	CommonPropsAndClassName,
	ActionMetaBase,
	SelectOptionActionMeta,
	DeselectOptionActionMeta,
	RemoveValueActionMeta,
	PopValueActionMeta,
	ClearActionMeta,
	CreateOptionActionMeta,
	InitialInputFocusedActionMeta,
	ActionMeta,
	SetValueAction,
	InputAction,
	InputActionMeta,
	MenuPlacement,
	CoercedMenuPlacement,
	MenuPosition,
	FocusDirection,
	GetOptionLabel,
	GetOptionValue,
	CSSObjectWithLabel,
} from './types';
export type {
	OptionContext,
	GuidanceContext,
	AriaGuidanceProps,
	AriaOnChangeProps,
	AriaOnFilterProps,
	AriaOnFocusProps,
	AriaLiveMessages,
	AriaGuidance,
	AriaOnChange,
	AriaOnFilter,
	AriaOnFocus,
} from './accessibility';
export type { FormatOptionLabelContext, FormatOptionLabelMeta } from './select';
