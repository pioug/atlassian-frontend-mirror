import React from 'react';

import type { MultiValue, OnChangeValue, SingleValue } from '@atlaskit/react-select/types';
import type { AsyncAdditionalProps } from '@atlaskit/react-select/use-async';

import AsyncCreatableSelect from '../../../async-creatable-select';
import AsyncSelect from '../../../async-select';
import CreatableSelect from '../../../creatable-select';
import Select from '../../../select';
import { SelectWithoutAnalytics } from '../../../select-without-analytics';
import type {
	AsyncSelectProps,
	AtlaskitSelectProps,
	CreatableSelectProps,
	GroupType,
	SelectProps,
	StylesConfig,
} from '../../../types';

type AssertTrue<T extends true> = T;
type AssertAssignable<Source, Target> = [Source] extends [Target] ? true : false;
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

type _SelectPropsAssignable = AssertTrue<
	AssertAssignable<SelectProps<SampleOption, false>, AtlaskitSelectProps<SampleOption, false>>
>;
type _AsyncSelectPropsAssignable = AssertTrue<
	AssertAssignable<AsyncSelectProps<SampleOption, false>, AtlaskitSelectProps<SampleOption, false>>
>;
type _CreatableSelectPropsAssignable = AssertTrue<
	AssertAssignable<
		CreatableSelectProps<SampleOption, false>,
		AtlaskitSelectProps<SampleOption, false>
	>
>;
type _AsyncAdditionalPropsCovered = AssertTrue<
	AssertAssignable<
		keyof AsyncAdditionalProps<SampleOption, GroupType<SampleOption>>,
		keyof RemoveIndexSignature<AtlaskitSelectProps<SampleOption, false>>
	>
>;

describe('@atlaskit/select concrete type contracts', () => {
	it('preserves Select prop ergonomics, IsMulti inference, and strict async/creatable checking', () => {
		const options: SampleOption[] = [{ label: 'One', value: 'one' }];

		const validStyles: StylesConfig<SampleOption, false> = {
			control: (base) => ({ ...base }),
		};
		const stylesAsRecord: Record<string, unknown> = validStyles;

		const singleSelect = (
			<Select<SampleOption>
				options={options}
				styles={validStyles}
				onChange={(value: SingleValue<SampleOption>) => {
					void value?.value;
				}}
			/>
		);

		const multiSelect = (
			<Select<SampleOption, true>
				isMulti
				options={options}
				onChange={(value: MultiValue<SampleOption>) => {
					void value.length;
				}}
			/>
		);

		const dynamicIsMulti: boolean = options.length > 0;
		const dynamicSelect = (
			<Select<SampleOption, boolean>
				isMulti={dynamicIsMulti}
				options={options}
				onChange={(value: OnChangeValue<SampleOption, boolean>) => {
					void value;
				}}
			/>
		);

		const asyncOnBaseSelect = (
			<Select<SampleOption>
				defaultOptions={options}
				loadOptions={async () => options}
				onCreateOption={(input: string) => {
					void input;
				}}
			/>
		);

		const syncCallbackLoadOptions = (
			<Select<SampleOption>
				loadOptions={(_query, done) => {
					if (dynamicIsMulti) {
						done(options);
					} else {
						done();
					}
				}}
			/>
		);

		const optionalCallbackParamLoader = (
			_query: string,
			done: (loaded?: readonly SampleOption[]) => void,
		) => {
			done();
		};
		const optionalCallbackParamSelect = (
			<Select<SampleOption> loadOptions={optionalCallbackParamLoader} />
		);

		const asyncCallbackLoadOptions = (
			<Select<SampleOption>
				loadOptions={async (_query, done) => {
					const fetched = await Promise.resolve(options);
					done(fetched);
				}}
			/>
		);

		const conditionalLoadOptions = (
			<Select<SampleOption> loadOptions={async () => (dynamicIsMulti ? options : undefined)} />
		);

		const withoutAnalytics = <SelectWithoutAnalytics<SampleOption> options={options} />;
		const asyncVariant = <AsyncSelect<SampleOption> loadOptions={async () => options} />;
		const creatableVariant = <CreatableSelect<SampleOption> options={options} />;
		const asyncCreatableVariant = (
			<AsyncCreatableSelect<SampleOption> loadOptions={async () => options} />
		);

		const invalidLoadOptions = (
			<Select<SampleOption>
				// @ts-expect-error loadOptions must return Promise<OptionsOrGroups | void> | void
				loadOptions={async () => 'not-options'}
			/>
		);

		const invalidDefaultOptions = (
			<Select<SampleOption>
				// @ts-expect-error defaultOptions must be OptionsOrGroups | boolean
				defaultOptions={{ label: 'Single group, not array', options }}
			/>
		);

		const assignabilityAssertions: [
			_SelectPropsAssignable,
			_AsyncSelectPropsAssignable,
			_CreatableSelectPropsAssignable,
			_AsyncAdditionalPropsCovered,
		] = [true, true, true, true];

		expect(stylesAsRecord).toBeDefined();
		expect(singleSelect).toBeDefined();
		expect(multiSelect).toBeDefined();
		expect(dynamicSelect).toBeDefined();
		expect(asyncOnBaseSelect).toBeDefined();
		expect(syncCallbackLoadOptions).toBeDefined();
		expect(optionalCallbackParamSelect).toBeDefined();
		expect(asyncCallbackLoadOptions).toBeDefined();
		expect(conditionalLoadOptions).toBeDefined();
		expect(withoutAnalytics).toBeDefined();
		expect(asyncVariant).toBeDefined();
		expect(creatableVariant).toBeDefined();
		expect(asyncCreatableVariant).toBeDefined();
		expect(invalidLoadOptions).toBeDefined();
		expect(invalidDefaultOptions).toBeDefined();
		expect(assignabilityAssertions).toHaveLength(4);
	});
});
