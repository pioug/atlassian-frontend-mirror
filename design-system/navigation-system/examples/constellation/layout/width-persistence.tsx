import React, { type ReactNode } from 'react';

import { ChatPanel } from '@atlaskit/navigation-system/layout/chat-panel';
import { Main } from '@atlaskit/navigation-system/layout/main';
import { PanelLayout } from '@atlaskit/navigation-system/layout/panel-layout';
import { PanelSplitter } from '@atlaskit/navigation-system/layout/panel-splitter';
import { Root } from '@atlaskit/navigation-system/layout/root';
import {
	SideNav,
	SideNavBody,
	SideNavPanelSplitter,
} from '@atlaskit/navigation-system/layout/side-nav';

type Area = 'side-nav' | 'panel' | 'chat';
type SavedWidths = Partial<Record<Area, number>>;

function readWidth(area: Area): number | undefined {
	try {
		const value = Number(window.localStorage.getItem(`navigation-width:${area}`));
		return Number.isFinite(value) && value > 0 ? value : undefined;
	} catch {
		// Storage may be unavailable. Leave the component's default width in place.
		return undefined;
	}
}

// Call in your client bootstrap before mounting the layout, not during server rendering.
export function readSavedWidths(): SavedWidths {
	return { 'side-nav': readWidth('side-nav'), panel: readWidth('panel'), chat: readWidth('chat') };
}

function saveWidth(area: Area, width: number): void {
	try {
		window.localStorage.setItem(`navigation-width:${area}`, String(width));
	} catch {
		// Resizing still works when persistent storage is unavailable.
	}
}

export function WidthPersistenceExample({
	savedWidths,
	children,
	navigation,
	panel,
	chat,
	isPanelOpen,
	isChatOpen,
	onChatClose,
}: {
	savedWidths: SavedWidths;
	children: ReactNode;
	navigation: ReactNode;
	panel: ReactNode;
	chat: ReactNode;
	isPanelOpen: boolean;
	isChatOpen: boolean;
	onChatClose: () => void;
}): React.JSX.Element {
	return (
		<Root>
			<SideNav defaultWidth={savedWidths['side-nav']}>
				<SideNavBody>{navigation}</SideNavBody>
				<SideNavPanelSplitter
					label="Resize sidebar"
					onResizeEnd={({ finalWidth }) => saveWidth('side-nav', finalWidth)}
				/>
			</SideNav>
			<Main>
				<PanelLayout
					panel={panel}
					isPanelOpen={isPanelOpen}
					defaultPanelWidth={savedWidths.panel}
					onResizeEnd={({ finalWidth }) => saveWidth('panel', finalWidth)}
					panelLabel="Project details"
					resizeLabel="Resize project details"
				>
					{children}
				</PanelLayout>
			</Main>
			{isChatOpen && (
				<ChatPanel defaultWidth={savedWidths.chat} onClose={onChatClose}>
					<PanelSplitter
						label="Resize chat"
						onResizeEnd={({ finalWidth }) => saveWidth('chat', finalWidth)}
					/>
					{chat}
				</ChatPanel>
			)}
		</Root>
	);
}

export default WidthPersistenceExample;
