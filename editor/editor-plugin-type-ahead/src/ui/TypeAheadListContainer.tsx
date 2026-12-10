/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	forwardRef,
	type ForwardRefExoticComponent,
	type ReactNode,
	type RefAttributes,
} from 'react';

// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- jsx required at runtime for @jsxRuntime classic
import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';

// The transition is set only while loading: the fade starts after a delay, so results that
// arrive quickly do not make the rows flash, and the rows return to full opacity at once.
const loadingStyles = css({
	opacity: token('opacity.disabled'),
	transitionProperty: 'opacity',
	transitionDuration: token('motion.duration.medium'),
	transitionDelay: '200ms',
	'@media (prefers-reduced-motion: reduce)': {
		transitionDuration: token('motion.duration.instant'),
	},
});

type TypeAheadListContainerProps = {
	children: ReactNode;
	id: string;
	/** Only the mention picker experiment sets this, while rows for an older query are on screen. */
	isLoading?: boolean;
};

export const TypeAheadListContainer: ForwardRefExoticComponent<
	TypeAheadListContainerProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, TypeAheadListContainerProps>(({ children, id, isLoading }, ref) => (
	<div id={id} ref={ref} css={isLoading && loadingStyles}>
		{children}
	</div>
));

TypeAheadListContainer.displayName = 'TypeAheadListContainer';
