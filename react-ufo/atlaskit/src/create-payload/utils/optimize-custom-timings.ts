import type { InteractionMetrics } from '../../common';
import type { OptimizedLabelStack } from '../common/types';

export function optimizeCustomTimings(
	customTimings: InteractionMetrics['customTimings'],
	interactionStart: number,
): {
	labelStack: OptimizedLabelStack;
	startTime: number;
	endTime: number;
}[] {
	return customTimings.reduce(
		(result, item) => {
			Object.keys(item.data).forEach((key) => {
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				if (item.data[key].startTime >= interactionStart) {
					result.push({
						labelStack: [{ n: key }],
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						startTime: Math.round(item.data[key].startTime),
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						endTime: Math.round(item.data[key].endTime),
					});
				}
			});

			return result;
		},
		[] as {
			labelStack: OptimizedLabelStack;
			startTime: number;
			endTime: number;
		}[],
	);
}
