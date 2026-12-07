/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled, @typescript-eslint/consistent-type-imports
import { css, jsx } from '@emotion/react';

import { token } from '@atlaskit/tokens';

import { TYPE_AHEAD_POPUP_CONTENT_CLASS } from '../../pm-plugins/constants';
import type { PopupContentWrapperProps } from './PopupContentWrapperTypes';

const DEFAULT_TYPEAHEAD_MENU_HEIGHT_NEW = 480;

const typeAheadContent = css({
	background: token('elevation.surface.overlay'),
	borderRadius: token('radius.small', '3px'),
	boxShadow: token('elevation.shadow.overlay'),
	padding: `${token('space.050')} 0`,
	width: '320px',
	maxHeight: '380px' /* ~5.5 visibile items */,
	overflowY: 'auto',
	MsOverflowStyle: '-ms-autohiding-scrollbar',
	position: 'relative',
});

const typeAheadContentOverride = css({
	maxHeight: `${DEFAULT_TYPEAHEAD_MENU_HEIGHT_NEW}px`,
});

const typeAheadWrapperWithViewMoreOverride = css({
	display: 'flex',
	flexDirection: 'column',
});

export const PopupContentWrapperEmotion: ForwardRefExoticComponent<
	PopupContentWrapperProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, PopupContentWrapperProps>(
	({ children, moreElementsInQuickInsertViewEnabled, showMoreOptionsButton }, ref) => (
		<div
			css={[
				typeAheadContent,
				moreElementsInQuickInsertViewEnabled && typeAheadContentOverride,
				showMoreOptionsButton && typeAheadWrapperWithViewMoreOverride,
			]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={TYPE_AHEAD_POPUP_CONTENT_CLASS}
			ref={ref}
		>
			{children}
		</div>
	),
);

PopupContentWrapperEmotion.displayName = 'PopupContentWrapperEmotion';
