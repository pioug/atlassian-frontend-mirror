/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';

import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';

import { TYPE_AHEAD_POPUP_CONTENT_CLASS } from '../../pm-plugins/constants';
import type { PopupContentWrapperProps } from './PopupContentWrapperTypes';

const DEFAULT_TYPEAHEAD_MENU_HEIGHT_NEW = 480;

const typeAheadContent = css({
	backgroundColor: token('elevation.surface.overlay'),
	borderRadius: token('radius.small', '3px'),
	boxShadow: token('elevation.shadow.overlay'),
	paddingTop: token('space.050'),
	paddingRight: 0,
	paddingBottom: token('space.050'),
	paddingLeft: 0,
	width: '320px',
	maxHeight: '380px' /* ~5.5 visibile items */,
	overflowY: 'auto',
	position: 'relative',
});

const typeAheadContentOverride = css({
	maxHeight: `${DEFAULT_TYPEAHEAD_MENU_HEIGHT_NEW}px`,
});

const typeAheadWrapperWithViewMoreOverride = css({
	display: 'flex',
	flexDirection: 'column',
});

export const PopupContentWrapperCompiled: ForwardRefExoticComponent<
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

PopupContentWrapperCompiled.displayName = 'PopupContentWrapperCompiled';
