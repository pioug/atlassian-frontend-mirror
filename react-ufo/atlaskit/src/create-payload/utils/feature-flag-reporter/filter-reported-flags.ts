import type { FeatureFlagReportOption } from '../../../config';

/**
 * The flags a `featureFlagReporter` option reports: all of them for `true` or no option, none
 * (`undefined`) for `false`, and the ones a filter returns `true` for. A filter that throws keeps
 * the flag, as no filter would, so a broken filter can't drop data or break the payload.
 */
export function filterReportedFlags<Detail>(
	flags: Record<string, Detail>,
	option: FeatureFlagReportOption<Detail> | undefined,
): Record<string, Detail> | undefined {
	if (option === undefined || option === true) {
		return flags;
	}
	if (option === false) {
		return undefined;
	}
	const reported: Record<string, Detail> = {};
	for (const name of Object.keys(flags)) {
		let isReported = true;
		try {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			isReported = Boolean(option(name, flags[name]));
		} catch {
			// Keep the flag.
		}
		if (isReported) {
			// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
			reported[name] = flags[name];
		}
	}
	return reported;
}
