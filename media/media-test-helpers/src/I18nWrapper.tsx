import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { cssMap } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import defaultLocales from '@atlaskit/locale/default-locales';
import LocaleSelect, { type Locale } from '@atlaskit/locale/LocaleSelect';
import { locales } from '@atlaskit/media-ui/locales';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { token } from '@atlaskit/tokens';

function getMessages(localeValue: string) {
	const lang = localeValue.substring(0, 2);
	const langWithRegion = localeValue.replace('-', '_');
	return locales[langWithRegion] || locales[lang];
}

const findLocale = (initialLocale: string | undefined) =>
	defaultLocales.find((locale) => locale.value === initialLocale) ||
	(initialLocale && defaultLocales.find((locale) => locale.value.includes(initialLocale)));

export interface I18NWrapperState {
	locale: Locale;
}

export interface I18NWrapperProps {
	children: React.ReactNode;
	initialLocale?: string;
	/** More example controls, shown in the same row as the language picker */
	controls?: React.ReactNode;
}

const defaultLocale = defaultLocales[0];

export const I18NWrapper = ({
	children,
	initialLocale,
	controls,
}: I18NWrapperProps): React.JSX.Element => {
	// @ts-expect-error - TS2345 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
	const [locale, setLocale] = useState<Locale>(findLocale(initialLocale) || defaultLocale);

	const lang = locale.value;
	const messages = getMessages(locale.value);
	const localeBox = (
		<Box xcss={localeBoxStyles.root}>
			<Label htmlFor="media-locale-select">Language</Label>
			<LocaleSelect id="media-locale-select" onLocaleChange={setLocale} defaultLocale={locale} />
		</Box>
	);
	return (
		<>
			{controls ? (
				<Inline space="space.300" alignBlock="center">
					{localeBox}
					{controls}
				</Inline>
			) : (
				localeBox
			)}
			<IntlProvider
				locale={lang}
				messages={messages}
				// We need to add this key to force a re-render and refresh translations
				// when selected language has changed
				key={locale.value}
			>
				<>{children}</>
			</IntlProvider>
		</>
	);
};

const localeBoxStyles = cssMap({
	root: { marginBottom: token('space.150'), marginTop: token('space.150') },
});
