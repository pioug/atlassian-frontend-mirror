import { snapshotInformational } from '@af/visual-regression';

import { CodeBlockRendererLayout } from './code-block.fixture.vr.ap';

snapshotInformational(CodeBlockRendererLayout, {
	selector: { byTestId: 'renderer-code-block' },
	description:
		'should render copy and wrap buttons on hover for a codeblock nested inside a layout',
	states: [{ state: 'hovered', selector: { byTestId: 'renderer-code-block' } }],
	variants: [
		{
			name: 'light mode',
			environment: {
				colorScheme: 'light',
			},
		},
	],
});
