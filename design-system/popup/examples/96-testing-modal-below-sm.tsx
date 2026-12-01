/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type KeyboardEvent as ReactKeyboardEvent,
	type MouseEvent as ReactMouseEvent,
	useState,
} from 'react';

import { jsx } from '@compiled/react';

import Button from '@atlaskit/button/default/button';
import { cssMap } from '@atlaskit/css';
import { Popup } from '@atlaskit/popup/popup';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	padding: {
		paddingBlock: token('space.100'),
		paddingInline: token('space.100'),
	},
	longContent: {
		height: '2000px',
	},
});

type TCloseEvent = Event | ReactMouseEvent | ReactKeyboardEvent | null;

/**
 * The close reason that `onClose` gets, as a short word for the log.
 */
function getCloseReason(event: TCloseEvent): string {
	if (event && 'key' in event && event.key === 'Escape') {
		return 'escape';
	}
	if (event instanceof MouseEvent) {
		return 'outside-press';
	}
	return 'other';
}

/**
 * Test fixture: a popup with `appearance="UNSAFE_modal-below-sm"`. Below the `sm` breakpoint it
 * shows as a modal at the top of the viewport, over a blanket. Its content is taller than the
 * viewport, so it scrolls inside the modal. The log lists each `onClose` call.
 */
export default function TestingModalBelowSm(): JSX.Element {
	const [isOpen, setIsOpen] = useState(false);
	const [log, setLog] = useState<string[]>([]);

	return (
		<Box padding="space.500">
			<meta name="viewport" content="width=device-width, initial-scale=1.0" />
			<Stack space="space.200">
				<Popup
					appearance="UNSAFE_modal-below-sm"
					isOpen={isOpen}
					onClose={(event) => {
						setLog((current) => [...current, getCloseReason(event)]);
						setIsOpen(false);
					}}
					role="dialog"
					label="Modal below sm"
					testId="popup"
					placement="right-start"
					shouldRenderToParent
					xcss={styles.padding}
					trigger={(triggerProps) => (
						<Button
							{...triggerProps}
							testId="trigger"
							onClick={() => setIsOpen((current) => !current)}
						>
							Trigger
						</Button>
					)}
					content={() => (
						<Stack space="space.100">
							<Button testId="first">First</Button>
							<div css={styles.longContent} />
							<Button testId="last">Last</Button>
						</Stack>
					)}
				/>
				<Text as="p" testId="close-log">
					{log.join(' ')}
				</Text>
			</Stack>
		</Box>
	);
}
