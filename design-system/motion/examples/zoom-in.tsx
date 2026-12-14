/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import { jsx } from '@compiled/react';

import Button from '@atlaskit/button/default/button';
import { cssMap } from '@atlaskit/css';
import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import StaggeredEntrance from '@atlaskit/motion/staggered-entrance';
import ZoomIn from '@atlaskit/motion/zoom-in';

import { Block } from './utils/blocks';
import { Centered, RetryContainer } from './utils/containers';

const centeredStyles = cssMap({
	centered: {
		height: '82px',
	},
	buttonCenter: {
		textAlign: 'center',
	},
});

export default (): JSX.Element => {
	const [isIn, setIsIn] = useState(true);

	return (
		<RetryContainer>
			<div css={centeredStyles.buttonCenter}>
				<Button onClick={() => setIsIn((prev) => !prev)}>{isIn ? 'Exit' : 'Enter'}</Button>
			</div>

			<Centered css={centeredStyles.centered}>
				<StaggeredEntrance>
					<ExitingPersistence appear>
						{isIn && (
							<React.Fragment>
								<ZoomIn>{(props) => <Block {...props} appearance="small" />}</ZoomIn>
								<ZoomIn>{(props) => <Block {...props} appearance="small" />}</ZoomIn>
								<ZoomIn>{(props) => <Block {...props} appearance="small" />}</ZoomIn>
							</React.Fragment>
						)}
					</ExitingPersistence>
				</StaggeredEntrance>
			</Centered>
		</RetryContainer>
	);
};
