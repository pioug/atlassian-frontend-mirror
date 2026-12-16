/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { Component } from 'react';

import { css, jsx } from '@compiled/react';
import Lorem from 'react-lorem-component';

import Code from '@atlaskit/code/code';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import Spotlight from '@atlaskit/onboarding/spotlight';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import SpotlightManager from '@atlaskit/onboarding/spotlight-manager';
// eslint-disable-next-line @atlaskit/design-system/use-spotlight-package
import SpotlightTarget from '@atlaskit/onboarding/spotlight-target';
import { token } from '@atlaskit/tokens';

import { Highlight, HighlightGroup } from './styled';

const wrapperStyles = css({
	backgroundColor: token('elevation.surface.raised'),
	borderRadius: token('radius.small'),
	paddingBlockEnd: token('space.500'),
	paddingBlockStart: token('space.500'),
	paddingInlineEnd: token('space.500'),
	paddingInlineStart: token('space.500'),
});

interface State {
	active: number | null;
}

// eslint-disable-next-line @repo/internal/react/no-class-components
export default class SpotlightTargetBackgroundExample extends Component<object, State> {
	state: State = { active: null };

	start = (): void => this.setState({ active: 0 });

	next = (): void =>
		this.setState((state) => ({
			active: state.active != null ? state.active + 1 : null,
		}));

	prev = (): void =>
		this.setState((state) => ({
			active: state.active != null ? state.active - 1 : null,
		}));

	finish = (): void => this.setState({ active: null });

	renderActiveSpotlight(): JSX.Element | null {
		const variants = [
			<Spotlight
				actions={[
					{
						onClick: this.next,
						text: 'Moving along',
					},
				]}
				dialogPlacement="bottom left"
				heading="Eew, gross!"
				key="without"
				target="without"
			>
				<Lorem count={1} />
			</Spotlight>,
			<Spotlight
				actions={[
					{ onClick: this.finish, text: 'Got it' },
					{ onClick: this.prev, text: 'Back', appearance: 'subtle' },
				]}
				dialogPlacement="bottom right"
				heading="Aah, that's better!"
				key="with"
				target="with"
				targetBgColor="white"
			>
				<Lorem count={1} />
			</Spotlight>,
		];

		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		return this.state.active == null ? null : variants[this.state.active];
	}

	render(): JSX.Element {
		return (
			<div css={wrapperStyles}>
				<SpotlightManager>
					<HighlightGroup>
						<SpotlightTarget name="without">
							<Highlight bg="transparent" color="red">
								No Target BG
							</Highlight>
						</SpotlightTarget>
						<SpotlightTarget name="with">
							<Highlight bg="transparent" color="green">
								White Target BG
							</Highlight>
						</SpotlightTarget>
					</HighlightGroup>

					{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
					<p style={{ marginBottom: '1em' }}>
						Sometimes your target relies on an ancestor&apos;s background color, which is lost when
						the blanket is applied. Pass any color value to <Code>targetBgColor</Code> to fix this.
					</p>
					<button type="button" onClick={this.start}>
						Start
					</button>

					{this.renderActiveSpotlight()}
				</SpotlightManager>
			</div>
		);
	}
}
