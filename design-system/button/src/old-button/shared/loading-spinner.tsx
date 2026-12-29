import React from 'react';

import { fg } from '@atlaskit/platform-feature-flags/fg';
import Spinner from '@atlaskit/spinner/spinner';
import type { Appearance, Size } from '@atlaskit/spinner/types';

import type { BaseProps } from '../types';

type LoadingSpinnerProps = Pick<
	BaseProps,
	'appearance' | 'isDisabled' | 'isSelected' | 'spacing' | 'interactionName'
>;

function getSpinnerAppearance({
	appearance,
	isDisabled,
	isSelected,
}: LoadingSpinnerProps): Appearance {
	if (isDisabled) {
		return 'inherit';
	}
	if (isSelected) {
		return 'invert';
	}
	if (appearance === 'primary' || appearance === 'danger') {
		return 'invert';
	}
	return 'inherit';
}

export default function LoadingSpinner({
	appearance,
	isDisabled,
	isSelected,
	spacing = 'default',
	interactionName,
}: LoadingSpinnerProps): React.JSX.Element {
	const size: Size = spacing === 'default' ? 'medium' : 'small';

	return (
		<Spinner
			size={size}
			label=", Loading"
			appearance={getSpinnerAppearance({ appearance, isDisabled, isSelected })}
			interactionName={
				interactionName && fg('platform_ufo_name_spinner_holds')
					? `${interactionName}_spinner`
					: undefined
			}
		/>
	);
}
