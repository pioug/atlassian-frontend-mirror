/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import Status from '@atlaskit/avatar/status';
import { cssMap, jsx } from '@atlaskit/css';

const styles = cssMap({
	root: {
		width: '24px',
	},
});

const AvatarStatusBorderColorExample = (): React.JSX.Element => {
	return (
		<div css={styles.root}>
			<Status status="approved" borderColor="red" />
		</div>
	);
};

export default AvatarStatusBorderColorExample;
