import React, { forwardRef, type ReactNode, useContext } from 'react';

import { AvatarFrame } from './avatar-frame';
import { AvatarSurface } from './avatar-surface';
import { AvatarContentContext } from './internal/content-context';
import { useEnsureIsInsideAvatar } from './internal/use-ensure-is-inside-avatar';

type AvatarContentProps = {
	children?: ReactNode;
};

/**
 * __Avatar content__
 *
 * Avatar content renders the avatar content. It can be composed with the Avatar component
 * to create a custom avatar.
 *
 * - [Examples](https://atlassian.design/components/avatar/examples)
 * - [Code](https://atlassian.design/components/avatar/code)
 * - [Usage](https://atlassian.design/components/avatar/usage)
 */
export const AvatarContent: React.ForwardRefExoticComponent<
	React.PropsWithoutRef<AvatarContentProps> & React.RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, AvatarContentProps>(({ children }, ref) => {
	useEnsureIsInsideAvatar();
	const {
		ref: contextRef,
		onClick,
		href,
		isDisabled,
		'aria-haspopup': ariaHasPopup,
	} = useContext(AvatarContentContext);
	const isInteractive = Boolean(onClick || href || isDisabled || ariaHasPopup);
	const canInteract = isInteractive && !isDisabled;

	return (
		<AvatarFrame shouldAnimate={canInteract}>
			<AvatarSurface surfaceRef={ref || contextRef} isInteractive={isInteractive}>
				{children}
			</AvatarSurface>
		</AvatarFrame>
	);
});
