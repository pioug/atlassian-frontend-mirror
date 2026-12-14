import React from 'react';

import { default as TitleBlock } from '../view/FlexibleCard/components/blocks/title-block';
import { unwrapCompiled } from './compiled-wrapper';

export const isFlexibleUiTitleBlock = (node: React.ReactNode): boolean => {
	const target = unwrapCompiled(node);
	return React.isValidElement(target) && target.type === TitleBlock;
};
