import React, { type ReactNode, useEffect, useRef, useState } from 'react';

import Badge from '@atlaskit/badge/badge';
import Button from '@atlaskit/button/default/button';
import { useId } from '@atlaskit/ds-lib/use-id';
import RovoChatIcon from '@atlaskit/icon/core/rovo-chat';
import { ChatPanel } from '@atlaskit/navigation-system/layout/chat-panel';
import { Main } from '@atlaskit/navigation-system/layout/main';
import { PanelSplitter } from '@atlaskit/navigation-system/layout/panel-splitter';
import { Root } from '@atlaskit/navigation-system/layout/root';
import {
	TopNav,
	TopNavEnd,
	TopNavMiddle,
	TopNavStart,
} from '@atlaskit/navigation-system/layout/top-nav';
import { TopNavIconButton } from '@atlaskit/navigation-system/theming/top-nav-button';
import { Help } from '@atlaskit/navigation-system/top-nav-items/help';
import { Notifications } from '@atlaskit/navigation-system/top-nav-items/notifications';
import { Profile } from '@atlaskit/navigation-system/top-nav-items/profile';
import { ResponsiveTopNavButton } from '@atlaskit/navigation-system/top-nav-items/responsive-button';
import { Settings } from '@atlaskit/navigation-system/top-nav-items/settings';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { MenuListItem } from '@atlaskit/side-nav-items/menu-list-item';

export function AskRovoExample({
	startItems,
	middleItems,
	children,
	chatContent,
}: {
	startItems: ReactNode;
	middleItems: ReactNode;
	children: ReactNode;
	chatContent: ReactNode;
}): React.JSX.Element {
	const [isChatOpen, setIsChatOpen] = useState(false);
	const chatId = useId();
	const triggerRef = useRef<HTMLButtonElement>(null);
	const closeRef = useRef<HTMLButtonElement>(null);
	const shouldRestoreFocus = useRef(false);

	useEffect(() => {
		if (isChatOpen) {
			// Focus a meaningful control in your chat UI when the trigger disappears.
			closeRef.current?.focus();
		} else if (shouldRestoreFocus.current) {
			triggerRef.current?.focus();
			shouldRestoreFocus.current = false;
		}
	}, [isChatOpen]);

	const closeChat = () => {
		// Side nav can also dismiss a chat overlay. Preserve focus if it has moved outside chat.
		shouldRestoreFocus.current =
			document.getElementById(chatId)?.contains(document.activeElement) ?? false;
		setIsChatOpen(false);
	};

	return (
		<Root>
			<TopNav>
				<TopNavStart sideNavToggleButton={null}>{startItems}</TopNavStart>
				<TopNavMiddle>{middleItems}</TopNavMiddle>
				<TopNavEnd
					persistentItems={
						isChatOpen ? null : (
							<Inline role="list" aria-label="Chat">
								<MenuListItem>
									<ResponsiveTopNavButton
										ref={triggerRef}
										iconButton={TopNavIconButton}
										icon={RovoChatIcon}
										label="Ask Rovo"
										onClick={() => setIsChatOpen(true)}
									/>
								</MenuListItem>
							</Inline>
						)
					}
				>
					<Notifications
						label="Notifications"
						badge={() => <Badge appearance="dangerBold">{3}</Badge>}
					/>
					<Help label="Help" />
					<Settings label="Settings" />
					<Profile label="Profile" />
				</TopNavEnd>
			</TopNav>
			<Main>{children}</Main>
			{isChatOpen && (
				<ChatPanel id={chatId} onClose={closeChat}>
					<PanelSplitter label="Resize chat" />
					<Button ref={closeRef} onClick={closeChat}>
						Close chat
					</Button>
					{chatContent}
				</ChatPanel>
			)}
		</Root>
	);
}

export default AskRovoExample;
