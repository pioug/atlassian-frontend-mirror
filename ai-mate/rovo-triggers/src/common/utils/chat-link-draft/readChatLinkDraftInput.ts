import type { ChatLinkDraftSurface } from '../../../types';
import { getRovoParams } from '../params/index';
import { ATL_ORIGIN_PARAM } from './atlOriginParam';

export type ChatLinkDraftFields = {
	prompt: string;
	surface?: ChatLinkDraftSurface;
	// The button URL's origin, as written. Only its shape has been checked.
	atlOrigin?: string;
};

// Keyed by the surface type, so a surface added to the type has to be added here to compile.
const SURFACES: Record<ChatLinkDraftSurface, true> = { sidebar: true, 'mini-modal': true };

const isSurface = (surface: unknown): surface is ChatLinkDraftSurface =>
	typeof surface === 'string' && Object.prototype.hasOwnProperty.call(SURFACES, surface);

// Chat drops a link param whose value is this text, so the link would open with no draft.
const DROPPED_PARAM_VALUE = 'undefined';

// An origin is URL-safe base64 of a short JSON object. Only that shape is checked here, so text
// of any other kind cannot ride along. The page that loads the link validates the content, with
// the origin tracing library this public package cannot depend on.
const ATL_ORIGIN_SHAPE = /^[A-Za-z0-9_-]{1,256}={0,2}$/;

// The first value, as the origin tracing library reads it.
const readAtlOrigin = (href: string): string | undefined => {
	const atlOrigin = new URL(href).searchParams.get(ATL_ORIGIN_PARAM);
	return atlOrigin !== null && ATL_ORIGIN_SHAPE.test(atlOrigin) ? atlOrigin : undefined;
};

// A prompt with an unpaired surrogate cannot be written into a link.
const canBeEncoded = (prompt: string): boolean => {
	try {
		encodeURIComponent(prompt);
		return true;
	} catch {
		return false;
	}
};

const toFields = (prompt: unknown, surface: unknown): ChatLinkDraftFields | undefined => {
	if (
		typeof prompt !== 'string' ||
		prompt.trim().length === 0 ||
		prompt === DROPPED_PARAM_VALUE ||
		!canBeEncoded(prompt)
	) {
		return undefined;
	}
	// An unknown surface is ignored, as an unknown link value is, and Chat opens in its default.
	return isSurface(surface) ? { prompt, surface } : { prompt };
};

const readUrl = (url: unknown): ChatLinkDraftFields | undefined => {
	if (typeof url !== 'string') {
		return undefined;
	}
	let href: string;
	try {
		// A button URL can be relative to the page it sits on. The page's own query and fragment are
		// left out of the base, so a URL without a query cannot pick up a launch the page was opened
		// with.
		const { origin, pathname } = window.location;
		href = new URL(url, `${origin}${pathname}`).href;
	} catch {
		return undefined;
	}
	// The reader a direct link goes through, so decoding and repeated keys resolve the same way.
	const params: { pathway?: unknown; prompt?: unknown; surface?: unknown } = getRovoParams(href);
	const fields = params.pathway === 'chat' ? toFields(params.prompt, params.surface) : undefined;
	const atlOrigin = readAtlOrigin(href);
	return fields && atlOrigin !== undefined ? { ...fields, atlOrigin } : fields;
};

/**
 * Reduces helper input to the link fields Chat acts on, or undefined when it is not a usable chat
 * link. Only the query of a URL is read: nothing here or downstream navigates to it. Both the
 * helper and Chat call this on the original input, so neither trusts the other's reading.
 */
export const readChatLinkDraftInput = (input: unknown): ChatLinkDraftFields | undefined => {
	if (typeof input !== 'object' || input === null) {
		return undefined;
	}
	if ('url' in input) {
		return readUrl(input.url);
	}
	const { prompt, surface }: { prompt?: unknown; surface?: unknown } = input;
	return toFields(prompt, surface);
};
