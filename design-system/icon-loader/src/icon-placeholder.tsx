/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { cssMap, jsx } from '@atlaskit/css';

import type { IconSize } from './types';

// Matches the canvas of `@atlaskit/icon` core icons: `space.200` and `space.150`.
const iconSizeStyles = cssMap({
	medium: { display: 'inline-block', flexShrink: 0, height: '16px', width: '16px' },
	small: { display: 'inline-block', flexShrink: 0, height: '12px', width: '12px' },
});

type IconPlaceholderProps = {
	/**
	 * The requested icon's label. When it isn't empty, the placeholder is announced with it, so
	 * assistive technology still gets the label while the icon loads or after it fails to load.
	 */
	label?: string;
	size?: IconSize;
	testId?: string;
};

/**
 * Reserves the same space as the requested icon. It is decorative unless the icon has a label.
 */
export function IconPlaceholder({
	label,
	size = 'medium',
	testId,
}: IconPlaceholderProps): React.JSX.Element {
	return (
		<span
			{...(label ? { 'aria-label': label, role: 'img' } : { 'aria-hidden': true })}
			css={iconSizeStyles[size]}
			data-testid={testId ? `${testId}--placeholder` : undefined}
		/>
	);
}
