import React from 'react';

import { IntlProvider } from 'react-intl';

import { DevTools } from '@af/editor-examples-helpers/utils/DevTools';
import { KitchenSink } from '@af/editor-examples-helpers/utils/kitchen-sink';
import { addGlobalEventEmitterListeners } from '@atlaskit/media-test-helpers/globalEventEmitterListeners';

import enMessages from '../src/i18n/en';
import EditorContext from '../src/ui/EditorContext';
import WithEditorActions from '../src/ui/WithEditorActions';

addGlobalEventEmitterListeners();

// The sample lives in editor-core, which does not export it, so the example adds it to the picker.
const extraDocOptions = [
	{
		label: 'With custom panels',
		value: () =>
			import('../example-helpers/example-doc-with-custom-panels').then(({ exampleDocument }) => ({
				default: exampleDocument,
			})),
	},
];

const getProperLanguageKey = (locale: string) => locale.replace('_', '-');

export default function KitchenSinkExample(): React.JSX.Element {
	const [locale, setLocale] = React.useState<string>('en');
	const [messages, setMessages] = React.useState<any>(enMessages);
	//console.log('KitchenSinkExample', locale);

	return (
		<IntlProvider locale={getProperLanguageKey(locale)} messages={messages}>
			<EditorContext>
				<WithEditorActions
					render={(actions) => (
						<React.Fragment>
							<DevTools editorView={actions._privateGetEditorView()} />
							<KitchenSink
								actions={actions}
								extraDocOptions={extraDocOptions}
								locale={locale}
								setLocale={setLocale}
								setMessages={setMessages}
							/>
						</React.Fragment>
					)}
				/>
			</EditorContext>
		</IntlProvider>
	);
}
