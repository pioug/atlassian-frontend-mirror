import type { SelectComponents, SelectComponentsConfig } from '../../components';
import type { OptionalSelectProps, SelectProps } from '../../select';
import type { ClassNamesConfig, StylesConfig, StylesProps } from '../../styles';
import type { CSSObjectWithLabel, GroupBase } from '../../types';
import type { StateManagerProps } from '../../use-state-manager';

type AssertTrue<T extends true> = T;
type AssertMutualAssignability<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
type AssertExactKeys<A, B> = [Exclude<keyof A, keyof B> | Exclude<keyof B, keyof A>] extends [never]
	? true
	: never;
type RemoveIndexSignature<T> = {
	[
		K in keyof T as string extends K
			? never
			: number extends K
				? never
				: symbol extends K
					? never
					: K
	]: T[K];
};

interface SampleOption {
	label: string;
	value: string;
}

type SampleGroup = GroupBase<SampleOption>;

type ExpectedStylesConfig = {
	[K in keyof StylesProps<SampleOption, false, SampleGroup>]?: (
		base: CSSObjectWithLabel,
		props: StylesProps<SampleOption, false, SampleGroup>[K],
	) => CSSObjectWithLabel;
};

type ExpectedClassNamesConfig = {
	[K in keyof StylesProps<SampleOption, false, SampleGroup>]?: (
		props: StylesProps<SampleOption, false, SampleGroup>[K],
	) => string;
};

type _StylesConfigKeysMatch = AssertTrue<
	AssertExactKeys<
		StylesConfig<SampleOption, false, SampleGroup>,
		StylesProps<SampleOption, false, SampleGroup>
	>
>;
type _StylesConfigExactMatch = AssertTrue<
	AssertMutualAssignability<StylesConfig<SampleOption, false, SampleGroup>, ExpectedStylesConfig>
>;
type _ClassNamesConfigKeysMatch = AssertTrue<
	AssertExactKeys<
		ClassNamesConfig<SampleOption, false, SampleGroup>,
		StylesProps<SampleOption, false, SampleGroup>
	>
>;
type _ClassNamesConfigExactMatch = AssertTrue<
	AssertMutualAssignability<
		ClassNamesConfig<SampleOption, false, SampleGroup>,
		ExpectedClassNamesConfig
	>
>;
type _SelectComponentsConfigKeysMatch = AssertTrue<
	AssertExactKeys<
		SelectComponentsConfig<SampleOption, false, SampleGroup>,
		SelectComponents<SampleOption, false, SampleGroup>
	>
>;
type _SelectComponentsConfigExactMatch = AssertTrue<
	AssertMutualAssignability<
		SelectComponentsConfig<SampleOption, false, SampleGroup>,
		Partial<SelectComponents<SampleOption, false, SampleGroup>>
	>
>;
type _OptionalSelectPropsKeysMatch = AssertTrue<
	AssertExactKeys<
		RemoveIndexSignature<OptionalSelectProps<SampleOption, false, SampleGroup>>,
		RemoveIndexSignature<SelectProps<SampleOption, false, SampleGroup>>
	>
>;
type _OptionalSelectPropsExactMatch = AssertTrue<
	AssertMutualAssignability<
		RemoveIndexSignature<OptionalSelectProps<SampleOption, false, SampleGroup>>,
		RemoveIndexSignature<Partial<SelectProps<SampleOption, false, SampleGroup>>>
	>
>;
type _OptionalSelectPropsHasIndexSignature = AssertTrue<
	string extends keyof OptionalSelectProps<SampleOption, false, SampleGroup> ? true : never
>;

describe('@atlaskit/react-select concrete type contracts', () => {
	it('preserves key parity, implicit index signatures, and strict property checks', () => {
		const validStyles: StylesConfig<SampleOption, false> = {
			control: (base, state) => ({
				...base,
				opacity: state.isDisabled ? 0.5 : 1,
			}),
			menuPortal: (base) => ({ ...base, zIndex: 2 }),
		};
		const stylesAsRecord: Record<string, unknown> = validStyles;

		const validClassNames: ClassNamesConfig<SampleOption, false> = {
			control: (state) => (state.isFocused ? 'focused' : ''),
		};
		const classNamesAsRecord: Record<string, unknown> = validClassNames;

		const validComponents: SelectComponentsConfig<SampleOption, false, SampleGroup> = {
			DropdownIndicator: null,
		};
		const componentsAsRecord: Record<string, unknown> = validComponents;

		const validStateManagerProps: StateManagerProps<SampleOption, false> = {
			defaultInputValue: 'hello',
			defaultMenuIsOpen: false,
			defaultValue: { label: 'A', value: 'a' },
			menuPlacement: 'auto',
			styles: validStyles,
			classNames: validClassNames,
			components: validComponents,
		};
		const stateManagerAsRecord: Record<string, unknown> = validStateManagerProps;

		const invalidStyles: StylesConfig<SampleOption, false> = {
			// @ts-expect-error StylesConfig slots must be style callback functions
			control: 'not-a-function',
		};

		const invalidClassNames: ClassNamesConfig<SampleOption, false> = {
			// @ts-expect-error ClassNamesConfig functions must return string
			option: () => 42,
		};

		const invalidStateManagerProps: StateManagerProps<SampleOption, false> = {
			// @ts-expect-error menuPlacement only accepts 'auto' | 'bottom' | 'top'
			menuPlacement: 'invalid',
		};

		const exactKeyAssertions: [
			_StylesConfigKeysMatch,
			_StylesConfigExactMatch,
			_ClassNamesConfigKeysMatch,
			_ClassNamesConfigExactMatch,
			_SelectComponentsConfigKeysMatch,
			_SelectComponentsConfigExactMatch,
			_OptionalSelectPropsKeysMatch,
			_OptionalSelectPropsExactMatch,
			_OptionalSelectPropsHasIndexSignature,
		] = [true, true, true, true, true, true, true, true, true];

		expect(stylesAsRecord).toBeDefined();
		expect(classNamesAsRecord).toBeDefined();
		expect(componentsAsRecord).toBeDefined();
		expect(stateManagerAsRecord).toBeDefined();
		expect(invalidStyles).toBeDefined();
		expect(invalidClassNames).toBeDefined();
		expect(invalidStateManagerProps).toBeDefined();
		expect(exactKeyAssertions).toHaveLength(9);
	});
});
