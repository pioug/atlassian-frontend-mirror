import type { ComponentType } from 'react';

import { doc, p, rule } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Rule: ComponentType = emailComponent(
	doc(p('Above the rule'), rule(), p('Below the rule')),
);
