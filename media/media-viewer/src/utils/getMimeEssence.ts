export const getMimeEssence = (type: string): string =>
	(type.split(';')[0] ?? '').trim().toLowerCase();
