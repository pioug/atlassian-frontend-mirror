import type { ComponentType } from 'react';

import { bulletList, doc, listItem, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const BulletList: ComponentType = emailComponent(
	doc(
		bulletList(
			listItem([p('Bullet one')]),
			listItem([p('Bullet two'), bulletList(listItem([p('Nested bullet')]))]),
		),
	),
);
