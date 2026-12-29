import React from 'react';

import Button from './button';
import LoadingSpinner from './shared/loading-spinner';
import type { BaseProps } from './types';

export type LoadingButtonOwnProps = {
	/* Conditionally show a spinner over the top of a button */
	isLoading?: boolean;
};

export type LoadingButtonProps = Omit<BaseProps, 'overlay'> & LoadingButtonOwnProps;

/**
 * __Loading button__
 *
 * @deprecated Legacy loading buttons are deprecated and will be removed from `atlaskit/button` in an upcoming major release. Please use `Button` from `@atlaskit/button/default/button` with the `isLoading` prop.
 *
 * Please refer to the [migration guide](https://atlassian.design/components/button/button-legacy/migration-guide) for further details.
 *
 * A small wrapper around Button that allows you to show an @atlaskit/spinner as an overlay on the button when you set an isLoading prop to true.
 *
 * - [Examples](https://atlassian.design/components/button/examples#loading-button)
 */
const LoadingButton: React.ForwardRefExoticComponent<
	React.PropsWithoutRef<LoadingButtonProps> & React.RefAttributes<HTMLElement>
> = React.forwardRef(function LoadingButton(
	{
		appearance,
		isDisabled,
		isSelected,
		isLoading = false,
		spacing,
		interactionName,
		...rest
	}: LoadingButtonProps,
	ref: React.Ref<HTMLElement>,
) {
	// Button already has React.memo, so just leaning on that
	return (
		<Button
			{...rest}
			ref={ref}
			appearance={appearance}
			// No need to render aria-disabled when it is false
			aria-disabled={isLoading || undefined}
			isDisabled={isDisabled}
			isSelected={isSelected}
			interactionName={interactionName}
			overlay={
				isLoading ? (
					<LoadingSpinner
						spacing={spacing}
						appearance={appearance}
						isDisabled={isDisabled}
						isSelected={isSelected}
						interactionName={interactionName}
					/>
				) : null
			}
			spacing={spacing}
		/>
	);
});

// Tools including enzyme rely on components having a display name
LoadingButton.displayName = 'LoadingButton';

export default LoadingButton;
