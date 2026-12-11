/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { Component, Fragment } from 'react';

import Lorem from 'react-lorem-component';

import { cssMap, jsx } from '@atlaskit/css';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import Spotlight from '@atlaskit/onboarding/spotlight';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import SpotlightManager from '@atlaskit/onboarding/spotlight-manager';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import SpotlightTarget from '@atlaskit/onboarding/spotlight-target';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import SpotlightTransition from '@atlaskit/onboarding/spotlight-transition';
import { token } from '@atlaskit/tokens';

import { Highlight, HighlightGroup } from './styled';

const staticStyles = cssMap({
	root: {
		paddingBlockEnd: token('space.500'),
	},
	button: {
		marginBlockEnd: token('space.200'),
	},
});

const styles = cssMap({
	root: {
		marginBlockEnd: token('space.250'),
	},
});

interface State {
	spotlight: 'target-one' | 'target-two' | 'off';
}

const Paragraph = ({ position }: { position: number }) => (
	<Fragment>
		<h3>{position}</h3>
		<div css={styles.root}>
			<Lorem count={1} />
		</div>
	</Fragment>
);

// eslint-disable-next-line @repo/internal/react/no-class-components
export default class SpotlightAutoscrollExample extends Component<{}, State> {
	readonly state: State = {
		spotlight: 'off',
	};

	highlightOne = (): void => this.setState({ spotlight: 'target-one' });

	highlightTwo = (): void => this.setState({ spotlight: 'target-two' });

	close = (): void => this.setState({ spotlight: 'off' });

	render(): React.JSX.Element {
		const { spotlight } = this.state;
		return (
			<div css={staticStyles.root}>
				<SpotlightManager>
					<p>
						To save some time for consumers and provide a delightfull experience to users we check
						whether the target element is within the viewport before rendering each spotlight
						dialog.
					</p>
					<p>Scroll down to see the target element.</p>
					<p css={staticStyles.button}>
						<button type="button" onClick={this.highlightOne}>
							Show
						</button>
					</p>

					{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
						<Paragraph key={i} position={i} />
					))}

					<HighlightGroup>
						<SpotlightTarget name="target-one">
							<Highlight color="red">
								I&apos;m out of view{' '}
								<span role="img" aria-label="sad face">
									😞
								</span>
							</Highlight>
						</SpotlightTarget>
					</HighlightGroup>

					{[11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((i) => (
						<Paragraph key={i} position={i} />
					))}

					<HighlightGroup>
						<SpotlightTarget name="target-two">
							<Highlight color="red">
								I&apos;m also out of view{' '}
								<span role="img" aria-label="sad face">
									😞
								</span>
							</Highlight>
						</SpotlightTarget>
					</HighlightGroup>

					<p css={staticStyles.button}>
						<button type="button" onClick={this.highlightTwo}>
							Show
						</button>
					</p>

					<SpotlightTransition>
						{spotlight !== 'off' && (
							<Spotlight
								actions={
									spotlight === 'target-one'
										? [
												{
													onClick: this.highlightTwo,
													text: 'Next',
												},
												{
													onClick: this.close,
													appearance: 'subtle',
													text: 'Dismiss',
												},
											]
										: [
												{
													onClick: this.close,
													text: 'Got it',
												},
												{
													onClick: this.highlightOne,
													appearance: 'subtle',
													text: 'Go back',
												},
											]
								}
								dialogPlacement="bottom left"
								heading="Aww, yiss!"
								key={spotlight}
								target={spotlight}
							>
								<Lorem count={1} />
							</Spotlight>
						)}
					</SpotlightTransition>
				</SpotlightManager>
			</div>
		);
	}
}
