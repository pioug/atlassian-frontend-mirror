import React from 'react';

import { IntlProvider } from 'react-intl';

import { exampleOptions } from '../example-helpers';
import { UserPicker } from '../src/components/UserPicker';

const Example = (): React.JSX.Element => {
	return (
		<IntlProvider locale="en">
			<UserPicker
				fieldId="example"
				options={exampleOptions}
				isMulti
				isDisabled={true}
				/* @ts-expect-error - TS2322 - Type 'OptionData | undefined' is not assignable to type 'OptionData'. */
				defaultValue={[exampleOptions[27], exampleOptions[37]]}
			/>
		</IntlProvider>
	);
};
export default Example;
