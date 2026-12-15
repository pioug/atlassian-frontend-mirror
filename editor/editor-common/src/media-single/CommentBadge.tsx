/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, useEffect, useMemo, useState } from 'react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
import debounce from 'lodash/debounce';
import type { IntlShape } from 'react-intl';

import CustomThemeButton from '@atlaskit/button/custom-theme-button/custom-theme-button';
import { akEditorUnitZIndex } from '@atlaskit/editor-shared-styles/constants';
import CommentIcon from '@atlaskit/icon/core/comment';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

import { commentMessages as messages } from '../media';
import { getBadgeSize } from './getBadgeSize';
const commentBadgeWrapper = css({
	position: 'absolute',
	// closest parent element with position relative is .resizer-hover-zone, which includes 10px padding
	right: '2px',
	top: '2px',
	// eslint-disable-next-line @atlaskit/design-system/no-unsafe-design-token-usage
	borderRadius: token('radius.small', '3px'),
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/ui-styling-standard/no-unsafe-values -- Ignored via go/DSP-18766
	zIndex: akEditorUnitZIndex * 10,
});

const commentBadgeEditorOverrides = (badgeOffsetRight?: string) =>
	css({
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values -- Ignored via go/DSP-18766
		right: badgeOffsetRight,
		zIndex: 100,
	});

export type CommentBadgeProps = {
	badgeOffsetRight?: string;
	height?: number;
	intl: IntlShape;
	isDrafting?: boolean;
	isEditor?: boolean;
	mediaSingleElement?: HTMLElement | null;
	onClick: (e: React.MouseEvent) => void;
	onMouseEnter?: (e: React.MouseEvent) => void;
	onMouseLeave?: (e: React.MouseEvent) => void;
	status?: 'default' | 'entered' | 'active';
	width?: number;
};

export const CommentBadge: ForwardRefExoticComponent<
	CommentBadgeProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, CommentBadgeProps>(
	(
		{
			intl,
			width,
			height,
			status = 'default',
			mediaSingleElement,
			onClick,
			onMouseEnter,
			onMouseLeave,
			badgeOffsetRight,
		},
		ref,
	) => {
		const [badgeSize, setBadgeSize] = useState<'medium' | 'small'>(getBadgeSize(width, height));
		const title = intl.formatMessage(messages.viewCommentsOnMedia);

		useEffect(() => {
			const observer = new ResizeObserver(
				debounce((entries) => {
					const [entry] = entries;
					const { width, height } = entry.contentRect;
					setBadgeSize(getBadgeSize(width, height));
				}),
			);

			if (mediaSingleElement instanceof HTMLElement) {
				observer.observe(mediaSingleElement);
			}
			return () => {
				observer.disconnect();
			};
		}, [mediaSingleElement]);

		const badgeDimensions = badgeSize === 'medium' ? '24px' : '16px';
		const colourToken = useMemo(() => {
			switch (status) {
				case 'active':
					return token('color.background.accent.yellow.subtlest.pressed');
				case 'entered':
					return token('color.background.accent.yellow.subtlest.hovered');
				default:
					return token('color.background.accent.yellow.subtlest');
			}
		}, [status]);

		return (
			<div
				ref={ref}
				css={
					badgeOffsetRight
						? [
								commentBadgeWrapper,
								// eslint-disable-next-line @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
								commentBadgeEditorOverrides(badgeOffsetRight),
							]
						: commentBadgeWrapper
				}
				// This is needed so that mediaWrapperStyle in editor/editor-common/src/ui/MediaSingle/styled.tsx
				// can target the correct div
				data-comment-badge="true"
			>
				<Tooltip position="top" content={title}>
					{/* TODO: (from codemod) CustomThemeButton will be deprecated. Please consider migrating to Pressable or Anchor Primitives with custom styles. */}
					<CustomThemeButton
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017
						style={{
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							height: badgeDimensions,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							width: badgeDimensions,
							background: colourToken,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							display: 'flex',
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							justifyContent: 'center',
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							alignItems: 'center',
						}}
						onClick={onClick}
						onMouseEnter={onMouseEnter}
						onMouseLeave={onMouseLeave}
						iconAfter={
							<CommentIcon
								label={title}
								spacing="spacious"
								color={
									isExperimentEnabled('cc_comments_media_viewer_sidebar')
										? token('color.icon.accent.yellow')
										: 'currentColor'
								}
							/>
						}
					/>
				</Tooltip>
			</div>
		);
	},
);
// eslint-disable-next-line @atlaskit/editor/no-re-export
export { getBadgeSize } from './getBadgeSize';
