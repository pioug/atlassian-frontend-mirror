import React from 'react';

import { Label } from '@atlaskit/form/label/default';
import Select from '@atlaskit/react-select/state-manager';

// Toggle itsm_fy26_non_text_content_a11y_issues_fix to inspect the decorative dropdown chevron.
const SingleExample = (): React.JSX.Element => (
	<>
		<Label htmlFor="single-select-example">What city do you live in?</Label>
		<Select
			inputId="single-select-example"
			testId="react-select"
			options={[
				{ label: 'Adelaide', value: 'adelaide' },
				{ label: 'Brisbane', value: 'brisbane' },
				{ label: 'Canberra', value: 'canberra' },
				{ label: 'Darwin', value: 'darwin' },
				{ label: 'Hobart', value: 'hobart' },
				{ label: 'Melbourne', value: 'melbourne' },
				{ label: 'Perth', value: 'perth' },
				{ label: 'Sydney', value: 'sydney' },
			]}
			placeholder="Choose a City"
		/>
	</>
);

export default SingleExample;
