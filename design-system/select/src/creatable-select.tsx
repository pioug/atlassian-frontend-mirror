import type { JSX } from 'react';

import CreatableReactSelect from '@atlaskit/react-select/creatable/default';

import createSelect from './create-select';

const CreatableSelect: <
	Option extends unknown = import('./types').OptionType,
	IsMulti extends boolean = false,
>(
	props: (
		| import('./types').SelectProps<Option, IsMulti>
		| import('./types').AsyncSelectProps<Option, IsMulti>
		| import('./types').CreatableSelectProps<Option, IsMulti>
	) & {
		ref?: import('react').Ref<import('./types').AtlaskitSelectRefType>;
	},
) => JSX.Element = createSelect(CreatableReactSelect);

export default CreatableSelect;
