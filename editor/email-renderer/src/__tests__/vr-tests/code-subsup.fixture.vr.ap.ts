import type { ComponentType } from 'react';

import { code, doc, p, subsup } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const CodeAndSubSup: ComponentType = emailComponent(
	doc(
		p('Run ', code('yarn test')),
		p('H', subsup({ type: 'sub' })('2'), 'O x', subsup({ type: 'sup' })('3')),
	),
);
