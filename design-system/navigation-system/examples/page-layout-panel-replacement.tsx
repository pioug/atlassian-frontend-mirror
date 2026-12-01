import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import { Main } from '@atlaskit/navigation-system/layout/main';
import { Panel } from '@atlaskit/navigation-system/layout/panel';
import { Root } from '@atlaskit/navigation-system/layout/root';

/**
 * Independent panel hosts mirror products that replace a preview with a global sidebar.
 */
export default function PanelReplacementExample(): JSX.Element {
	const [panel, setPanel] = useState<'preview' | 'chat'>('preview');
	return (
		<Root UNSAFE_dangerouslyHoistSlotSizes>
			<Main testId="replacement-main">
				<Button testId="replace-panel" onClick={() => setPanel('chat')}>
					Replace preview with chat
				</Button>
				<Button onClick={() => setPanel('preview')}>Open preview</Button>
			</Main>
			<ExitingPersistence>
				{panel === 'preview' && (
					<Panel testId="replacement-preview" defaultWidth={400}>
						Preview content
					</Panel>
				)}
			</ExitingPersistence>
			<ExitingPersistence>
				{panel === 'chat' && (
					<Panel testId="replacement-chat" defaultWidth={400}>
						Chat content
					</Panel>
				)}
			</ExitingPersistence>
		</Root>
	);
}
