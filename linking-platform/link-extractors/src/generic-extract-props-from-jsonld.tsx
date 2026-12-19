import type { ExtractOptions } from './types';

export function genericExtractPropsFromJSONLD<T>(options: ExtractOptions<T>): T {
	const { defaultExtractorFunction, extractorPrioritiesByType, extractorFunctionsByType, json } =
		options;

	if (json) {
		const type = json['@type'];

		if (type && Array.isArray(type)) {
			let highestPriority = 0;
			let highestPriorityExtractorFunction = defaultExtractorFunction;
			for (let t of type) {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				if (extractorPrioritiesByType[t] > highestPriority) {
					// @ts-expect-error - TS2322 - Type 'number | undefined' is not assignable to type 'number'.
					highestPriority = extractorPrioritiesByType[t];
					// @ts-expect-error - TS2322 - Type 'ExtractorFunction<T> | undefined' is not assignable to type 'ExtractorFunction<T>'.
					highestPriorityExtractorFunction = extractorFunctionsByType[t];
				}
			}
			return highestPriorityExtractorFunction(json);
		}

		if (type && extractorFunctionsByType[type]) {
			return extractorFunctionsByType[type](json);
		}
	}

	return defaultExtractorFunction(json);
}
