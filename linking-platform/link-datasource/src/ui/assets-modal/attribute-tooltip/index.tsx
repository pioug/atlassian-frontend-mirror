/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { css, jsx } from '@compiled/react';
import { useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import InformationCircleIcon from '@atlaskit/icon/core/information-circle';
import { Popup } from '@atlaskit/popup/popup';
import { token } from '@atlaskit/tokens';

import { messages } from './messages';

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
}: {
	attribute: string;
	children: ReactNode;
}): JSX.Element => {
	const { formatMessage } = useIntl();
	const [open, setOpen] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>();
	const show = () => {
		clearTimeout(timer.current);
		setOpen(true);
	};
	const hide = () => {
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setOpen(false), 150);
	};
	useEffect(() => () => clearTimeout(timer.current), []);
	const descriptionId = useId();
	const label = formatMessage(messages.info, { attribute });
	return (
		<Popup
			isOpen={open}
			onClose={() => setOpen(false)}
			placement="bottom-start"
			autoFocus={false}
			shouldDisableFocusLock
			shouldReturnFocus={false}
			content={() => (
				<div
					role="tooltip"
					aria-labelledby={descriptionId}
					css={panelStyles}
					onMouseEnter={show}
					onMouseLeave={hide}
					onFocus={show}
					onBlur={hide}
				>
					<div id={descriptionId}>{children}</div>
				</div>
			)}
			trigger={(props) => (
				<IconButton
					{...props}
					aria-describedby={open ? descriptionId : undefined}
					appearance="subtle"
					icon={(iconProps) => <InformationCircleIcon {...iconProps} size="small" />}
					label={label}
					spacing="compact"
					onMouseEnter={show}
					onMouseLeave={hide}
					onFocus={show}
					onBlur={hide}
					onClick={(event) => {
						event.stopPropagation();
						show();
					}}
				/>
			)}
		/>
	);
};
