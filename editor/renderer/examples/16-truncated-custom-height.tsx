/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { Component } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import Range from '@atlaskit/range/range';
import { token } from '@atlaskit/tokens';

import RendererDemo from './helper/RendererDemo';

const styles = cssMap({
	heightControls: {
		paddingTop: token('space.250'),
		paddingRight: token('space.250'),
		paddingBottom: 0,
		paddingLeft: token('space.250'),
	},
});

interface State {
	fadeHeight: number;
	maxHeight: number;
}

// Ignored via go/ees005
// eslint-disable-next-line @repo/internal/react/no-class-components
export default class Example extends Component<{}, State> {
	constructor(props: object) {
		super(props);
		this.state = {
			fadeHeight: 24,
			maxHeight: 200,
		};
	}

	private onMaxHeightChange = (value: number) => {
		this.setState({
			maxHeight: value,
		});
	};

	private onFadeChange = (value: number) => {
		this.setState({
			fadeHeight: value,
		});
	};

	render(): React.JSX.Element {
		return (
			<div>
				<div css={styles.heightControls}>
					<p>Max Height</p>
					<Range value={this.state.maxHeight} min={0} max={300} onChange={this.onMaxHeightChange} />
					<p>FadeOut Height</p>
					<Range value={this.state.fadeHeight} min={0} max={300} onChange={this.onFadeChange} />
				</div>
				<RendererDemo
					truncationEnabled={true}
					maxHeight={this.state.maxHeight}
					fadeOutHeight={this.state.fadeHeight}
					serializer="react"
				/>
			</div>
		);
	}
}
