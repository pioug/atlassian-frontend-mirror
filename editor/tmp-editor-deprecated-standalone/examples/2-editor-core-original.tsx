import React from 'react';

import { IntlProvider } from 'react-intl';

import Editor from '@atlaskit/editor-core/editor';

import { legacyEditorProps } from './utils/legacy-editor-props';

/**
 * The legacy `Editor` imported straight from editor-core, with the same props as the
 * `legacy-editor` example. Browser tests use it as the reference this package must match.
 */
export default function EditorCoreOriginalExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			{/* eslint-disable-next-line react/jsx-props-no-spreading -- Shared with the legacy-editor example */}
			<Editor {...legacyEditorProps} />
		</IntlProvider>
	);
}
