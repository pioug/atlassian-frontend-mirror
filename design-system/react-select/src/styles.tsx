import { type IndicatorsContainerProps } from './components/containers/indicators-container';
import { type ContainerProps } from './components/containers/select-container';
import { type ValueContainerProps } from './components/containers/value-container';
import { type ControlProps } from './components/control';
import { type GroupProps } from './components/group';
import { type GroupHeadingProps } from './components/group-heading';
import { type ClearIndicatorProps } from './components/indicators/clear-indicator';
import { type DropdownIndicatorProps } from './components/indicators/dropdown-indicator';
import { type LoadingIndicatorProps } from './components/indicators/loading-indicator';
import { type InputProps } from './components/input';
import { type MenuProps } from './components/menu';
import { type MenuListProps } from './components/menu-list';
import { type PortalStyleArgs } from './components/menu-portal';
import { type MultiValueProps } from './components/multi-value';
import { type OptionProps } from './components/option';
import { type PlaceholderProps } from './components/placeholder';
import { type SingleValueProps } from './components/single-value';
import type { CSSObjectWithLabel, GroupBase, NoticeProps } from './types';

export interface StylesProps<Option, IsMulti extends boolean, Group extends GroupBase<Option>> {
	clearIndicator: ClearIndicatorProps<Option, IsMulti, Group>;
	container: ContainerProps<Option, IsMulti, Group>;
	control: ControlProps<Option, IsMulti, Group>;
	dropdownIndicator: DropdownIndicatorProps<Option, IsMulti, Group>;
	group: GroupProps<Option, IsMulti, Group>;
	groupHeading: GroupHeadingProps<Option, IsMulti, Group>;
	indicatorsContainer: IndicatorsContainerProps<Option, IsMulti, Group>;
	input: InputProps<Option, IsMulti, Group>;
	loadingIndicator: LoadingIndicatorProps<Option, IsMulti, Group>;
	loadingMessage: NoticeProps<Option, IsMulti, Group>;
	menu: MenuProps<Option, IsMulti, Group>;
	menuList: MenuListProps<Option, IsMulti, Group>;
	menuPortal: PortalStyleArgs;
	multiValue: MultiValueProps<Option, IsMulti, Group>;
	multiValueLabel: MultiValueProps<Option, IsMulti, Group>;
	multiValueRemove: MultiValueProps<Option, IsMulti, Group>;
	noOptionsMessage: NoticeProps<Option, IsMulti, Group>;
	option: OptionProps<Option, IsMulti, Group>;
	placeholder: PlaceholderProps<Option, IsMulti, Group>;
	singleValue: SingleValueProps<Option, IsMulti, Group>;
	valueContainer: ValueContainerProps<Option, IsMulti, Group>;
}

export type StylesConfig<
	Option = unknown,
	IsMulti extends boolean = boolean,
	Group extends GroupBase<Option> = GroupBase<Option>,
