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
					/* @ts-expect-error - TS2322 - Type 'OptionData | undefined' is not assignable to type 'OptionData'. */
					defaultValue={[exampleOptions[0], exampleOptions[1]]}
				/>
			)}
		</ExampleWrapper>
	);
};
export default Example;
