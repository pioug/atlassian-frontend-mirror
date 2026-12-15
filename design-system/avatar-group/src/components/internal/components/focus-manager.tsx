import React, { type FC, type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';

import { bind } from 'bind-event-listener';

import { type FocusableElement } from '../../types';
import handleFocus from '../utiles/handle-focus';
import { FocusManagerContext } from './focus-manager-context';

const FocusManager: FC<{ children: ReactNode }> = ({ children }) => {
	const menuItemRefs = useRef<FocusableElement[]>([]);
	const registerRef = useCallback((ref: FocusableElement) => {
		if (ref && !menuItemRefs.current.includes(ref)) {
			menuItemRefs.current.push(ref);
		}
	}, []);

	useEffect(() => {
		return bind(window, {
			type: 'keydown',
			listener: handleFocus(menuItemRefs.current),
		});
	}, []);

	const contextValue = useMemo(
		() => ({
			menuItemRefs: menuItemRefs.current,
			registerRef,
		}),
		[registerRef],
	);

	return (
		<FocusManagerContext.Provider value={contextValue}>{children}</FocusManagerContext.Provider>
	);
};

export default FocusManager;
