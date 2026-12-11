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
				<Toggle id="toggle" isChecked={isChecked} descriptionId="toggle-description" />
			</Stack>
			<p id="button-description" css={styles.root}>
				Can use this button to trigger a toggle
			</p>
			<Button
				appearance="primary"
				onClick={() => toggle(!isChecked)}
				aria-describedby="button-description"
			>
				Trigger
			</Button>
		</div>
	);
};
export default StatelessExample;
