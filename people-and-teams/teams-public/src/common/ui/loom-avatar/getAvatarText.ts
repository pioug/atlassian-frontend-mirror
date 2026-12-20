export const getAvatarText = (spaceName: string): string => {
	// @ts-expect-error - TS2532 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	return spaceName?.trim().length ? spaceName.trim()[0].toUpperCase() : '';
};
