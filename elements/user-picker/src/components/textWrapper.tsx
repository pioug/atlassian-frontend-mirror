/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { css, type SerializedStyles } from '@emotion/react'; // eslint-disable-line @atlaskit/ui-styling-standard/use-compiled

import { fg } from '@atlaskit/platform-feature-flags/fg';

export const textWrapper = (color?: string): SerializedStyles => {
	if (fg('platform-user-picker-confdcdev-9336-firefox-tab')) {
		return css({
			display: 'inline-block',
			verticalAlign: 'bottom',
			maxWidth: '100%',
			overflow: 'hidden',
			textOverflow: 'ellipsis',
			whiteSpace: 'nowrap',
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values -- Ignored via go/DSP-18766
			color,
		});
	}

	return css({
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		display: 'inline',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values -- Ignored via go/DSP-18766
		color,
	});
};
