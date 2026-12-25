/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { IntlProvider } from 'react-intl';
import { DiProvider, injectable } from 'react-magnetic-di';

import { css, jsx } from '@atlaskit/css';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { simplePalette } from '../mock-data';
import ColorPicker from '../src';

const colorPickerExampleStyles = css({
	paddingTop: token('space.250'),
	paddingRight: token('space.250'),
	paddingBottom: token('space.250'),
	paddingLeft: token('space.250'),
});

const platformFgInjectable = injectable(fg, () => true);

class ColorPickerExample extends React.Component<{}, { color: string }> {
	state = {
		color: token('color.background.accent.purple.subtle'),
	};

	render() {
		return (
			<div css={colorPickerExampleStyles}>
				<IntlProvider locale="en">
					<ColorPicker
						label="Change color"
						palette={simplePalette}
						selectedColor={this.state.color}
						popperProps={{
							strategy: 'fixed',
							modifiers: [
								{
									name: 'offset',
									options: {
										offset: [-10, 5],
									},
								},
							],
						}}
						cols={3}
						onChange={(newColor: string) => this.setState({ color: newColor })}
					/>
				</IntlProvider>
			</div>
		);
	}
}

const Story = (): React.JSX.Element => (
	<DiProvider use={[platformFgInjectable]}>
		<ColorPickerExample />
	</DiProvider>
);

export default Story;
