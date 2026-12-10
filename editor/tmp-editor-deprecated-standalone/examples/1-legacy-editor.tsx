import React from 'react';

import { IntlProvider } from 'react-intl';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import Editor from '../src/entry-points/editor';
import { legacyEditorProps } from './utils/legacy-editor-props';

/**
 * The legacy `Editor` from this package. The `platform_editor_standalone_use_copy` gate decides
 * whether it renders this package's copy or the editor-core original; the hidden marker reports
 * which, so browser tests can confirm the gate value they asked for is the one in effect.
 */
export default function LegacyEditorExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<span data-testid="standalone-implementation" hidden>
				{fg('platform_editor_standalone_use_copy') ? 'copy' : 'editor-core'}
			</span>
			{/* eslint-disable-next-line react/jsx-props-no-spreading -- Shared with the editor-core original example */}
			<Editor {...legacyEditorProps} />
		</IntlProvider>
	);
}
