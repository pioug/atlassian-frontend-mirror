import type { Style } from './interfaces';

export const serializeStyle = (style: Style): string => {
	return Object.keys(style).reduce((memo, key) => {
		if (style[key] === undefined) {
			return memo;
		}

		// Ignored via go/ees005
		// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
		const value = String(style[key]).replace(/"/gu, "'");
		return (memo += `${key}: ${value};`);
	}, '');
};
