// The name a raw query part decodes to.
export const getQueryPartName = (part: string): string | undefined =>
	// Supply the query delimiter so a literal leading '?' in a key remains part of its name.
	new URLSearchParams(`?${part}`).keys().next().value;
