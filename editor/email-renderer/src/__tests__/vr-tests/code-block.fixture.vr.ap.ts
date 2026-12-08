import type { ComponentType } from 'react';

import { codeBlock, doc, text } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const CodeBlock: ComponentType = emailComponent(
	doc(codeBlock({ language: 'javascript' })(text('function a() {\n    return 1;\n}'))),
);
