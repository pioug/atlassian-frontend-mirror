import type { ComponentProps } from 'react';

import type Editor from '../../src/entry-points/editor';

/**
 * The props both examples render with, so the wrapper and the editor-core original can be
 * compared like for like. Nothing here needs a provider or a network request.
 */
export const legacyEditorProps: ComponentProps<typeof Editor> = {
	appearance: 'full-page',
	allowTables: true,
	allowPanel: true,
	allowRule: true,
	allowExpand: true,
	allowTextColor: true,
	allowStatus: true,
	allowDate: true,
	allowLayouts: true,
	defaultValue: {
		version: 1,
		type: 'doc',
		content: [
			{
				type: 'heading',
				attrs: { level: 1 },
				content: [{ type: 'text', text: 'Legacy Editor' }],
			},
			{
				type: 'paragraph',
				content: [{ type: 'text', text: 'Rendered by the deprecated Editor component.' }],
			},
		],
	},
};
