/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type ReactNode,
	type SetStateAction,
	useCallback,
	useContext,
	useEffect,
	useId,
	useRef,
	useState,
} from 'react';
import { createPortal } from 'react-dom';

import { css, jsx } from '@compiled/react';
import { useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import InformationCircleIcon from '@atlaskit/icon/core/information-circle';
import { Popup as ComposablePopup } from '@atlaskit/popup/compositional/popup';
import { PopupContent } from '@atlaskit/popup/compositional/popup-content';
import { PopupTrigger } from '@atlaskit/popup/compositional/popup-trigger';
import { Popup } from '@atlaskit/popup/popup';
import type { TriggerProps } from '@atlaskit/popup/types';
import { token } from '@atlaskit/tokens';

import { aboveModal } from '../../../common/zindex';
import { getColumnPickerList } from '../../issue-like-table/column-picker/get-column-picker-list';
import { messages } from './messages';
import { PickerDetailsContext } from './picker-details-context';

const panelStyles = css({
	paddingBlock: token('space.100'),
	paddingInline: token('space.100'),
	font: token('font.body.small'),
	color: token('color.text'),
	overflowWrap: 'anywhere',
	maxWidth: 'min(32rem, 90vw)',
});

export const AttributeTooltip = ({
	attribute,
	children,
	inPicker = false,
	isOptionFocused = false,
	zIndex,
}: {
	attribute: string;
	children: ReactNode;
	inPicker?: boolean;
	isOptionFocused?: boolean;
	zIndex?: number;
}): JSX.Element => {
	const { formatMessage } = useIntl();
	const [localOpen, setLocalOpen] = useState(false);
	const descriptionId = useId();
	const pickerDetails = useContext(PickerDetailsContext);
	const setOpenId = inPicker ? pickerDetails?.setOpenId : undefined;
	const open = setOpenId ? pickerDetails?.openId === descriptionId : localOpen;
	const setOpen = useCallback(
		(value: SetStateAction<boolean>) => {
			if (setOpenId) {
				setOpenId((current) => {
					const next = typeof value === 'function' ? value(current === descriptionId) : value;
					return next ? descriptionId : current === descriptionId ? null : current;
				});
			} else {
				setLocalOpen(value);
			}
		},
		[descriptionId, setOpenId],
	);
	const button = useRef<HTMLSpanElement>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>();
	const openedWithKeyboard = useRef(false);
	const cancelHide = () => clearTimeout(timer.current);
	const show = () => {
		openedWithKeyboard.current = false;
		cancelHide();
		setOpen(true);
	};
	const hide = () => {
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setOpen(false), 150);
	};
	useEffect(() => () => clearTimeout(timer.current), []);
	useEffect(() => {
		if (!inPicker) {
			return;
		}
		if (!isOptionFocused) {
			if (openedWithKeyboard.current) {
				setOpen(false);
			}
			return;
		}
		const handleKey = (event: KeyboardEvent) => {
			const listId = getColumnPickerList(button.current)?.id;
			if (
				event.key === 'F2' &&
				listId &&
				event.target instanceof HTMLInputElement &&
				event.target.getAttribute('aria-controls') === listId
			) {
				event.preventDefault();
				event.stopPropagation();
				clearTimeout(timer.current);
				openedWithKeyboard.current = true;
				setOpen((value) => !value);
			}
		};
		document.addEventListener('keydown', handleKey, true);
		return () => document.removeEventListener('keydown', handleKey, true);
	}, [inPicker, isOptionFocused, setOpen]);
	const label = formatMessage(messages.info, { attribute });
	const renderContent = () => (
		<div
			role="tooltip"
			aria-labelledby={descriptionId}
			css={panelStyles}
			onTouchEnd={inPicker ? (event) => event.stopPropagation() : undefined}
			onMouseEnter={cancelHide}
			onMouseLeave={hide}
			onFocus={cancelHide}
			onBlur={hide}
		>
			<div id={descriptionId}>{children}</div>
		</div>
	);
	const renderTrigger = (props: TriggerProps) => (
		<IconButton
			{...props}
			aria-hidden={inPicker || undefined}
			aria-describedby={open && !inPicker ? descriptionId : undefined}
			appearance="subtle"
			icon={(iconProps) => <InformationCircleIcon {...iconProps} size="small" />}
			label={label}
			spacing="compact"
			tabIndex={inPicker ? -1 : undefined}
			onMouseEnter={show}
			onMouseLeave={hide}
			onFocus={inPicker ? undefined : show}
			onBlur={hide}
			onMouseDown={(event) => {
				if (inPicker) {
					event.preventDefault();
					event.stopPropagation();
				}
			}}
			onClick={(event) => {
				event.stopPropagation();
				show();
			}}
		/>
	);
	if (inPicker) {
		const content = (
			<PopupContent
				shouldRenderToParent
				zIndex={aboveModal}
				onClose={() => setOpen(false)}
				placement="bottom-end"
				autoFocus={false}
				shouldDisableFocusLock
			>
				{renderContent}
			</PopupContent>
		);
		return (
			<span ref={button}>
				<ComposablePopup isOpen={open}>
					<PopupTrigger>{renderTrigger}</PopupTrigger>
					{open &&
						pickerDetails?.panelContainer &&
						createPortal(content, pickerDetails.panelContainer)}
					{open && !pickerDetails && content}
				</ComposablePopup>
			</span>
		);
	}
	return (
		<Popup
			isOpen={open}
			onClose={() => setOpen(false)}
			placement="bottom-start"
			zIndex={zIndex}
			autoFocus={false}
			shouldDisableFocusLock
			shouldReturnFocus={false}
			content={renderContent}
			trigger={renderTrigger}
		/>
	);
};