> = {
	clearIndicator?: (
		base: CSSObjectWithLabel,
		props: ClearIndicatorProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	container?: (
		base: CSSObjectWithLabel,
		props: ContainerProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	control?: (
		base: CSSObjectWithLabel,
		props: ControlProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	dropdownIndicator?: (
		base: CSSObjectWithLabel,
		props: DropdownIndicatorProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	group?: (
		base: CSSObjectWithLabel,
		props: GroupProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	groupHeading?: (
		base: CSSObjectWithLabel,
		props: GroupHeadingProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	indicatorsContainer?: (
		base: CSSObjectWithLabel,
		props: IndicatorsContainerProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	input?: (
		base: CSSObjectWithLabel,
		props: InputProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	loadingIndicator?: (
		base: CSSObjectWithLabel,
		props: LoadingIndicatorProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	loadingMessage?: (
		base: CSSObjectWithLabel,
		props: NoticeProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	menu?: (base: CSSObjectWithLabel, props: MenuProps<Option, IsMulti, Group>) => CSSObjectWithLabel;
	menuList?: (
		base: CSSObjectWithLabel,
		props: MenuListProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	menuPortal?: (base: CSSObjectWithLabel, props: PortalStyleArgs) => CSSObjectWithLabel;
	multiValue?: (
		base: CSSObjectWithLabel,
		props: MultiValueProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	multiValueLabel?: (
		base: CSSObjectWithLabel,
		props: MultiValueProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	multiValueRemove?: (
		base: CSSObjectWithLabel,
		props: MultiValueProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	noOptionsMessage?: (
		base: CSSObjectWithLabel,
		props: NoticeProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	option?: (
		base: CSSObjectWithLabel,
		props: OptionProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	placeholder?: (
		base: CSSObjectWithLabel,
		props: PlaceholderProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	singleValue?: (
		base: CSSObjectWithLabel,
		props: SingleValueProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
	valueContainer?: (
		base: CSSObjectWithLabel,
		props: ValueContainerProps<Option, IsMulti, Group>,
	) => CSSObjectWithLabel;
};

export type ClassNamesConfig<
	Option = unknown,
	IsMulti extends boolean = boolean,
	Group extends GroupBase<Option> = GroupBase<Option>,
> = {
	clearIndicator?: (props: ClearIndicatorProps<Option, IsMulti, Group>) => string;
	container?: (props: ContainerProps<Option, IsMulti, Group>) => string;
	control?: (props: ControlProps<Option, IsMulti, Group>) => string;
	dropdownIndicator?: (props: DropdownIndicatorProps<Option, IsMulti, Group>) => string;
	group?: (props: GroupProps<Option, IsMulti, Group>) => string;
	groupHeading?: (props: GroupHeadingProps<Option, IsMulti, Group>) => string;
	indicatorsContainer?: (props: IndicatorsContainerProps<Option, IsMulti, Group>) => string;
	input?: (props: InputProps<Option, IsMulti, Group>) => string;
	loadingIndicator?: (props: LoadingIndicatorProps<Option, IsMulti, Group>) => string;
	loadingMessage?: (props: NoticeProps<Option, IsMulti, Group>) => string;
	menu?: (props: MenuProps<Option, IsMulti, Group>) => string;
	menuList?: (props: MenuListProps<Option, IsMulti, Group>) => string;
	menuPortal?: (props: PortalStyleArgs) => string;
	multiValue?: (props: MultiValueProps<Option, IsMulti, Group>) => string;
	multiValueLabel?: (props: MultiValueProps<Option, IsMulti, Group>) => string;
	multiValueRemove?: (props: MultiValueProps<Option, IsMulti, Group>) => string;
	noOptionsMessage?: (props: NoticeProps<Option, IsMulti, Group>) => string;
	option?: (props: OptionProps<Option, IsMulti, Group>) => string;
	placeholder?: (props: PlaceholderProps<Option, IsMulti, Group>) => string;
	singleValue?: (props: SingleValueProps<Option, IsMulti, Group>) => string;
	valueContainer?: (props: ValueContainerProps<Option, IsMulti, Group>) => string;
};

// Merge Utility
// Allows consumers to extend a base Select with additional styles
export function mergeStyles<Option, IsMulti extends boolean, Group extends GroupBase<Option>>(
	source: StylesConfig<Option, IsMulti, Group>,
	target: StylesConfig<Option, IsMulti, Group> = {},
): StylesConfig<Option, IsMulti, Group> {
	// initialize with source styles
	const styles = { ...source };

	// massage in target styles
	Object.keys(target).forEach((keyAsString) => {
		const key = keyAsString as keyof StylesConfig<Option, IsMulti, Group>;
		if (source[key]) {
			styles[key] = (rsCss: any, props: any) => {
				return target[key]!(source[key]!(rsCss, props), props);
			};
		} else {
			styles[key] = target[key] as any;
		}
	});

	return styles;
}
