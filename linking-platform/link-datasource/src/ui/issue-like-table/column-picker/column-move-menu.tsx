import React, {
	type Ref,
	type RefObject,
	useCallback,
	useEffect,
	useImperativeHandle,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import { defineMessages, useIntl } from 'react-intl';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import { type Anchor, type MenuControls } from './column-picker-instance';
import { columnPickerMessages } from './messages';

const messages = defineMessages({
	moved: {
		id: 'link-datasource.issue-like-table.column-picker.column-move-menu.moved',
		defaultMessage:
			'{attribute} moved from position {previousPosition, number} to position {position, number} of {total, number}.',
		description: 'Announces the new position of a column or reference group in the Assets picker.',
	},
	top: {
		id: 'link-datasource.issue-like-table.column-picker.column-move-menu.top',
		defaultMessage: 'Move to top',
		description: 'Move the attribute to the first selected position.',
	},
	up: {
		id: 'link-datasource.issue-like-table.column-picker.column-move-menu.up',
		defaultMessage: 'Move up',
		description: 'Move the attribute up one selected position.',
	},
	down: {
		id: 'link-datasource.issue-like-table.column-picker.column-move-menu.down',
		defaultMessage: 'Move down',
		description: 'Move the attribute down one selected position.',
	},
	bottom: {
		id: 'link-datasource.issue-like-table.column-picker.column-move-menu.bottom',
		defaultMessage: 'Move to bottom',
		description: 'Move the attribute to the last selected position.',
	},
});

// The menu lives in the picker footer, outside the scrolling listbox, but is anchored to its row.
function MenuAnchor({
	button,
	triggerRef,
}: {
	button: HTMLButtonElement;
	triggerRef: Ref<HTMLButtonElement>;
}): null {
	useImperativeHandle(triggerRef, () => button, [button]);
	return null;
}

type MoveColumn = (sourceKey: string, targetKey: string, edge: 'top' | 'bottom') => void;

export function useColumnMoveMenu(
	enabled: boolean,
	picker: RefObject<{ menuRef: HTMLElement | null }>,
	orderedKeys: readonly string[],
	moveColumn: MoveColumn,
): { close: () => void; controls: MenuControls; menu: React.ReactNode } {
	const { formatMessage } = useIntl();
	const [anchor, setAnchor] = useState<Anchor | null>(null);
	const [moveResult, setMoveResult] = useState<{
		message: string;
		handleKey: string | null;
	} | null>(null);
	const invoker = useRef<HTMLElement | null>(null);
	const getPickerInput = useCallback(
		() => picker.current?.menuRef?.querySelector<HTMLInputElement>('[role="combobox"]') ?? null,
		[picker],
	);
	const getHandle = useCallback(
		(key: string | null) => {
			const handles = picker.current?.menuRef?.querySelectorAll<HTMLButtonElement>(
				'[data-column-move-handle]:enabled',
			);
			return Array.from(handles ?? []).find((button) => button.dataset.columnMoveHandle === key);
		},
		[picker],
	);
	useLayoutEffect(() => {
		if (moveResult) {
			(getHandle(moveResult.handleKey) ?? getPickerInput())?.focus();
		}
	}, [getHandle, getPickerInput, moveResult]);
	const close = useCallback(() => {
		invoker.current = null;
		setAnchor(null);
		setMoveResult(null);
	}, []);
	const returnFocus = useCallback(
		(target: HTMLElement | null) => {
			close();
			(target?.isConnected ? target : getPickerInput())?.focus();
		},
		[close, getPickerInput],
	);
	const toggle = useCallback((next: Anchor) => {
		invoker.current = next.button;
		setMoveResult(null);
		setAnchor((current) => (current?.button === next.button ? null : next));
	}, []);

	useEffect(() => {
		if (!enabled) {
			close();
			return;
		}
		const handleKeyDown = (event: KeyboardEvent) => {
			const menu = picker.current?.menuRef;
			if (!menu || !(event.target instanceof HTMLElement) || !menu.contains(event.target)) {
				return;
			}
			if (
				(event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) &&
				event.target instanceof HTMLInputElement &&
				!event.target.value
			) {
				const activeId = event.target.getAttribute('aria-activedescendant');
				const row =
					activeId &&
					menu.ownerDocument.getElementById(activeId)?.closest('[data-column-move-row]');
				const handle = row && row.querySelector<HTMLButtonElement>('[data-column-move-handle]');
				if (handle && !handle.disabled) {
					event.preventDefault();
					event.stopPropagation();
					handle.click();
					invoker.current = event.target;
				}
			} else if (event.key === 'Escape' && !fg('platform-dst-top-layer') && invoker.current) {
				// Legacy PopupSelect listens on window capture. Close the inner menu first.
				event.preventDefault();
				event.stopImmediatePropagation();
				returnFocus(invoker.current);
			}
		};
		window.addEventListener('keydown', handleKeyDown, true);
		return () => window.removeEventListener('keydown', handleKeyDown, true);
	}, [close, enabled, picker, returnFocus]);

	const canMove = enabled && orderedKeys.length > 1;
	const activeKey = anchor?.key;
	const controls = useMemo(
		() => ({ activeKey, enabled: canMove, toggle }),
		[activeKey, canMove, toggle],
	);
	const index = canMove && anchor ? orderedKeys.indexOf(anchor.key) : -1;
	useLayoutEffect(() => {
		if (!anchor) {
			invoker.current = null;
		} else if (index === -1) {
			returnFocus(getPickerInput());
		} else if (
			!anchor.button.isConnected ||
			anchor.button.dataset.columnMoveHandle !== anchor.key
		) {
			// Select can reuse the anchor button for another attribute after a drag or schema refresh.
			returnFocus(
				invoker.current === anchor.button ? (getHandle(anchor.key) ?? null) : invoker.current,
			);
		}
	});

	const last = orderedKeys.length - 1;
	const destinations = [
		['top', 0],
		['up', Math.max(0, index - 1)],
		['down', Math.min(last, index + 1)],
		['bottom', last],
	] as const;
	const menu = enabled && anchor && index >= 0 && (
		// eslint-disable-next-line @atlaskit/design-system/no-conditional-popover-or-dialog -- TODO(top-layer): keep it mounted and set isOpen so it plays its exit animation
		<DropdownMenu<HTMLButtonElement>
			key={anchor.key}
			isOpen
			autoFocus
			shouldRenderToParent
			menuLabel={formatMessage(columnPickerMessages.reorderAttribute, { attribute: anchor.label })}
			trigger={({ triggerRef }) => <MenuAnchor button={anchor.button} triggerRef={triggerRef} />}
			onOpenChange={({ isOpen, event }) => {
				if (event instanceof KeyboardEvent && event.key === 'Escape') {
					returnFocus(invoker.current);
				} else if (!isOpen) {
					setAnchor(null);
				}
			}}
		>
			{destinations.map(([action, target]) => (
				<DropdownItem
					key={action}
					isDisabled={target === index}
					onClick={() => {
						const handleKey = invoker.current === anchor.button ? anchor.key : null;
						// @ts-expect-error - TS2345 - Value may be undefined.
						moveColumn(anchor.key, orderedKeys[target], target < index ? 'top' : 'bottom');
						close();
						setMoveResult({
							handleKey,
							message: formatMessage(messages.moved, {
								attribute: anchor.label,
								previousPosition: index + 1,
								position: target + 1,
								total: orderedKeys.length,
							}),
						});
					}}
				>
					{formatMessage(messages[action])}
				</DropdownItem>
			))}
		</DropdownMenu>
	);

	return {
		controls,
		menu: enabled && (
			<>
				<VisuallyHidden role="status">{moveResult?.message}</VisuallyHidden>
				{menu}
			</>
		),
		close,
	};
}
