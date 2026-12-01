import React, { type ReactNode } from 'react';

import { Banner } from '@atlaskit/navigation-system/layout/banner';
import { ChatPanel } from '@atlaskit/navigation-system/layout/chat-panel';
import { Main } from '@atlaskit/navigation-system/layout/main';
import { PanelLayout } from '@atlaskit/navigation-system/layout/panel-layout';
import { PanelSplitter } from '@atlaskit/navigation-system/layout/panel-splitter';
import { Root } from '@atlaskit/navigation-system/layout/root';
import {
	SideNav,
	SideNavBody,
	SideNavFooter,
	SideNavHeader,
	SideNavPanelSplitter,
	SideNavToggleButton,
} from '@atlaskit/navigation-system/layout/side-nav';
import {
	TopNav,
	TopNavEnd,
	TopNavMiddle,
	TopNavStart,
} from '@atlaskit/navigation-system/layout/top-nav';

export function LayoutCompositionExample({
	banner,
	startItems,
	middleItems,
	endItems,
	sideNavHeader,
	sideNavContent,
	sideNavFooter,
	children,
	panel,
	chat,
	isPanelOpen,
	isChatOpen,
	onChatClose,
}: {
	banner: ReactNode;
	startItems: ReactNode;
	middleItems: ReactNode;
	endItems: ReactNode;
	sideNavHeader: ReactNode;
	sideNavContent: ReactNode;
	sideNavFooter: ReactNode;
	children: ReactNode;
	panel: ReactNode;
	chat: ReactNode;
	isPanelOpen: boolean;
	isChatOpen: boolean;
	onChatClose: () => void;
}): React.JSX.Element {
	return (
		<Root isSideNavShortcutEnabled>
			<Banner>{banner}</Banner>
			<TopNav>
				<TopNavStart
					sideNavToggleButton={
						<SideNavToggleButton collapseLabel="Collapse sidebar" expandLabel="Expand sidebar" />
					}
				>
					{startItems}
				</TopNavStart>
				<TopNavMiddle>{middleItems}</TopNavMiddle>
				<TopNavEnd>{endItems}</TopNavEnd>
			</TopNav>
			<SideNav>
				<SideNavHeader>{sideNavHeader}</SideNavHeader>
				<SideNavBody>{sideNavContent}</SideNavBody>
				<SideNavFooter>{sideNavFooter}</SideNavFooter>
				<SideNavPanelSplitter label="Resize sidebar" />
			</SideNav>
			<Main>
				<PanelLayout
					panel={panel}
					isPanelOpen={isPanelOpen}
					panelLabel="Project details"
					resizeLabel="Resize project details"
				>
					{children}
				</PanelLayout>
			</Main>
			{isChatOpen && (
				<ChatPanel onClose={onChatClose}>
					<PanelSplitter label="Resize chat" />
					{chat}
				</ChatPanel>
			)}
		</Root>
	);
}

export default LayoutCompositionExample;
