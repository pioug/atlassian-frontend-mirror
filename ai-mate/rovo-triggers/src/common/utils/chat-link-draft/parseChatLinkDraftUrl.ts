/** A button URL as the helper reads it, or undefined when it is not one. Nothing navigates to it. */
export const parseChatLinkDraftUrl = (url: unknown): URL | undefined => {
	if (typeof url !== 'string') {
		return undefined;
	}
	try {
		// A button URL can be relative to the page it sits on. The page's own query and fragment are
		// left out of the base, so a URL without a query cannot pick up a launch the page was opened
		// with.
		const { origin, pathname } = window.location;
		return new URL(url, `${origin}${pathname}`);
	} catch {
		return undefined;
	}
};
