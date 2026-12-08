import type { ComponentType } from 'react';

import { doc, hardBreak, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const HardBreak: ComponentType = emailComponent(
	doc(p('Line one', hardBreak(), 'Line two'), p('Next paragraph')),
);
