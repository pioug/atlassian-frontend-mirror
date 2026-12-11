import { useMemo } from 'react';

import { createLocalizationProvider } from '@atlaskit/locale/localization-provider';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { WeekDay } from '../../types';

// eslint-disable-next-line @repo/internal/react/require-jsdoc
export default function useLocale({
	locale,
	weekStartDay,
}: {
	locale: string;
	weekStartDay?: WeekDay;
}): {
	dateLanguage: string | undefined;
	monthsLong: string[];
	daysShort: string[];
	daysLong: string[];
	weekStartDay: WeekDay;
} {
	const l10n = useMemo(() => createLocalizationProvider(locale), [locale]);
	const dateLanguage = useMemo(
		() =>
			fg('platform_dst_locale_weekday_labels')
				? new Intl.DateTimeFormat(locale.replace(/_/g, '-')).resolvedOptions().locale
				: undefined,
		[locale],
	);
	const resolvedWeekStartDay = useMemo(
		() => weekStartDay ?? l10n.getFirstDayOfWeek(),
		[l10n, weekStartDay],
	);

	const monthsLong = useMemo(() => l10n.getMonthsLong(), [l10n]);
	const daysShort = useMemo(
		() => l10n.getDaysShort(resolvedWeekStartDay),
		[l10n, resolvedWeekStartDay],
	);
	const daysLong = useMemo(
		() => l10n.getDaysLong(resolvedWeekStartDay),
		[l10n, resolvedWeekStartDay],
	);

	return {
		dateLanguage,
		monthsLong,
		daysShort,
		daysLong,
		weekStartDay: resolvedWeekStartDay,
	};
}
