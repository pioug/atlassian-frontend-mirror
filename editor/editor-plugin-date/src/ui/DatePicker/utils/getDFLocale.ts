// The namespace lookup below keeps every date-fns locale in the bundle, so this module must only be
// imported from the lazily loaded date picker.
// eslint-disable-next-line import/no-namespace
import * as locales from 'date-fns/locale';

/**
 * Get the corresponding date-fns locale for a given locale string. Ideally we could rely on Intl
 * but firefox does not support getting the first day of the week from it. We have to handle silly
 * use cases like 'nl-NL' where the language code is the same as the region code because someone
 * decided to format them in this non-standard way
 * @param localeString Locale string, eg. 'en-AU'
 * @returns Locale or undefined if not found
 * @example
 * getDFLocale('en-AU') // returns enAU locale
 */
export function getDFLocale(localeString: string): Locale | undefined {
	let dfLocaleString = localeString;
	const [lang, region] = localeString.split('-');
	if (region) {
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (lang.toLocaleLowerCase() === region.toLocaleLowerCase()) {
			// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
			dfLocaleString = lang;
		} else {
			dfLocaleString = `${lang}${region}`;
		}
	}

	return (locales as Record<string, Locale | undefined>)[dfLocaleString];
}
