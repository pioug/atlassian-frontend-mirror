import type { ComponentType } from 'react';

import { blockCard, doc, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const BlockCard: ComponentType = emailComponent(
	doc(p('Above the card'), blockCard({ url: 'https://example.com/block' })),
);
