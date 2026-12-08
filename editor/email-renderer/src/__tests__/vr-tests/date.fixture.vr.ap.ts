import type { ComponentType } from 'react';

import { date, doc, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

// 19 December 2018, UTC
const timestamp = '1545220800000';

export const Dates: ComponentType = emailComponent(doc(p('Due ', date({ timestamp }))));
