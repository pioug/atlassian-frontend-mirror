/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import Spinner from '@atlaskit/spinner/spinner';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	root: {
		paddingBlockStart: token('space.100'),
		paddingInlineEnd: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineStart: token('space.100'),
	},
});

const InvertedSpinner = () => <Spinner appearance="invert" label="Loading" />;

function SpinnerButton() {
	const [showSpinner, setSpinner] = useState<boolean>(false);

	return (
		<Button
			appearance="primary"
			iconAfter={showSpinner ? InvertedSpinner : undefined}
			onClick={() => setSpinner((value: boolean) => !value)}
		>
			{showSpinner ? 'hide' : 'show'} spinner
		</Button>
	);
}

export default (): React.JSX.Element => (
	<div css={styles.root}>
		<SpinnerButton />
	</div>
);
