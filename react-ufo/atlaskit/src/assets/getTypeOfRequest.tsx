import type { ResourceEntry } from '../resource-timing/common/types';

// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export function getTypeOfRequest({ name, initiatorType: type }: ResourceEntry): string {
	let category = 'other';
	const urlWithoutQuery = name.split('?')[0];

	switch (type) {
		case 'script':
			category = 'js';
			break;
		case 'link':
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (urlWithoutQuery.endsWith('.css')) {
				category = 'css';
			}
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (urlWithoutQuery.endsWith('.js')) {
				category = 'js';
			}
			break;
		case 'img':
			category = 'image';
			break;
		case 'font':
			category = 'font';
			break;
		default:
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (urlWithoutQuery.endsWith('.js')) {
				category = 'js';
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			} else if (urlWithoutQuery.endsWith('.css')) {
				category = 'css';
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			} else if (urlWithoutQuery.match(/\.(woff|woff2|ttf|otf)$/)) {
				category = 'font';
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			} else if (urlWithoutQuery.match(/\.(png|jpg|jpeg|gif|svg)$/)) {
				category = 'image';
			}
			break;
	}
	return category;
}
