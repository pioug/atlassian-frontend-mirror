import React, { type PropsWithChildren, useState } from 'react';

import { ConnectAuthPromptContext } from './context';
import { createConnectAuthPromptStore } from './store';

export const ConnectAuthPromptProvider = ({ children }: PropsWithChildren): React.JSX.Element => {
	const [store] = useState(createConnectAuthPromptStore);

	return (
		<ConnectAuthPromptContext.Provider value={store}>{children}</ConnectAuthPromptContext.Provider>
	);
};
