import React, { Component } from 'react';

import Lorem from 'react-lorem-component';

// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import Spotlight from '@atlaskit/onboarding/spotlight';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import SpotlightManager from '@atlaskit/onboarding/spotlight-manager';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import SpotlightTarget from '@atlaskit/onboarding/spotlight-target';

import { Highlight, HighlightGroup } from './styled';

interface State {
	active: number | null;
}

// eslint-disable-next-line @repo/internal/react/no-class-components
export default class SpotlightBlanketTintExample extends Component<object, State> {
	state: State = { active: null };

	start = (): void => this.setState({ active: 0 });

	next = (): void => this.setState((state) => ({ active: (state.active || 0) + 1 }));

	prev = (): void => this.setState((state) => ({ active: (state.active || 0) - 1 }));

	finish = (): void => this.setState({ active: null });

	renderActiveSpotlight = (): React.JSX.Element | null => {
		const variants = [
			<Spotlight
				actions={[
					{
						onClick: this.next,
						text: 'Tell me more',
					},
				]}
				dialogPlacement="bottom left"
				heading="Green"
				key="green"
				target="green"
			>
				<Lorem count={1} />
			</Spotlight>,
			<Spotlight
				actions={[
					{ onClick: this.next, text: 'Next' },
					{ onClick: this.prev, text: 'Prev', appearance: 'subtle' },
				]}
				dialogPlacement="bottom center"
				heading="Yellow"
				key="yellow"
				target="yellow"
			>
				<Lorem count={1} />
			</Spotlight>,
			<Spotlight
				actions={[{ onClick: this.finish, text: 'Got it' }]}
				dialogPlacement="bottom right"
				heading="Red"
				key="red"
				target="red"
			>
				<Lorem count={1} />
			</Spotlight>,
		];

		if (this.state.active == null) {
			return null;
		}

		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		return variants[this.state.active];
	};

	render(): React.JSX.Element {
		return (
			<SpotlightManager blanketIsTinted={false}>
				<HighlightGroup>
					<SpotlightTarget name="green">
						<Highlight color="green">First Element</Highlight>
					</SpotlightTarget>
					<SpotlightTarget name="yellow">
						<Highlight color="yellow">Second Element</Highlight>
					</SpotlightTarget>
					<SpotlightTarget name="red">
						<Highlight color="red">Third Element</Highlight>
					</SpotlightTarget>
				</HighlightGroup>

				{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
				<p style={{ marginBottom: '1em' }}>
					Use spotlight to highlight elements in your app to users.
				</p>

				<button type="button" onClick={this.start}>
					Start
				</button>

				{this.renderActiveSpotlight()}
			</SpotlightManager>
		);
	}
}
