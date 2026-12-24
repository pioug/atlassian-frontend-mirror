/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, cssMap, jsx } from '@compiled/react';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { token } from '@atlaskit/tokens';

import FlexibleErroredView from '../../src/view/BlockCard/views/ErroredView';
import FlexibleUnauthorisedView from '../../src/view/BlockCard/views/UnauthorisedView';
import { getCardState } from '../utils/flexible-ui';
import VRTestWrapper from '../utils/vr-test-wrapper';

const containerStyle = css({
	width: '80%',
});

const styles = cssMap({
	viewPadding: {
		paddingTop: token('space.400'),
		paddingRight: token('space.400'),
		paddingBottom: token('space.400'),
		paddingLeft: token('space.400'),
	},
});

export default (): JSX.Element => {
	return (
		<VRTestWrapper>
			<SmartCardProvider>
				<div css={containerStyle}>
					<div css={styles.viewPadding}>
						<h5>Errored view</h5>
						<FlexibleErroredView
							cardState={getCardState({
								data: { url: 'some-url' },
								status: 'errored',
							})}
							url="some.url"
							onAuthorize={() => {}}
						/>
						<h5> Unauthorised view</h5>
						<FlexibleUnauthorisedView
							cardState={getCardState({
								data: { url: 'some-url' },
								status: 'unauthorized',
							})}
							url="some.url"
							onAuthorize={() => {}}
						/>
					</div>
				</div>
			</SmartCardProvider>
		</VRTestWrapper>
	);
};
