import React, { useId } from 'react';

import { Label } from '@atlaskit/form/label/default';
import AsyncSelect from '@atlaskit/select/async-select';
import type { OptionsType } from '@atlaskit/select/types';

import { cities } from '../common/data';

const filterCities = (inputValue: string) =>
	cities.filter((i) => i.label.toLowerCase().includes(inputValue.toLowerCase()));

const promiseOptions = (inputValue: string) =>
	new Promise<OptionsType>((resolve) => {
		setTimeout(() => {
			resolve(filterCities(inputValue));
		}, 1000);
	});

const WithPromises = () => {
	const inputId = useId();
	return (
		<>
			<Label htmlFor={inputId}>What city do you live in?</Label>
			<AsyncSelect inputId={inputId} cacheOptions defaultOptions loadOptions={promiseOptions} />
		</>
	);
};

export default (): React.JSX.Element => <WithPromises />;
