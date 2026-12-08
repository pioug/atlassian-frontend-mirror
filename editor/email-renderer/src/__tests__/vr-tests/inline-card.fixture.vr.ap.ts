import type { ComponentType } from 'react';

import { doc, inlineCard, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const InlineCard: ComponentType = emailComponent(
	doc(p('See ', inlineCard({ url: 'https://example.com/inline' }), ' for details')),
);
