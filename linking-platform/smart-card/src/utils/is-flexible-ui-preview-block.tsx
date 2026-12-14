import React from 'react';

import { default as PreviewBlock } from '../view/FlexibleCard/components/blocks/preview-block';
import { unwrapCompiled } from './compiled-wrapper';

export const isFlexibleUiPreviewBlock = (node: React.ReactNode): boolean => {
	const target = unwrapCompiled(node);
	return React.isValidElement(target) && target.type === PreviewBlock;
};
