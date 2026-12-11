/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import Presence from '@atlaskit/avatar/presence';
import { cssMap, jsx } from '@atlaskit/css';

const styles = cssMap({
	root: {
		width: '24px',
	},
});

const AvatarPresenceBorderColor = (): React.JSX.Element => (
	<div css={styles.root}>
		<Presence presence="online" borderColor="red" />
	</div>
);

export default AvatarPresenceBorderColor;
