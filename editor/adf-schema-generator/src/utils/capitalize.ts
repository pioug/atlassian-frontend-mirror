export const capitalize = <T extends string>(s: T) =>
	// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
	(s[0].toUpperCase() + s.slice(1)) as Capitalize<typeof s>;
