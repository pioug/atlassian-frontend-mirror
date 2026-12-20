import React, { type ReactNode, useCallback, useState } from 'react';

import { IntlProvider } from 'react-intl';

import { LocalePicker } from './locale-picker';
import { type Locale, locales } from './locales';

type Props = {
	children: ReactNode;
};

export const LocaleProvider = ({ children }: Props): React.JSX.Element => {
	const [locale, setLocale] = useState('en');
	const [messages, setMessages] = useState<{ [key: string]: string }>({});

	const onLocaleChange = useCallback(
		(locale: Locale) => {
			// @ts-expect-error - TS2345 - Argument of type 'LocaleMessages | undefined' is not assignable to parameter of type 'SetStateAction<{ [key: string]: string; }>'.
			setMessages(locales[locale]);
			setLocale(locale);
		},
		[setLocale, setMessages],
	);

	const formattedLocale = locale.replace('_', '-');

	return (
		<IntlProvider locale={formattedLocale} key={formattedLocale} messages={messages}>
			<LocalePicker
				currentLocale={locale}
				locales={Object.keys(locales).sort() as Locale[]}
				onChange={onLocaleChange}
			/>
			{children}
		</IntlProvider>
	);
};
