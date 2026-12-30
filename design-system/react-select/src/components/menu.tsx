/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type CSSProperties, type JSX, type ReactNode, type Ref, useContext, useMemo } from 'react';

import { cssMap, cx, jsx } from '@compiled/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { getStyleProps } from '../get-style-props';
import { isContentSizedWidth } from '../internal/is-content-sized-width';
import { MenuInTopLayerPortalContext } from '../internal/menu-in-top-layer-portal-context';
import type { CoercedMenuPlacement, CommonPropsAndClassName, GroupBase } from '../types';
import type { MenuPlacementProps } from './menu-placer';

export interface MenuProps<
	Option = unknown,
	IsMulti extends boolean = boolean,
	Group extends GroupBase<Option> = GroupBase<Option>,
>
	extends CommonPropsAndClassName<Option, IsMulti, Group>, MenuPlacementProps {
	/**
	 * Reference to the internal element, consumed by the MenuPlacer component
	 */
	innerRef: Ref<HTMLDivElement>;
	innerProps: JSX.IntrinsicElements['div'];
	isLoading: boolean;
	placement: CoercedMenuPlacement;
	/**
	 * The children to be rendered.
	 */
	children: ReactNode;
}

const menuStyles = cssMap({
	root: {
		position: 'absolute',
		width: '100%',
		zIndex: 1,
		borderRadius: token('radius.large'),
		marginBlockEnd: token('space.100'),
		marginBlockStart: token('space.100'),
		backgroundColor: token('elevation.surface.overlay'),
		boxShadow: token('elevation.shadow.overlay'),
	},
	bottom: {
		insetBlockStart: '100%',
	},
	top: {
		insetBlockEnd: '100%',
	},
	topLayer: {
		// Keep the menu in flow so the anchored host measures its height when deciding whether to flip.
		position: 'relative',
		// Let the list shrink vertically to the height available in the popover.
		display: 'flex',
		flexDirection: 'column',
		// Allow the menu to shrink to the popover's available-height limit instead of overflowing the viewport.
		minBlockSize: 0,
		// Spacing comes from the anchored host's gap, not extra margins inside it.
		marginBlockEnd: 0,
		marginBlockStart: 0,
	},
	inTopLayerPortal: {
		// The popover is at least the control's width. Containment keeps the menu's own content from
		// widening it, so a consumer `width`, `minWidth` or `maxWidth` (a percentage too) resolves
		// against the control's width, as with the legacy menu.
		contain: 'inline-size',
	},
});

const semanticMenuStyles = cssMap({
	root: {
		marginBlockEnd: token('space.gap.medium'),
		marginBlockStart: token('space.gap.medium'),
	},
	topLayer: {
		marginBlockEnd: 0,
		marginBlockStart: 0,
	},
});

const Menu: <Option, IsMulti extends boolean, Group extends GroupBase<Option>>(
	props: MenuProps<Option, IsMulti, Group>,
) => JSX.Element = <Option, IsMulti extends boolean, Group extends GroupBase<Option>>(
	props: MenuProps<Option, IsMulti, Group>,
) => {
	const { children, innerRef, innerProps, placement = 'bottom', xcss } = props;
	const { css, className } = getStyleProps(props, 'menu', { menu: true });
	const isInTopLayerPortal = useContext(MenuInTopLayerPortalContext);
	// A consumer intrinsic size (such as `width: 'max-content'`) sizes the menu, and the popover, to content.
	const isSizedToControl = useMemo(
		() =>
			isInTopLayerPortal &&
			![
				css?.width,
				css?.inlineSize,
				css?.minWidth,
				css?.minInlineSize,
				css?.maxWidth,
				css?.maxInlineSize,
			].some(isContentSizedWidth),
		[
			isInTopLayerPortal,
			css?.width,
			css?.inlineSize,
			css?.minWidth,
			css?.minInlineSize,
			css?.maxWidth,
			css?.maxInlineSize,
		],
	);

	return (
		<div
			css={[
				menuStyles.root,
				// Only the legacy path needs placement insets; the top-layer host is already anchored.
				fg('platform-dst-top-layer') ? menuStyles.topLayer : menuStyles[placement],
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				fg('platform-dst-top-layer') && isSizedToControl && menuStyles.inTopLayerPortal,
				fg('platform-semantic-spacing') && semanticMenuStyles.root,
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				fg('platform-semantic-spacing') &&
					fg('platform-dst-top-layer') &&
					semanticMenuStyles.topLayer,
			]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop, @atlaskit/ui-styling-standard/local-cx-xcss, @compiled/local-cx-xcss
			className={cx(xcss, className as any, '-menu')}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
			style={css as CSSProperties}
			ref={innerRef}
			{...innerProps}
		>
			{children}
		</div>
	);
};

export default Menu;
