import React, { useState } from 'react';

import { exampleOptions } from '../example-helpers';
import { ExampleWrapper } from '../example-helpers/ExampleWrapper';
import { UserPicker } from '../src/components/UserPicker';
import { type OnChange, type Value } from '../src/types';

type ExampleProps = {};
type ExampleInternalProps = {
	onChange: OnChange;
	value: Value;
};

const ExampleInternal = (props: ExampleInternalProps) => {
	let { onChange, value } = props;

	return (
		<ExampleWrapper>
			{({ options, onInputChange }) => (
				<UserPicker
					fieldId="example"
					options={options}
					onChange={onChange}
					onInputChange={onInputChange}
					isMulti
					value={value}
					/* @ts-expect-error - TS2322 - Type 'OptionData | undefined' is not assignable to type 'OptionData'. */
					defaultValue={[exampleOptions[0], exampleOptions[1]]}
					groupByTypeOrder={['team', 'group']}
				/>
			)}
		</ExampleWrapper>
	);
};

const Example = (props: ExampleProps): React.JSX.Element => {
	const [selectedEntities, setSelectedEntities] = useState<Value>([] as Value);

	const handleSelectEntities = (selectedEntities: Value) => {
		setSelectedEntities(selectedEntities);
	};
	return <ExampleInternal onChange={handleSelectEntities} value={selectedEntities} />;
};
export default Example;
