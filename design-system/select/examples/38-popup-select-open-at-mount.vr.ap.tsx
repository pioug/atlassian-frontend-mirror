import React, { type JSX } from 'react';

import Button from '@atlaskit/button/default/button';
import { PopupSelect } from '@atlaskit/select/popup-select';
import type { OptionType } from '@atlaskit/select/types';

const options: OptionType[] = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
	{ label: 'Canberra', value: 'canberra' },
];

/**
 * A popup select that is open on its first render (`defaultIsOpen`). The select highlights the
 * selected option if there is one, otherwise the first option. `shouldFocusOptionOnOpen={false}`
 * turns the highlight off.
 */
const OpenAtMount = ({
	defaultValue,
	shouldFocusOptionOnOpen,
}: {
	defaultValue?: OptionType;
	shouldFocusOptionOnOpen?: boolean;
}): JSX.Element => (
	<PopupSelect
		defaultIsOpen
		label="Cities"
		options={options}
		defaultValue={defaultValue}
		shouldFocusOptionOnOpen={shouldFocusOptionOnOpen}
		target={({ isOpen, ...triggerProps }) => (
			<Button isSelected={isOpen} {...triggerProps}>
				Cities
			</Button>
		)}
	/>
);

export const PopupSelectOpenAtMount = (): JSX.Element => <OpenAtMount />;

export const PopupSelectOpenAtMountWithValue = (): JSX.Element => (
	<OpenAtMount defaultValue={options[1]} />
);

export const PopupSelectOpenAtMountWithoutOptionFocus = (): JSX.Element => (
	<OpenAtMount shouldFocusOptionOnOpen={false} />
);

export default PopupSelectOpenAtMount;
