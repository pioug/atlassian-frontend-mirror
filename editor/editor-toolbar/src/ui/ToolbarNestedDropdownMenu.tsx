/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	useLayoutEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	type RefObject,
} from 'react';

import { jsx, cssMap, cx } from '@compiled/react';
import { mergeRefs } from 'use-callback-ref';

import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import type { OnOpenChangeArgs } from '@atlaskit/dropdown-menu/types';
import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';

import { toolbarMenuElements } from './toolbar-menu-elements';
import { ToolbarDropdownItem } from './ToolbarDropdownItem';
import { ToolbarTooltip } from './ToolbarTooltip';

const styles = cssMap({
	scrollContainer: {
		maxHeight: '320px',
		overflowY: 'auto',
	},
});

const PopupVisibilityController = ({
	isVisible,
	popupContentIdRef,
	triggerElementRef,
}: {
	isVisible: boolean;
	popupContentIdRef: RefObject<string | undefined>;
	triggerElementRef: RefObject<HTMLButtonElement | null>;
}): null => {
	useLayoutEffect(() => {
		if (isVisible) {
			return;
		}

		const popupContentId = popupContentIdRef.current;
		const popupElement = popupContentId
			? triggerElementRef.current?.ownerDocument.getElementById(popupContentId)
			: null;
		if (!popupElement) {
			return;
		}

		const previousVisibility = popupElement.style.visibility;
		popupElement.style.visibility = 'hidden';

		return () => {
			popupElement.style.visibility = previousVisibility;
		};
	}, [isVisible, popupContentIdRef, triggerElementRef]);

	return null;
};

// The least room a submenu needs beside its trigger: the minimum width of a ToolbarDropdownItem,
// plus the gap between the trigger and the submenu and the submenu's own padding.
const SUBMENU_MIN_SPACE = 225 + 32;

type SubmenuPlacement = 'right-start' | 'bottom-start';

// Opens the submenu below its trigger when the viewport has no room for it on either side of the
// trigger, such as in a narrow iframe, where it would otherwise be cut off.
const getSubmenuPlacement = (trigger: HTMLElement): SubmenuPlacement => {
	const { left, right } = trigger.getBoundingClientRect();
	const viewportWidth = trigger.ownerDocument.documentElement.clientWidth;
	const fitsBeside = viewportWidth - right >= SUBMENU_MIN_SPACE || left >= SUBMENU_MIN_SPACE;
	return fitsBeside ? 'right-start' : 'bottom-start';
};

// Rendered in the submenu, so it runs each time the submenu opens, before the browser paints it.
const SubmenuPlacementController = ({
	onPlacementChange,
	triggerElementRef,
}: {
	onPlacementChange: (placement: SubmenuPlacement) => void;
	triggerElementRef: RefObject<HTMLButtonElement | null>;
}): null => {
	useLayoutEffect(() => {
		if (triggerElementRef.current) {
			onPlacementChange(getSubmenuPlacement(triggerElementRef.current));
		}
	}, [onPlacementChange, triggerElementRef]);

	return null;
};

type ToolbarNestedDropdownMenuProps = {
	autoFocus?: boolean;
	children?: ReactNode;
	'data-extension-item-key'?: string;
	dropdownTestId?: string;
	elemAfter: ReactNode;
	elemAfterText?: ReactNode;
	elemBefore: ReactNode;
	/**
	 * Enforeces a max height of 320px for menus - when menu is larger a scroll is introduced
	 */
	enableMaxHeight?: boolean;
	isDisabled?: boolean;
	/** When omitted, the native dropdown continues to own its open state. */
	isOpen?: boolean;
	isPopupVisible?: boolean;
	onClick?: (e: MouseEvent | KeyboardEvent) => void;
	onOpenChange?: (args: OnOpenChangeArgs) => void;
	shouldFitContainer?: boolean;
	shouldIgnoreCloseEvent?: (event: Event | MouseEvent | KeyboardEvent) => boolean;
	shouldTitleWrap?: boolean;
	testId?: string;
	text?: string;
	tooltipContent?: ReactNode;
};

export const ToolbarNestedDropdownMenu = ({
	autoFocus,
	elemBefore,
	text,
	elemAfterText,
	elemAfter,
	children,
	isDisabled,
	isOpen,
	onOpenChange,
	testId,
	dropdownTestId,
	enableMaxHeight = false,
	isPopupVisible,
	onClick,
	shouldFitContainer = false,
	shouldIgnoreCloseEvent,
	shouldTitleWrap,
	tooltipContent,
	'data-extension-item-key': dataExtensionItemKey,
}: ToolbarNestedDropdownMenuProps): JSX.Element => {
	const useNewMenu = fg('platform-dst-new-menu');
	const popupContentIdRef = useRef<string | undefined>(undefined);
	const triggerElementRef = useRef<HTMLButtonElement | null>(null);
	const [placement, setPlacement] = useState<SubmenuPlacement>('right-start');
	// A submenu that fits its container is laid out inside the parent menu, so it keeps its placement.
	// The experiment is a rollout switch with no metrics, so it is read without logging an exposure.
	const canOpenBelow =
		!shouldFitContainer &&
		UNSAFE_expValNoExposure('confluence_host_assistant_embed_fast_follows', 'isEnabled', false);

	return (
		<DropdownMenu<HTMLButtonElement>
			autoFocus={autoFocus}
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			shouldFitContainer={shouldFitContainer}
			shouldIgnoreCloseEvent={shouldIgnoreCloseEvent}
			placement={canOpenBelow ? placement : 'right-start'}
			testId={dropdownTestId}
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
			trigger={(triggerProps) => {
				const captureTriggerRef = (element: HTMLButtonElement | null) => {
					triggerElementRef.current = element;
					popupContentIdRef.current = element ? triggerProps['aria-controls'] : undefined;
				};
				const item = (
					<ToolbarDropdownItem
						elemBefore={elemBefore}
						elemAfter={elemAfter}
						isSelected={triggerProps.isSelected}
						// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
						onClick={(e) => {
							onClick && onClick(e);
							triggerProps.onClick && triggerProps.onClick(e);
						}}
						testId={testId}
						triggerRef={
							isPopupVisible === undefined && !canOpenBelow
								? triggerProps.triggerRef
								: mergeRefs([triggerProps.triggerRef, captureTriggerRef])
						}
						hasNestedDropdownMenu={true}
						isDisabled={isDisabled}
						shouldTitleWrap={shouldTitleWrap}
						data-extension-item-key={dataExtensionItemKey}
					>
						{text}
						{elemAfterText}
					</ToolbarDropdownItem>
				);

				if (tooltipContent) {
					return (
						<ToolbarTooltip content={tooltipContent} position="top">
							{item}
						</ToolbarTooltip>
					);
				}

				return item;
			}}
		>
			<Box
				xcss={cx(enableMaxHeight && styles.scrollContainer)}
				data-toolbar-nested-dropdown-menu={useNewMenu ? undefined : true}
				ref={useNewMenu ? toolbarMenuElements.registerSubmenu : undefined}
			>
				{canOpenBelow && (
					<SubmenuPlacementController
						onPlacementChange={setPlacement}
						triggerElementRef={triggerElementRef}
					/>
				)}
				{isPopupVisible !== undefined && (
					<PopupVisibilityController
						isVisible={isPopupVisible}
						popupContentIdRef={popupContentIdRef}
						triggerElementRef={triggerElementRef}
					/>
				)}
				{children}
			</Box>
		</DropdownMenu>
	);
};
