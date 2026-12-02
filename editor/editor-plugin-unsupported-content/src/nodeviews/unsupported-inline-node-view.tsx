import React from 'react';

import type { InlineNodeViewComponentProps } from '@atlaskit/editor-common/getInlineNodeViewProducer';
import UnsupportedInline from '@atlaskit/editor-common/UnsupportedInline';
import type { UnsupportedContentTooltipPayload } from '@atlaskit/editor-common/utils/unsupportedContent/types';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

export type Props = InlineNodeViewComponentProps & {
	children?: React.ReactNode;
	dispatchAnalyticsEvent?: (payload: UnsupportedContentTooltipPayload) => void;
	node?: PMNode;
};

export const UnsupportedInlineNodeView = (props: Props): React.JSX.Element => {
	// Ignored via go/ees005
	// eslint-disable-next-line react/jsx-props-no-spreading
	return <UnsupportedInline {...props} />;
};
