import type { KeyValues, SecurityOptions } from './types';

export const buildUrl = (
	baseUrl: string,
	path: string = '',
	queryParams?: KeyValues,
	secOptions?: SecurityOptions,
): string => {
	const searchParam = new URLSearchParams(
		// For relative urls, the URL class requires base to be set. It's ignored if a url is not relative.
		// Since we only care about search params it is fine to have any base url here.
		new URL(baseUrl, 'https://BASE_FALLBACK').search || undefined,
	);
	// @ts-expect-error - TS2322 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
	baseUrl = baseUrl.split('?')[0];
	if (queryParams) {
		for (const key in queryParams) {
			if ({}.hasOwnProperty.call(queryParams, key)) {
				searchParam.append(key, queryParams[key]);
			}
		}
	}
	if (secOptions && secOptions.params) {
		for (const key in secOptions.params) {
			if ({}.hasOwnProperty.call(secOptions.params, key)) {
				const values = secOptions.params[key];
				if (Array.isArray(values)) {
					for (let i = 0; i < values.length; i++) {
						searchParam.append(key, values[i]);
					}
				} else {
					searchParam.append(key, values);
				}
			}
		}
	}
	let separator = '';
	if (path && baseUrl.substr(-1) !== '/' && !path.startsWith('/')) {
		separator = '/';
	}
	let params = searchParam.toString();
	if (params) {
		params = '?' + params;
	}

	return `${baseUrl}${separator}${path}${params}`;
};
