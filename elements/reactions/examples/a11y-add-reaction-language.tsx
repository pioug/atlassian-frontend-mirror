import React, { useEffect } from 'react';

import { IntlProvider } from 'react-intl';

import { defaultAddReactionTooltip, Trigger } from '../src/components/Trigger';

export default function AddReactionLanguageExample(): React.JSX.Element {
	useEffect(() => {
		// The tooltip is portaled outside the trigger, so set the language on the document.
		const root = document.documentElement;
		const previousLanguage = root.getAttribute('lang');
		root.lang = 'fr';

		return () => {
			if (previousLanguage === null) {
				root.removeAttribute('lang');
			} else {
				root.lang = previousLanguage;
			}
		};
	}, []);

	// Omit French messages to reproduce the English fallback.
	return (
		<IntlProvider locale="fr">
			<Trigger tooltipContent={defaultAddReactionTooltip} />
		</IntlProvider>
	);
}
