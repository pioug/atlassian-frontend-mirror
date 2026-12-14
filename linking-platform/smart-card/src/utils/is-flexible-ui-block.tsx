import React from 'react';

import ActionBlock from '../view/FlexibleCard/components/blocks/action-block';
import AIFooterBlock from '../view/FlexibleCard/components/blocks/ai-footer-block';
import Block from '../view/FlexibleCard/components/blocks/block';
import FooterBlock from '../view/FlexibleCard/components/blocks/footer-block';
import ResolvedHoverCardFooterBlock from '../view/FlexibleCard/components/blocks/hover-card-footer-block';
import MetadataBlock from '../view/FlexibleCard/components/blocks/metadata-block';
import PreviewBlock from '../view/FlexibleCard/components/blocks/preview-block';
import SnippetBlock from '../view/FlexibleCard/components/blocks/snippet-block';
import TitleBlock from '../view/FlexibleCard/components/blocks/title-block';
import { unwrapCompiled } from './compiled-wrapper';

const Blocks = {
	ActionBlock,
	AIFooterBlock,
	Block,
	FooterBlock,
	MetadataBlock,
	PreviewBlock,
	SnippetBlock,
	TitleBlock,
	ResolvedHoverCardFooterBlock,
};

export const isFlexibleUiBlock = (node: React.ReactNode): boolean => {
	const target = unwrapCompiled(node);
	return React.isValidElement(target) && Object.values(Blocks).some((type) => type === target.type);
};
