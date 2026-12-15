/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { ReactElement } from 'react';
import React, { Component } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled, @typescript-eslint/consistent-type-imports
import { css, jsx } from '@emotion/react';

import { DropdownMenu as ADSDropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import type { CustomTriggerProps, OnOpenChangeArgs } from '@atlaskit/dropdown-menu/types';
import type { OpenChangedEvent } from '@atlaskit/editor-common/DropList';
import Button from '@atlaskit/editor-common/FloatingToolbar/Button';
import type { CommandDispatch } from '@atlaskit/editor-common/types/command';
import type {
	DropdownOptions,
	DropdownOptionT,
	ExtensionDropdownOptions,
	FloatingToolbarOverflowDropdownOptions,
} from '@atlaskit/editor-common/types/floating-toolbar';
import { ArrowKeyNavigationType } from '@atlaskit/editor-common/ui-menu/ArrowKeyNavigationProvider/types';
import { DropdownContainer as UiDropdown } from '@atlaskit/editor-common/ui-menu/DropdownContainer';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import ChevronDownIcon from '@atlaskit/icon/core/chevron-down';
import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { Divider } from './Divider';
import DropdownMenu, {
	NewDropdownMenuItems,
	itemSpacing,
	menuItemDimensions,
} from './DropdownMenu';

// eslint-disable-next-line @atlaskit/design-system/consistent-css-prop-usage
const dropdownExpandContainer = css({
	margin: `0px ${token('space.negative.050')}`,
});

// eslint-disable-next-line @atlaskit/design-system/consistent-css-prop-usage
const iconGroup = css({
	display: 'flex',
});

const CompositeIcon = ({ icon }: { icon: React.ReactElement | number | string }) => (
	<div css={iconGroup}>
		{icon}
		<span css={dropdownExpandContainer}>
			<ChevronDownIcon
				color="currentColor"
				spacing="spacious"
				label="Expand dropdown menu"
				size="small"
			/>
		</span>
	</div>
);

export interface Props {
	// A prop to align the dropdown with the floating toolbar instead of the toolbar item
	alignDropdownWithToolbar?: boolean;
	alignX?: 'left' | 'right' | 'center';
	boundariesElement?: HTMLElement;
	buttonTestId?: string;
	disabled?: boolean;
	dispatchCommand: (command: Function) => void;
	dropdownListId?: string;
	// Increased dropdown item width to prevent labels from being truncated
	dropdownWidth?: number;
	editorView?: EditorView;
	footer?: React.ReactNode;
	hideExpandIcon?: boolean;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	icon?: ReactElement<any>;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	iconBefore?: ReactElement<any>;
	mountPoint?: HTMLElement;
	onClick?: () => void;
	onMount?: () => void;
	onToggle?: (state: EditorState, dispatch: CommandDispatch | undefined) => boolean;
	options:
		| DropdownOptions<Function>
		| FloatingToolbarOverflowDropdownOptions<Function>
		| ExtensionDropdownOptions;
	/** If true, the component will have pulse onboarding effect around it. */
	pulse?: boolean;
	scrollableElement?: HTMLElement;
	setDisableParentScroll?: (disable: boolean) => void;
	shouldFitContainer?: boolean;
	// Show a check next to selected dropdown menu items (true by default)
	showSelected?: boolean;
	title: string;
	tooltip?: string;
}

/** Keeps menu options mounted while the menu closes. */
function RetainLastOpenChildren({
	isOpen,
	children,
}: {
	isOpen: boolean;
	children: React.ReactElement;
}) {
	const lastOpen = React.useRef<React.ReactElement | null>(null);

	React.useLayoutEffect(() => {
		if (isOpen) {
			lastOpen.current = children;
		}
	}, [isOpen, children]);

	return isOpen ? children : lastOpen.current;
}

const RetainWhileClosing = componentWithFG(
	'platform-dst-top-layer',
	RetainLastOpenChildren,
	({ children }: { children: React.ReactElement }) => children,
);

export interface State {
	isOpen: boolean;
	isOpenedByKeyboard: boolean;
}

// eslint-disable-next-line @repo/internal/react/no-class-components
export default class Dropdown extends Component<Props, State> {
	state: State = { isOpen: false, isOpenedByKeyboard: false };
	private adsTrigger: HTMLElement | null = null;
	private adsMenuContent: HTMLDivElement | null = null;
	private readonly adsReturnFocus: { current: HTMLElement | null } = { current: null };

	render(): jsx.JSX.Element {
		const { isOpen } = this.state;
		const {
			title,
			icon,
			iconBefore,
			options,
			dispatchCommand,
			mountPoint,
			boundariesElement,
			scrollableElement,
			hideExpandIcon,
			disabled,
			tooltip,
			buttonTestId,
			dropdownWidth,
			dropdownListId,
			alignDropdownWithToolbar,
			footer,
			onMount,
			pulse,
			shouldFitContainer,
			alignX,
		} = this.props;

		if (fg('platform-dst-new-menu')) {
			const menuOptions = isOpen
				? typeof options === 'function'
					? options()
					: options
				: undefined;
			const placement =
				alignX === 'right' ? 'bottom-end' : alignX === 'center' ? 'bottom' : 'bottom-start';
			const minWidth = Array.isArray(menuOptions) ? dropdownWidth : menuOptions?.width;
			// The floating toolbar already renders inside the editor's popup mount.
			const shouldRenderToParent =
				mountPoint || boundariesElement || scrollableElement ? true : undefined;
			return (
				<ADSDropdownMenu<HTMLElement>
					isOpen={isOpen}
					placement={placement}
					shouldFitContainer={shouldFitContainer}
					shouldRenderToParent={shouldRenderToParent}
					// Fixed positioning can use the wrong origin inside a layout-contained editor.
					strategy={shouldRenderToParent ? 'absolute' : undefined}
					menuLabel={title}
					onOpenChange={this.onADSOpenChange}
					returnFocusRef={this.props.editorView ? this.adsReturnFocus : undefined}
					trigger={this.renderADSTrigger}
				>
					<RetainWhileClosing isOpen={isOpen}>
						<div
							id={dropdownListId}
							data-role="droplistContent"
							ref={this.setADSMenuContent}
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- The menu width is supplied by the toolbar item at runtime.
							style={minWidth === undefined ? undefined : { minWidth }}
						>
							{menuOptions && this.renderNewMenuOptions(menuOptions)}
							{footer && (
								<React.Fragment>
									<Divider />
									{footer}
								</React.Fragment>
							)}
						</div>
					</RetainWhileClosing>
				</ADSDropdownMenu>
			);
		}

		let trigger;
		if (icon) {
			const TriggerIcon = hideExpandIcon ? icon : <CompositeIcon icon={icon} />;
			trigger = (
				<Button
					testId={buttonTestId}
					title={title}
					icon={TriggerIcon}
					onClick={this.toggleOpen}
					onKeyDown={this.toggleOpenByKeyboard}
					selected={isOpen}
					disabled={disabled}
					tooltipContent={tooltip}
					ariaHasPopup
					onMount={onMount}
					pulse={pulse}
				/>
			);
		} else {
			trigger = (
				<Button
					testId={buttonTestId}
					iconAfter={
						<span css={dropdownExpandContainer}>
							<ChevronDownIcon
								color="currentColor"
								spacing="spacious"
								label="Expand dropdown menu"
								size="small"
							/>
						</span>
					}
					icon={iconBefore}
					onClick={this.toggleOpen}
					onKeyDown={this.toggleOpenByKeyboard}
					selected={isOpen}
					disabled={disabled}
					tooltipContent={tooltip}
					ariaHasPopup
					areaControls={dropdownListId}
					onMount={onMount}
					pulse={pulse}
				>
					{title}
				</Button>
			);
		}

		/**
		 * We want to change direction of our dropdowns a bit early,
		 * not exactly when it hits the boundary.
		 */
		const fitTolerance = 10;
		const fitWidth =
			Array.isArray(options) || typeof options === 'function'
				? dropdownWidth || menuItemDimensions.width
				: options.width;
		const fitHeight = Array.isArray(options)
			? options.length * menuItemDimensions.height + itemSpacing * 2
			: typeof options === 'function'
				? this.makeArrayOptionsFromCallback(options).length
				: options.height;

		return (
			/**
			 * At the moment footer diver is rendered along with footer, if it's provided
			 * This is to provide some level of consistency
			 * Refer to the PR for more details:
			 * https://stash.atlassian.com/projects/ATLASSIAN/repos/atlassian-frontend-monorepo/pull-requests/137394/overview?commentId=8130003
			 */
			<UiDropdown
				alignX={alignX}
				mountTo={mountPoint}
				boundariesElement={boundariesElement}
				scrollableElement={scrollableElement}
				isOpen={isOpen}
				handleClickOutside={this.hide}
				handleEscapeKeydown={this.hideOnEsc}
				onOpenChange={this.onOpenChanged}
				fitWidth={fitWidth + fitTolerance}
				fitHeight={fitHeight + fitTolerance}
				trigger={trigger}
				dropdownListId={dropdownListId}
				alignDropdownWithParentElement={alignDropdownWithToolbar}
				// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
				arrowKeyNavigationProviderOptions={{
					type: ArrowKeyNavigationType.MENU,
				}}
				shouldFitContainer={shouldFitContainer}
			>
				{Array.isArray(options)
					? this.renderArrayOptions(options)
					: typeof options === 'function'
						? this.renderArrayOptions(this.makeArrayOptionsFromCallback(options))
						: options.render({ hide: this.hide, dispatchCommand })}
				{footer && (
					<React.Fragment>
						<Divider />
						{footer}
					</React.Fragment>
				)}
			</UiDropdown>
		);
	}

	private renderADSTrigger = ({
		triggerRef,
		onClick,
		onFocus,
		onBlur,
		isSelected,
		'aria-controls': ariaControls,
	}: CustomTriggerProps<HTMLElement>) => {
		const {
			buttonTestId,
			title,
			icon,
			iconBefore,
			hideExpandIcon,
			disabled,
			tooltip,
			onMount,
			pulse,
		} = this.props;
		const handleClick: React.MouseEventHandler = (event) => {
			// The toolbar prevents mouse down from taking focus out of the editor.
			// Focus the trigger before ADS captures the element to restore on Escape.
			if (event.currentTarget instanceof HTMLElement) {
				event.currentTarget.focus({ preventScroll: true });
			}
			const { onToggle, dispatchCommand } = this.props;
			this.props.onClick?.();
			onClick?.(event);
			if (onToggle) {
				requestAnimationFrame(() => dispatchCommand(onToggle));
			}
		};

		return (
			<Button
				ref={triggerRef}
				testId={buttonTestId}
				title={title}
				icon={icon ?? iconBefore}
				iconAfter={
					!hideExpandIcon ? <ChevronDownIcon label="" size="small" spacing="spacious" /> : undefined
				}
				onClick={handleClick}
				onFocus={onFocus}
				onBlur={onBlur}
				selected={isSelected}
				disabled={disabled}
				tooltipContent={tooltip}
				ariaHasPopup
				areaControls={ariaControls}
				onMount={onMount}
				pulse={pulse}
			>
				{!icon && title}
			</Button>
		);
	};

	private onADSOpenChange = ({ isOpen, event }: OnOpenChangeArgs) => {
		const target = event?.target;
		if (isOpen) {
			this.adsTrigger = target instanceof Element ? target.closest('button') : null;
			this.adsReturnFocus.current = null;
		}
		if (!isOpen && this.props.editorView) {
			if (
				event instanceof KeyboardEvent &&
				(event.key === 'Escape' || (event.key === 'Tab' && event.shiftKey))
			) {
				this.adsReturnFocus.current = this.adsTrigger;
			} else if (
				this.adsReturnFocus.current !== this.props.editorView.dom &&
				event?.type === 'click' &&
				target instanceof Node &&
				(this.adsMenuContent?.contains(target) ||
					(this.adsTrigger?.contains(target) &&
						'detail' in event &&
						typeof event.detail === 'number' &&
						event.detail > 0))
			) {
				this.hideAndFocusEditor();
				return;
			}
		}
		this.setState({ isOpen, isOpenedByKeyboard: false });
	};

	private hideAndFocusEditor = () => {
		this.adsReturnFocus.current = this.props.editorView?.dom ?? null;
		this.setState({ isOpen: false, isOpenedByKeyboard: false });
	};

	private setADSMenuContent = (content: HTMLDivElement | null) => {
		this.adsMenuContent = content;
		const { editorView } = this.props;
		if (content || !editorView || this.adsReturnFocus.current !== editorView.dom) {
			return;
		}

		// The legacy popup traps focus until its exit animation unmounts the menu.
		requestAnimationFrame(() => {
			const { activeElement, body, documentElement } = editorView.dom.ownerDocument;
			if (
				editorView.dom.isConnected &&
				this.adsReturnFocus.current === editorView.dom &&
				(activeElement === body ||
					activeElement === documentElement ||
					activeElement === this.adsTrigger)
			) {
				editorView.focus();
			}
		});
	};

	private renderNewMenuOptions = (
		options: DropdownOptions<Function> | FloatingToolbarOverflowDropdownOptions<Function>,
	) => {
		const { dispatchCommand, editorView, showSelected } = this.props;
		return Array.isArray(options) ? (
			<NewDropdownMenuItems
				items={options}
				dispatchCommand={dispatchCommand}
				hide={this.hideAndFocusEditor}
				editorView={editorView}
				showSelected={showSelected}
			/>
		) : (
			options.render({ hide: this.hideAndFocusEditor, dispatchCommand })
		);
	};

	private makeArrayOptionsFromCallback = (makeOptions: () => DropdownOptions<Function>) => {
		const options = makeOptions();
		return options as Array<DropdownOptionT<Function>>;
	};

	private renderArrayOptions = (
		options: Array<DropdownOptionT<Function>> | FloatingToolbarOverflowDropdownOptions<Function>,
	) => {
		const { showSelected, dispatchCommand, editorView } = this.props;
		return (
			<DropdownMenu
				hide={this.hide}
				dispatchCommand={dispatchCommand}
				items={options}
				showSelected={showSelected}
				editorView={editorView}
			/>
		);
	};

	private toggleOpen = () => {
		const onClick = this.props.onClick;
		if (onClick) {
			onClick();
		}

		this.setState({ isOpen: !this.state.isOpen, isOpenedByKeyboard: false });
		const onToggle = this.props.onToggle;
		if (!onToggle) {
			return;
		}
		requestAnimationFrame(() => {
			this.props.dispatchCommand(onToggle);
		});
	};

	private toggleOpenByKeyboard = (event: React.KeyboardEvent) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			this.setState({ isOpen: !this.state.isOpen, isOpenedByKeyboard: true });
		}
	};

	private hide = () => {
		this.setState({ ...this.state, isOpen: false });
	};

	private hideOnEsc = () => {
		// Focus the trigger button only on Escape
		// Focus is done before hiding to ensure onBlur is called
		// Ignored via go/ees005
		// eslint-disable-next-line @atlaskit/editor/no-as-casting
		(document.querySelector(`[data-testid=${this.props.buttonTestId}]`) as HTMLElement)?.focus();
		this.hide();
	};

	private onOpenChanged = (openChangedEvent: OpenChangedEvent) => {
		if (!openChangedEvent.isOpen && openChangedEvent.event instanceof KeyboardEvent) {
			openChangedEvent.event?.key === 'Escape' ? this.hideOnEsc() : this.hide();
		}
	};

	componentDidUpdate(prevProps: Props, prevState: State): void {
		if (prevState.isOpen !== this.state.isOpen) {
			if (this.props.setDisableParentScroll) {
				this.props.setDisableParentScroll(this.state.isOpen);
			}

			// ECA11Y-235: no sense in sending keyboard event since the menu popup mounted to the custom element,
			// we will ensure first element focused asap as 'MenuArrowKeyNavigationProvider' is mounted
			if (this.props.mountPoint) {
				return;
			}

			if (this.state.isOpen && this.state.isOpenedByKeyboard) {
				const dropList = document.querySelector('[data-role="droplistContent"]');
				if (dropList) {
					// Add setTimeout so that if a dropdown item has tooltip,
					// the tooltip won't be rendered until next render cycle
					// when the droplist is correctly positioned.
					// This makes tooltip appears at the correct position for the first dropdown item.
					setTimeout(() => {
						const keyboardEvent = new KeyboardEvent('keydown', {
							bubbles: true,
							key: 'ArrowDown',
						});
						dropList.dispatchEvent(keyboardEvent);
					}, 0);
				}
			}
		}
	}
}
