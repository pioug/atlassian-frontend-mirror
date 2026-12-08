import type { ComponentType } from 'react';

import { doc, em, p, strike, strong, underline } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const TextFormatting: ComponentType = emailComponent(
	doc(
		p(strong('bold'), ' ', em('italic'), ' ', strong(em('bold italic'))),
		p(underline('underlined'), ' ', strike('struck')),
	),
);
