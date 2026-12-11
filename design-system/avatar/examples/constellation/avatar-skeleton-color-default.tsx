/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import Skeleton from '@atlaskit/avatar/skeleton';
import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	root: {
		color: token('color.text.accent.purple'),
	},
});

const AvatarSkeletonColorDefaultExample = (): React.JSX.Element => {
	return (
		<div css={styles.root}>
			<Skeleton />
		</div>
	);
};

export default AvatarSkeletonColorDefaultExample;
