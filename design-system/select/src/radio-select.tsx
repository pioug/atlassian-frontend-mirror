import React, { useMemo } from 'react';

import { RadioOption } from './components/radio-option';
import Select from './select';
import type { OptionType, SelectProps } from './types';

export const RadioSelect: React.MemoExoticComponent<
	({ components, ...props }: SelectProps<OptionType>) => React.JSX.Element
> = React.memo(({ components, ...props }: SelectProps<OptionType>): React.JSX.Element => {
	const mergedComponents = useMemo(
		() => ({
			...components,
			Option: RadioOption,
		}),
		[components],
	);

	return <Select {...props} isMulti={false} components={mergedComponents} />;
});

// eslint-disable-next-line @repo/internal/react/require-jsdoc
