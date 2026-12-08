import type { ComponentType } from 'react';

import { doc, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Paragraphs: ComponentType = emailComponent(
	doc(p('First paragraph'), p('Second paragraph'), p(), p('Paragraph after an empty paragraph')),
);
