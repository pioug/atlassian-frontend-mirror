import type { ComponentType } from 'react';

import { backgroundColor, doc, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const BackgroundColor: ComponentType = emailComponent(
	doc(p('before ', backgroundColor({ color: '#fedec8' })('highlighted text'), ' after')),
);
