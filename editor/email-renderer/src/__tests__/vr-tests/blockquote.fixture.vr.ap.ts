import type { ComponentType } from 'react';

import { blockQuote, doc, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const BlockQuote: ComponentType = emailComponent(
	doc(p('Above the quote'), blockQuote(p('Quoted text')), p('Below the quote')),
);
