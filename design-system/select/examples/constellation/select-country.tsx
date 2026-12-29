import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import { CountrySelect } from '@atlaskit/select/country-select';

const CountrySelectExample = (): React.JSX.Element => {
	const inputId = useId();

	return (
		<>
			<Label htmlFor={inputId}>What country do you live in?</Label>
			<CountrySelect inputId={inputId} />
		</>
	);
};

export default CountrySelectExample;
