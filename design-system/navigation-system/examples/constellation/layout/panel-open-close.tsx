import React, { type ReactNode, useEffect, useRef, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { PanelLayout } from '@atlaskit/navigation-system/layout/panel-layout';

// Render inside Main. PanelLayout stays mounted when the panel is closed.
export function PanelOpenCloseExample({
	children,
	panelContent,
}: {
	children: ReactNode;
	panelContent: ReactNode;
}): React.JSX.Element {
	const [isPanelOpen, setIsPanelOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const closeRef = useRef<HTMLButtonElement>(null);
	const shouldRestoreFocus = useRef(false);

	useEffect(() => {
		if (isPanelOpen) {
			closeRef.current?.focus();
		} else if (shouldRestoreFocus.current) {
			triggerRef.current?.focus();
			shouldRestoreFocus.current = false;
		}
	}, [isPanelOpen]);

	return (
		<PanelLayout
			isPanelOpen={isPanelOpen}
			panelLabel="Project details"
			resizeLabel="Resize project details"
			panel={
				<>
					<Button
						ref={closeRef}
						onClick={() => {
							shouldRestoreFocus.current = true;
							setIsPanelOpen(false);
						}}
					>
						Close project details
					</Button>
					{panelContent}
				</>
			}
		>
			<Button ref={triggerRef} isSelected={isPanelOpen} onClick={() => setIsPanelOpen(true)}>
				Open project details
			</Button>
			{children}
		</PanelLayout>
	);
}

export default PanelOpenCloseExample;
