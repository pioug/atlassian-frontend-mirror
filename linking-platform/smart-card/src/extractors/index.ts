export interface ExtractorFunction<T> {
	(json: any): T;
}

export interface ExtractOptions<T> {
	defaultExtractorFunction: ExtractorFunction<T>;
	extractorFunctionsByType: { [type: string]: ExtractorFunction<T> };
	extractorPrioritiesByType: { [type: string]: number };
	json: any;
}

export function genericExtractPropsFromJSONLD<T>(options: ExtractOptions<T>): T {
	const { defaultExtractorFunction, extractorPrioritiesByType, extractorFunctionsByType, json } =
		options;

	if (json) {
		const type = json['@type'];

		if (type && Array.isArray(type)) {
			let highestPriority = 0;
			let highestPriorityExtractorFunction = defaultExtractorFunction;
			for (let t of type) {
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				if (extractorPrioritiesByType[t] > highestPriority) {
					// @ts-expect-error - TS2322 - Type is not assignable.
					highestPriority = extractorPrioritiesByType[t];
					// @ts-expect-error - TS2322 - Type is not assignable.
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
