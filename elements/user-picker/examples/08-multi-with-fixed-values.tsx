import React from 'react';

import { exampleOptions } from '../example-helpers';
import { ExampleWrapper } from '../example-helpers/ExampleWrapper';
import { UserPicker } from '../src/components/UserPicker';

const Example = (): React.JSX.Element => {
	return (
		<ExampleWrapper>
			{({ options, onInputChange }) => (
				<UserPicker
					fieldId="example"
					options={options}
					onChange={console.log}
					onInputChange={onInputChange}
					isMulti
					defaultValue={[
						/* @ts-expect-error - TS2322 - Type '{ appType?: string | null; avatarUrl?: any; data?: any; icon?: React.ReactNode; iconColor?: string; id?: string | undefined; includeTeamsUpdates?: boolean; isDisabled?: boolean; lozenge?: string | LozengeProps | React.ReactNode; ... 5 more ...; fixed: true; }' is not assignable to type 'OptionData'. */
						{ ...exampleOptions[0], fixed: true },
						/* @ts-expect-error - TS2322 - Type '{ appType?: string | null; avatarUrl?: any; data?: any; icon?: React.ReactNode; iconColor?: string; id?: string | undefined; includeTeamsUpdates?: boolean; isDisabled?: boolean; lozenge?: string | LozengeProps | React.ReactNode; ... 5 more ...; fixed: true; }' is not assignable to type 'OptionData'. */
						{ ...exampleOptions[1], fixed: true },
					]}
				/>
			)}
		</ExampleWrapper>
	);
};
export default Example;
