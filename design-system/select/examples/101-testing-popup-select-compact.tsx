import React from 'react';

import Button from '@atlaskit/button/default/button';
import { Box } from '@atlaskit/primitives/compiled/box';
import { PopupSelect } from '@atlaskit/select/popup-select';

const options = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
	{ label: 'Canberra', value: 'canberra' },
	{ label: 'Darwin', value: 'darwin' },
	{ label: 'Hobart', value: 'hobart' },
	{ label: 'Melbourne', value: 'melbourne' },
];

/**
 * Test fixture: two `PopupSelect`s with a search control, one with `spacing="compact"`.
 */
export default function TestingPopupSelectCompact(): React.JSX.Element {
	return (
		<Box padding="space.500">
			{(['default', 'compact'] as const).map((spacing) => (
				<PopupSelect
					key={spacing}
					options={options}
					label={`Cities (${spacing})`}
					spacing={spacing}
					testId={`popup-select-${spacing}`}
					target={({ isOpen: _isOpen, ...triggerProps }) => (
						<Button {...triggerProps} testId={`trigger-${spacing}`}>
							Choose a city ({spacing})
						</Button>
					)}
				/>
			))}
		</Box>
	);
}
