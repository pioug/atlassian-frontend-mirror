import React from 'react';

import { unwrapCompiled } from '../../../../utils/compiled-wrapper';
import { default as TitleBlock } from '../blocks/title-block';

/** Returns the original TitleBlock from a direct child or a Compiled wrapper. */
export const getFlexibleUiBlock = (node: React.ReactNode): React.ReactNode | undefined => {
	const target = unwrapCompiled(node);
	return React.isValidElement(target) && target.type === TitleBlock ? target : undefined;
};
