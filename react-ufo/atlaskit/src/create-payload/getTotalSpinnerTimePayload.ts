import type { InteractionMetrics } from '../common';
import type { PageVisibility, SpinnerInterval } from '../common/react-ufo-payload-schema';

const MAX_DIAGNOSTIC_BYTES = 2 * 1024;
const MAX_HOLD_NAME_LENGTH = 80;

function fitsDiagnosticBudget(intervals: SpinnerInterval[]): boolean {
	const json = JSON.stringify({ spinnerInfo: intervals });
	// Every UTF-16 code unit accounts for at least one UTF-8 byte.
	let bytes = json.length;
	for (const character of json) {
		if (bytes > MAX_DIAGNOSTIC_BYTES) {
			return false;
		}
		const firstUnit = character.charCodeAt(0);
		if (character.length === 2 || firstUnit >= 0x800) {
			bytes += 2;
		} else if (firstUnit >= 0x80) {
			bytes += 1;
		}
	}
	return bytes <= MAX_DIAGNOSTIC_BYTES;
}

export function getTotalSpinnerTimePayload(
	interaction: InteractionMetrics,
	pageVisibility: PageVisibility,
	includeDiagnostics: boolean,
): { 'metric:tst'?: number; spinnerInfo?: SpinnerInterval[] } {
	if (interaction.abortReason || interaction.errors.length > 0 || pageVisibility !== 'visible') {
		return {};
	}

	const { start, end } = interaction;
	const standardWindow = interaction.metricWindows?.standard ?? { start, end };
	if (
		![start, end, standardWindow.start, standardWindow.end].every(Number.isFinite) ||
		standardWindow.start < start ||
		standardWindow.end > end ||
		standardWindow.end < standardWindow.start
	) {
		return {};
	}

	const intervals: SpinnerInterval[] = [];
	for (const hold of interaction.holdInfo) {
		if (
			!hold.loadingState?.isVisualHold ||
			hold.ignoreOnSubmit ||
			!Number.isFinite(hold.start) ||
			!Number.isFinite(hold.end) ||
			hold.end <= hold.start
		) {
			continue;
		}
		const interval: SpinnerInterval = [
			hold.start - start,
			hold.end - start,
			hold.loadingState?.type ?? 'other',
		];
		if (includeDiagnostics && hold.name.length <= MAX_HOLD_NAME_LENGTH) {
			interval.push(hold.name);
		}
		intervals.push(interval);
	}

	intervals.sort(([firstStart], [secondStart]) => firstStart - secondStart);
	let total = 0;
	let coveredUntil = Number.NEGATIVE_INFINITY;
	for (const interval of intervals) {
		const [holdStart, holdEnd] = interval;
		total += Math.max(0, holdEnd - Math.max(holdStart, coveredUntil));
		coveredUntil = Math.max(coveredUntil, holdEnd);
		if (includeDiagnostics) {
			interval[0] = Math.round(holdStart * 1000) / 1000;
			interval[1] = Math.round(holdEnd * 1000) / 1000;
		}
	}

	const includeSpinnerInfo =
		includeDiagnostics && intervals.length > 0 && fitsDiagnosticBudget(intervals);

	return {
		// Whole milliseconds, rounded up; sub-microsecond float noise does not add one.
		'metric:tst': Math.ceil(Math.round(total * 1000) / 1000),
		...(includeSpinnerInfo ? { spinnerInfo: intervals } : {}),
	};
}
