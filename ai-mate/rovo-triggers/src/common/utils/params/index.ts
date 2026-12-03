import { fg } from '@atlaskit/platform-feature-flags/fg';

import {
	RESOURCE_ROUTER_PARAMS,
	ROVO_BOOLEAN_PARAMS,
	ROVO_PARAM_PREFIX,
	ROVO_VALID_PARAMS,
} from './constants';
import { type BaseRovoChatParams, type RovoChatParams, type ValidParam } from './types';

// URLSearchParams has already decoded the value once. A second decode keeps live links that were
// encoded twice working. Behind rovo_chat_params_single_decode, a value the second decode rejects,
// such as "50% off", is read as written instead of throwing.
const decodeRovoParamValue = (value: string): string => {
	try {
		return decodeURIComponent(value);
	} catch (error) {
		if (!fg('rovo_chat_params_single_decode')) {
			throw error;
		}
		return value;
	}
};

export const firstCharUpper = (str: string): string => str.charAt(0).toUpperCase() + str.slice(1);
export const firstCharLower = (str: string): string => str.charAt(0).toLowerCase() + str.slice(1);

const isValidURL = (url: string): boolean => {
	try {
		new URL(url);
		return true;
	} catch {
		return false;
	}
};

// For new style camelCase params
export const addPrefix = (param: ValidParam): string =>
	`${ROVO_PARAM_PREFIX}${firstCharUpper(param)}`;

export const removePrefix = (param: string): string => {
	return firstCharLower(param.replace(ROVO_PARAM_PREFIX, ''));
};

const getRovoParamName = (key: string | undefined): string | undefined =>
	key?.startsWith(ROVO_PARAM_PREFIX) ? removePrefix(key) : undefined;

// Behind `rovo_chat_strict_boolean_url_params`, boolean params are true only when the value is
// exactly `true`, and any other value is false. With the gate off, they stay raw strings.
const coerceBooleanParamsInPlace = (output: { [key: string]: unknown }): void => {
	const presentBooleanParams = ROVO_BOOLEAN_PARAMS.filter((param) => param in output);
	// Check the gate only when the URL carries a boolean param, so reads without one don't log
	// an exposure.
	if (presentBooleanParams.length === 0 || !fg('rovo_chat_strict_boolean_url_params')) {
		return;
	}
	presentBooleanParams.forEach((param) => {
		output[param] = output[param] === 'true';
	});
};

// Creates RovoChatParams from URLSearchParams
// Optionally filter to specific params
const processParams = (
	input: URLSearchParams | string,
	options: {
		filter?: Array<ValidParam>;
	} = { filter: [] },
): {
	processed: URLSearchParams;
	rovoParams: Partial<BaseRovoChatParams>;
	combinedQueryString: string;
} => {
	const output: { [key: string]: unknown } = {};
	const safeSearchParamsInput =
		typeof input === 'string'
			? isValidURL(input)
				? new URLSearchParams(new URL(input).search)
				: new URLSearchParams(input)
			: input;
	const processedInput = new URLSearchParams(safeSearchParamsInput);
	const extracted = new URLSearchParams();

	safeSearchParamsInput.forEach((value, key) => {
		const paramKey = getRovoParamName(key);
		if (paramKey === undefined) {
			return;
		}

		if (options?.filter?.length) {
			if (options.filter.includes(paramKey as ValidParam)) {
				output[paramKey] = decodeRovoParamValue(value);
				extracted.append(key, value);
			}
		} else {
			output[paramKey] = decodeRovoParamValue(value);
		}

		// Remove rovoParam from processed input
		processedInput.delete(key);
	});

	coerceBooleanParamsInPlace(output);

	const combinedQueryString = [processedInput, extracted]
		.map((params) => params.toString())
		.filter((part) => part.length > 0)
		.join('&');

	return {
		processed: processedInput,
		rovoParams: output,
		combinedQueryString,
	};
};

// Get all rovoChat params from a URL or the current window location if undefined
export const getRovoParams = (url?: string): RovoChatParams => {
	try {
		const search = url ? new URL(url).search : window.location.search;
		const q = new URLSearchParams(search);
		return processParams(q).rovoParams;
	} catch {
		return {};
	}
};

const getQueryPartName = (part: string): string | undefined =>
	// Supply the query delimiter so a literal leading '?' in a key remains part of its name.
	new URLSearchParams(`?${part}`).keys().next().value;

const getUrlConversationId = (search: string): string | undefined => {
	// Match the reader's last value across both spellings of the conversation ID.
	let value: string | undefined;
	for (const [key, paramValue] of new URLSearchParams(search)) {
		if (getRovoParamName(key) === 'conversationId') {
			value = paramValue;
		}
	}
	if (value === undefined) {
		return undefined;
	}

	try {
		return decodeRovoParamValue(value);
	} catch {
		// A malformed old ID must not prevent URL cleanup.
		return value;
	}
};

// Params that describe the URL's conversation and must not carry over to a different one.
const CONVERSATION_CONTEXT_PARAMS: readonly ValidParam[] = [
	'triggerOpen',
	'agentId',
	'rovoJourneyId',
];

// An opener can supply any of these for the new conversation. Unspecified inputs belong to the old launch.
const LAUNCH_INPUT_PARAMS: readonly ValidParam[] = [
	'prompt',
	'insertPrompt',
	'stagingAreaOpen',
	'messageIdSelectedForPreview',
	'invocationIdSelectedForPreview',
	'initiator',
	'promptLibraryOpen',
	'searchQuery',
];

/** Clear a consumed chat pathway, its conversation ID and all context bound to that ID. */
export const URL_CONVERSATION_PARAMS_TO_CLEAR: Readonly<RovoChatParams> = Object.freeze({
	conversationId: undefined,
	pathway: undefined,
	...Object.fromEntries(CONVERSATION_CONTEXT_PARAMS.map((param) => [param, undefined])),
});

