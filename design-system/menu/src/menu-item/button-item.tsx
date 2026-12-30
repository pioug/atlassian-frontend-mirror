/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, memo, type Ref, useCallback, useContext } from 'react';

import { jsx } from '@compiled/react';

import InteractionContext, { type InteractionContextType } from '@atlaskit/interaction-context';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import MenuItemPrimitive from '../internal/components/menu-item-primitive';
import type { ButtonItemProps } from '../types';

/**
 * __Button item__
 *
 * @deprecated All menu components are deprecated. For dropdown menus, use `@atlaskit/dropdown-menu`. For anything else use a list.
 *
 * A button item is used to populate a menu with items that are buttons.
 *
 * - [Examples](https://atlaskit.atlassian.com/packages/design-system/menu/docs/button-item)
 * - [Code](https://atlaskit.atlassian.com/packages/design-system/menu)
 */
const ButtonItem: import('react').MemoExoticComponent<
	import('react').ForwardRefExoticComponent<
		ButtonItemProps & import('react').RefAttributes<HTMLElement>
	>
> = memo(
	forwardRef<HTMLElement, ButtonItemProps>((props, ref) => {
		const {
			children,
			description,
			iconAfter,
			iconBefore,
			isDisabled = false,
			isSelected = false,
			onClick,
			onClickCapture,
			testId,
			onMouseDown,
			shouldTitleWrap,
			shouldDescriptionWrap,
			className: UNSAFE_className,
			interactionName,
			...rest
		} = props;
		const onMouseDownHandler = onMouseDown;

		const interactionContext = useContext<InteractionContextType | null>(InteractionContext);

		const handleClickCapture = useCallback(
			(event: React.MouseEvent<HTMLButtonElement>) => {
				interactionContext?.tracePress(interactionName, event.timeStamp, { pending: true });
				onClickCapture?.(event);
			},
			[interactionContext, interactionName, onClickCapture],
		);

		const handleClick = useCallback(
			(e: React.MouseEvent<HTMLButtonElement>) => {
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				if (fg('platform_ufo_pending_press') && interactionContext?.confirmPendingPress) {
					interactionContext.confirmPendingPress(interactionName, e.timeStamp);
				} else {
					interactionContext?.tracePress(interactionName, e.timeStamp);
				}
				onClick?.(e);
			},
			[onClick, interactionContext, interactionName],
		);

		if (!children) {
			return null;
		}

		return (
			<MenuItemPrimitive
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className={UNSAFE_className}
				{...rest}
				iconBefore={iconBefore}
				iconAfter={iconAfter}
				isDisabled={isDisabled}
				isSelected={isSelected}
				isTitleHeading={false}
				description={description}
				title={children}
				shouldTitleWrap={shouldTitleWrap}
				shouldDescriptionWrap={shouldDescriptionWrap}
				testId={testId && `${testId}--primitive`}
			>
				{({ children, className }) => (
					<button
						data-testid={testId}
						// This is intentionally placed before the `...rest` spread to prevent overriding existing usages of `aria-current`,
						// which are already being passed to the button element.
						aria-current={isSelected ? 'true' : undefined}
						{...rest}
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
						className={className}
						ref={ref as Ref<HTMLButtonElement>}
						disabled={isDisabled}
						onClick={handleClick}
						onClickCapture={
							// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
							fg('platform_ufo_pending_press') && interactionContext?.confirmPendingPress
								? handleClickCapture
								: onClickCapture
						}
						onMouseDown={onMouseDownHandler}
						type="button"
					>
						{children}
					</button>
				)}
			</MenuItemPrimitive>
		);
	}),
);

export default ButtonItem;
