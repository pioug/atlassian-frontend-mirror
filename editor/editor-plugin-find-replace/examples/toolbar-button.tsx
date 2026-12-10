import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import FindReplaceToolbarButton from '../src/ui/FindReplaceToolbarButton';

const noop = (): undefined => undefined;

export default function ToolbarButtonExample(): React.JSX.Element {
	const [isActive, setActive] = useState(false);

	return (
		<IntlProvider locale="en">
			<dialog
				ref={(dialog) => {
					if (dialog && !dialog.open) {
						dialog.showModal();
					}
				}}
			>
				<input aria-label="Editor" />
				<FindReplaceToolbarButton
					findText=""
					replaceText=""
					index={0}
					numMatches={0}
					isActive={isActive}
					shouldFocus
					shouldMatchCase
					takeFullWidth={false}
					onActivate={() => setActive(true)}
					onCancel={() => setActive(false)}
					onToggleMatchCase={noop}
					onFind={noop}
					onFindBlur={noop}
					onFindNext={noop}
					onFindPrev={noop}
					onReplace={noop}
					onReplaceAll={noop}
				/>
			</dialog>
		</IntlProvider>
	);
}
