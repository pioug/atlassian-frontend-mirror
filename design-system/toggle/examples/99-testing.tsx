/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import Toggle from '@atlaskit/toggle/toggle';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	root: {
		marginBottom: token('space.100'),
	},
});

const StatelessExample = (): React.JSX.Element => {
	const [isChecked, toggle] = useState(false);

	return (
		<div>
			<Stack>
				<p id="toggle-description">Interacting will not do anything by default</p>

				<Label htmlFor="toggle">Toggle</Label>
				<Toggle
					id="toggle"
					isChecked={isChecked}
					testId="my-toggle-stateless"
					descriptionId="toggle-description"
				/>
			</Stack>
			<p id="button-description" css={styles.root}>
				Can use this button to trigger a toggle
			</p>
			<Button
				appearance="primary"
				onClick={() => toggle(!isChecked)}
				aria-describedby="button-description"
				testId="my-toggle-button"
			>
				Trigger
			</Button>
			<Stack>
				<Label htmlFor="regular">Regular</Label>
				<Toggle id="regular" testId="my-regular-stateful-toggle" />
				<Label htmlFor="large-checked">Large (checked by default)</Label>
				<Toggle id="large-checked" size="large" defaultChecked testId="my-large-stateful-toggle" />
			</Stack>
		</div>
	);
};

export default StatelessExample;
