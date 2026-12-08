/* eslint-disable @atlaskit/design-system/ensure-design-token-usage */
// Keep Media buttons to use static colors from the new color palette to support the hybrid
// theming in media viewer https://product-fabric.atlassian.net/browse/DSP-6067
import React, { type Ref, type RefObject } from 'react';

import type { ButtonProps } from '@atlaskit/button/button';
import type {
	CustomThemeButtonProps,
	ThemeProps,
} from '@atlaskit/button/custom-theme-button-types';
import Button from '@atlaskit/button/custom-theme-button/custom-theme-button';
import type { Appearance } from '@atlaskit/button/old-button/types';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

import { useIsInsetFullscreen } from './customMediaPlayer/insetViewerContext/useIsInsetFullscreen';
import { useIsInsetViewer } from './customMediaPlayer/insetViewerContext/useIsInsetViewer';

type MediaButtonAppearance = Appearance;

type WithMediaButtonAppearance<T> = Omit<T, 'appearance'> & {
	appearance?: MediaButtonAppearance;
};

const buttonTheme = {
	default: {
		background: {
			default: { light: 'transparent' },
			hover: { light: '#a1bdd914' },
			active: { light: '#a6c5e229' },
		},
		boxShadowColor: {
			focus: { light: '#85b8ff' },
		},
		color: {
			default: { light: '#c7d1db' },
			hover: { light: '#c7d1db' },
			active: { light: '#c7d1db' },
			disabled: { light: '#bfdbf847' },
			focus: { light: '#c7d1db' },
		},
	},
	primary: {
		background: {
			default: { light: '#579dff' },
			hover: { light: '#85b8ff' },
			active: { light: '#cce0ff' },
			disabled: { light: '#bcd6f00a' },
		},
		boxShadowColor: {
			focus: { light: '#85b8ff' },
		},
		color: {
			default: { light: '#161a1d' },
		},
	},
	selected: {
		color: {
			default: { light: 'red' },
		},
	},
};

function extract(
	newTheme: any,
	{ appearance, state, mode }: WithMediaButtonAppearance<ThemeProps>,
) {
	// @ts-ignore
	if (!newTheme[appearance]) {
		return;
	}
	// @ts-ignore
	const root = newTheme[appearance];
	return Object.keys(root).reduce((acc: { [index: string]: string }, val) => {
		let node = root;
		[val, state, mode].forEach((item) => {
			if (!node[item]) {
				return;
			}
			if (typeof node[item] !== 'object') {
				acc[val] = node[item];
				return;
			}
			node = node[item];
			return;
		});
		return acc;
	}, {});
}

export interface MediaButtonProps extends ButtonProps {
	buttonRef?: RefObject<HTMLButtonElement>;
}

type Props = WithMediaButtonAppearance<CustomThemeButtonProps> & {
	buttonRef?: Ref<HTMLButtonElement>;
	// Text-only buttons in the inset footer are styled differently from icon buttons.
	isInsetTextButton?: boolean;
};

export default function MediaButton({
	appearance = 'default',
	buttonRef,
	isInsetTextButton = false,
	children,
	...rest
}: Props): React.JSX.Element {
	const isInsetViewer = useIsInsetViewer();
	const isInsetFullscreen = useIsInsetFullscreen();
	// The inset fullscreen footer is always dark, so only the viewer's own footer follows the theme.
	const followsTheme = isInsetViewer && !isInsetFullscreen;
	return (
		<Button
			{...rest}
			ref={buttonRef}
			// Giving button the 'default' appearance so it can calculate the base styles
			appearance={appearance}
			theme={(currentTheme, themeProps) => {
				const { buttonStyles, ...rest } = currentTheme(themeProps);
				return {
					buttonStyles: {
						...buttonStyles,
						// giving our extract function the real appearance value
						...extract(buttonTheme, { ...themeProps, appearance }),
						...(followsTheme ? { color: token('color.text') } : {}),
						...(isInsetTextButton ? { padding: `0 ${token('space.075')}` } : {}),
					},
					...rest,
				};
			}}
		>
			{isInsetTextButton ? <Text color="inherit">{children}</Text> : children}
		</Button>
	);
}
