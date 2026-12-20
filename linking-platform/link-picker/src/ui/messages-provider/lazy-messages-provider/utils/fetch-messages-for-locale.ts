import type { I18NMessages } from '@atlaskit/intl-messages-provider/common/types';

import { locales } from '../../../../i18n';

export const fetchMessagesForLocale = async (locale: string): Promise<I18NMessages | undefined> => {
	try {
		const localeKey = locale.replace('-', '_');
		if (localeKey in locales) {
			// @ts-expect-error - TS2532 - Object is possibly 'undefined'. | TS2722 - Cannot invoke an object which is possibly 'undefined'.
			const messages = await locales[localeKey]();
			return messages.default;
		}
	} catch (e) {
		// ignore
	}

	try {
		const parentLocale = locale.split(/[-_]/)[0];
		// @ts-expect-error - TS18048 - 'parentLocale' is possibly 'undefined'.
		if (parentLocale in locales) {
			// @ts-expect-error - TS2538 - Type 'undefined' cannot be used as an index type.
			const messages = await locales[parentLocale]();
			return messages.default;
		}
	} catch (e) {
		// ignore
	}
};
