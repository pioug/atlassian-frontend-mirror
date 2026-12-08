import type { ComponentType } from 'react';

import { bodiedExtension, doc, extension, inlineExtension, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

const attrs = (extensionKey: string) => ({ extensionType: 'com.example.macros', extensionKey });

export const Extensions: ComponentType = emailComponent(
	doc(
		extension(attrs('chart-macro')),
		bodiedExtension(attrs('bodied-macro'))(p('Hidden body')),
		p('Before ', inlineExtension(attrs('inline-macro'))(), ' after'),
	),
);
