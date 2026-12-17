export const withNavigationId = (
	url: string,
	param: string,
	navigationId: string,
	baseUrl?: string,
): { navigationId: string; url: string } => {
	const destination = new URL(url, baseUrl);
	destination.searchParams.set(param, navigationId);
	return { navigationId, url: destination.href };
};
