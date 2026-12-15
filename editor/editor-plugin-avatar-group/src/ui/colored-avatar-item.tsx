/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, jsx } from '@compiled/react';

import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { akEditorSmallZIndex } from '@atlaskit/editor-shared-styles/constants';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { token } from '@atlaskit/tokens';

import type { AvatarGroupPlugin } from '../avatarGroupPluginType';

// The participant colours are only known at runtime, so they are passed through the style prop.
// The z-index is the shared editor constant, which Compiled cannot read statically, so it goes there too.
const badgeStyles = css({
	display: 'block',
	position: 'absolute',
	right: token('space.025'),
	bottom: token('space.025'),
	width: token('space.150'),
	height: token('space.150'),
	// eslint-disable-next-line @atlaskit/design-system/no-unsafe-design-token-usage
	borderRadius: token('radius.small', '3px'),
	// relativeFontSizeToBase16(9) from @atlaskit/editor-shared-styles; Compiled needs a static value
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography -- unchanged 9px badge text, previously imported
	fontSize: '0.5625rem',
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
	lineHeight: 0,
	paddingTop: token('space.075'),
	textAlign: 'center',
	boxShadow: `0 0 1px ${token('color.border.inverse')}`,
	boxSizing: 'border-box',
});

interface ColoredAvatarItemProps {
	api: ExtractInjectionAPI<AvatarGroupPlugin> | undefined;
	name: string;
	presenceId?: string;
	sessionId: string;
}

export const ColoredAvatarItem = (props: ColoredAvatarItemProps): JSX.Element => {
	// The fallback mirrors a participant palette slot; red is reserved for deleted content.
	const fallbackColor = isExperimentEnabled('platform_editor_attributed_version_history')
		? token('color.background.accent.orange.subtle')
		: token('color.background.accent.red.subtle');

	const participantColor = props.api?.collabEdit?.actions?.getAvatarColor(
		props.presenceId ?? props.sessionId,
	) ?? {
		backgroundColor: fallbackColor,
		textColor: token('color.text.accent.gray.bolder'),
	};

	const avatar = props.name.substr(0, 1).toUpperCase();

	return (
		<div
			css={badgeStyles}
			style={{
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop, @atlaskit/ui-styling-standard/no-imported-style-values -- shared editor z-index constant, unchanged from the Emotion version
				zIndex: akEditorSmallZIndex,
				background: participantColor?.backgroundColor,
				color: participantColor?.textColor,
			}}
			data-testid="editor-collab-badge"
		>
			{avatar}
		</div>
	);
};