// Changes the named Chat params, clearing old conversation context when its ID changes.
// Every untouched query part keeps its original encoding, and the hash is kept.
const getCurrentUrlWithRovoParams = (params: RovoChatParams): string => {
	const { pathname, search, hash } = window.location;
	const keysToReplace = new Set(Object.keys(params));
	if ('conversationId' in params) {
		const previousConversationId = getUrlConversationId(search);
		if (params.conversationId !== previousConversationId) {
			CONVERSATION_CONTEXT_PARAMS.forEach((param) => keysToReplace.add(param));
			// Removing a consumed ID during hydration can leave other inputs for their own consumers.
			if (params.conversationId !== undefined) {
				LAUNCH_INPUT_PARAMS.forEach((param) => keysToReplace.add(param));
			}
		}
	}

	const queryParts = (search ? search.slice(1).split('&') : []).filter((part) => {
		const name = getRovoParamName(getQueryPartName(part));
		return name === undefined || !keysToReplace.has(name);
	});

	const updatedRovoParams = encodeRovoParams(params);
	if (typeof updatedRovoParams === 'string' && updatedRovoParams.length > 0) {
		queryParts.push(updatedRovoParams);
	}

	const query = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

	return `${pathname}${query}${hash}`;
};

// Update the address bar without reloading the page
export const updatePageRovoParams = (
	params: RovoChatParams,
	{ historyMode = 'push' }: { historyMode?: 'push' | 'replace' } = {},
): void => {
	// A chat remount can consume its launch parameters while the host router is changing pages.
	// Clear the launch only on the history entry that still contains a consumed parameter.
	if (
		Object.values(params).every((value) => value === undefined) &&
		fg('rovo_chat_preserve_host_route_on_cleanup')
	) {
		const url = new URL(window.location.href);
		if (fg('rovo_chat_url_param_fixes')) {
			const updatedUrl = getCurrentUrlWithRovoParams(params);
			if (updatedUrl !== url.pathname + url.search + url.hash) {
				window.history.replaceState(window.history.state, '', updatedUrl);
			}
			return;
		}
		const clearedNames = Object.keys(params).map((key) => addPrefix(key as ValidParam));
		if (!clearedNames.some((name) => url.searchParams.has(name))) {
			return;
		}
		// Remove launch fields without re-encoding the host router's query.
		url.search = url.search
			.slice(1)
			.split('&')
			.filter((field) => {
				const [rawName] = field.split('=', 1);
				const name = new URLSearchParams(`name=${rawName}`).get('name') ?? '';
				// Preview callers use the default mode and consume one field at a time.
				const shouldClear =
					historyMode === 'replace'
						? name.startsWith(ROVO_PARAM_PREFIX)
						: clearedNames.includes(name);
				return !shouldClear;
			})
			.join('&');
		// Keep Back from reopening a consumed launch or preview.
		window.history.replaceState(window.history.state, '', url.href);
		return;
	}

	const fixesEnabled = fg('rovo_chat_url_param_fixes');
	const updatedUrl = fixesEnabled
		? getCurrentUrlWithRovoParams(params)
		: addRovoParamsToUrl(window.location.pathname, params);

	if (historyMode === 'replace') {
		window.history.replaceState(fixesEnabled ? window.history.state : {}, '', updatedUrl);
		return;
	}

	window.history.pushState({}, '', updatedUrl);
};

// Add any valid rovoChat params to a URL
export const addRovoParamsToUrl = (url: string, params: RovoChatParams): string => {
	const { processed, rovoParams } = processParams(url);
	const rovoParamsWithExisting = { ...rovoParams, ...params };

	const baseUrl = url.includes('?') ? url.split('?')[0] : url;
	const baseQuery = Array.from(processed).length ? `?${processed.toString()}&` : '?';

	const updatedRovoParamsString = encodeRovoParams(rovoParamsWithExisting);

	return `${baseUrl}${baseQuery}${updatedRovoParamsString}`;
};

export const encodeRovoParams = (
	params: RovoChatParams,
	encodeAsObject?: boolean,
): string | { [key: string]: string } => {
	if (encodeAsObject) {
		return Object.entries(params).reduce(
			(acc, [key, value]) => {
				acc[addPrefix(key as ValidParam)] = encodeURIComponent(value);

				return acc;
			},
			{} as { [key: string]: string },
		);
	}

	return Object.entries(params)
		.filter(([_, value]) => value !== undefined)
		.map(([key, value]) => {
			return `${addPrefix(key as ValidParam)}=${encodeURIComponent(value)}`;
		})
		.join('&');
};

export const assertOnlySpecificFieldsDefined = (
	params: RovoChatParams,
	fields: (keyof RovoChatParams)[],
): boolean => {
	return Object.entries(params).every(([key, value]) => {
		const field = fields.find((field) => field === key);

		if (field) {
			return value !== undefined;
		} else {
			return value === undefined;
		}
	});
};

/**
 * Returns the prefixed Rovo Chat URL param names.
 *
 * For react-resource-router, map the default list to `${param}?` entries to expose present
 * values on `match.query`. The legacy `resourceRouterQuery` option returns the original
 * predicates, which allow missing keys and reject the literal value `false`.
 */
export const getListOfRovoParams = ({
	resourceRouterQuery = false,
}: {
	resourceRouterQuery?: boolean | undefined;
} = {}): string[] => {
	if (resourceRouterQuery) {
		return RESOURCE_ROUTER_PARAMS.map((param) => `${addPrefix(param)}!=false`);
	}

	return ROVO_VALID_PARAMS.map(addPrefix);
};
