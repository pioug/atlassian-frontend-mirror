import path, { type ParsedPath } from 'path';

export const getTransformVersion = (transform: ParsedPath): string => {
	let transformName = transform.base;
	if (transformName.startsWith('index.')) {
		const pathSegments = transform.dir.split(path.sep);
		// @ts-expect-error - TS2322: Indexed access may return undefined.
		transformName = pathSegments[pathSegments.length - 1];
	}

	// @ts-expect-error - TS2322: Indexed access may return undefined.
	return transformName.split('-')[0];
};
