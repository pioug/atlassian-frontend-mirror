import type { ComponentType } from 'react';

import { doc, p, textColor } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const TextColor: ComponentType = emailComponent(
	doc(p('before ', textColor({ color: '#ff5630' })('red text'), ' after')),
);
