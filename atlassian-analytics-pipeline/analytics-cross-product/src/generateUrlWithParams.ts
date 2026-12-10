export const URL_QUERY_PARAM_INTERACTION_SESSION = 'xpis';

export const generateUrlWithParams = (
	url: string,
	bridge: string,
	interactionSessionId: string,
	product: string,
	subProduct?: string,
): string => {
	const interactionSource = subProduct ? `${product}-${subProduct}` : product;

	const interactionSession = {
		bridge: bridge,
		id: interactionSessionId,
		source: interactionSource,
	};

	const paramValueEncoded = btoa(JSON.stringify(interactionSession));

	let partialUrl: 'protocol-relative' | 'relative' | undefined;
	let urlObj: URL;

	// If relative URL provided, add localhost as placeholder base, to be stripped later
	try {
		urlObj = new URL(url);
	} catch {
		urlObj = new URL(url, 'http://localhost/');
		// An authority resolves identically against both bases; a relative path inherits the base host.
		const comparisonUrl = new URL(url, 'http://localhost:1/');
		partialUrl = urlObj.host === comparisonUrl.host ? 'protocol-relative' : 'relative';
		if (partialUrl === 'protocol-relative' && !urlObj.port) {
			// HTTP drops an explicit :80 while HTTPS retains it; keep whichever parse retains a port.
			const httpsUrl = new URL(url, 'https://localhost/');
			if (httpsUrl.port) {
				urlObj = httpsUrl;
			}
		}
	}

	urlObj.searchParams.set(URL_QUERY_PARAM_INTERACTION_SESSION, paramValueEncoded);

	if (partialUrl === 'protocol-relative') {
		return urlObj.toString().slice(urlObj.protocol.length);
	}

	if (partialUrl === 'relative') {
		return urlObj.pathname + urlObj.search + urlObj.hash;
	}

	return urlObj.toString();
};
