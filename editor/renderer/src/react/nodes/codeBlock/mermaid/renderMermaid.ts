import mermaid from 'mermaid';

import { getDocument } from '@atlaskit/browser-apis';

/** Select the diagram palette that matches the surrounding page. */
export type MermaidThemeMode = 'light' | 'dark';

export const MAX_MERMAID_SOURCE_LENGTH = 50_000;

const PINNED_FONT_FAMILY =
	'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif';

// Lock directive-overridable config keys so untrusted %%{init: ...}%% blocks cannot inject CSS or re-enable HTML labels.
const SECURE_CONFIG_KEYS = [
	'secure',
	'securityLevel',
	'startOnLoad',
	'maxTextSize',
	'suppressErrorRendering',
	'maxEdges',
	'htmlLabels',
	'themeCSS',
	'fontFamily',
	'altFontFamily',
	'themeVariables',
	'dompurifyConfig',
];

const SVG_OPEN_TAG_PATTERN = /^<svg\b/iu;

let renderQueue: Promise<void> = Promise.resolve();
let renderCounter = 0;

const cleanupRenderContainer = (doc: Document, renderId: string): void => {
	doc.getElementById(renderId)?.remove();
	doc.getElementById(`d${renderId}`)?.remove();
};

const enqueueRender = <T>(task: () => Promise<T>): Promise<T> => {
	const result = renderQueue.then(task);
	// Return failures to the caller and keep the queue available for the next diagram.
	renderQueue = result.then(
		() => undefined,
		() => undefined,
	);
	return result;
};

/** Preserve Unicode labels when encoding the SVG for an image element. */
export const encodeSvgToDataUri = (svg: string): string => {
	const trimmed = svg.trim();
	if (!SVG_OPEN_TAG_PATTERN.test(trimmed)) {
		throw new Error('Mermaid did not produce a valid SVG element.');
	}
	const bytes = new TextEncoder().encode(trimmed);
	let binary = '';
	for (let i = 0; i < bytes.length; i += 1) {
		// @ts-expect-error - TS2345: noUncheckedIndexedAccess may make this indexed value undefined.
		binary += String.fromCharCode(bytes[i]);
	}
	return `data:image/svg+xml;base64,${btoa(binary)}`;
};

/** Serialize renders because Mermaid shares its configuration across diagrams. */
export const renderMermaidDataUri = async (
	source: string,
	themeMode: MermaidThemeMode,
): Promise<string> => {
	if (!source.trim()) {
		throw new Error('Mermaid diagram source is empty.');
	}
	if (source.length > MAX_MERMAID_SOURCE_LENGTH) {
		throw new Error(
			`Mermaid diagram exceeds maximum supported length of ${MAX_MERMAID_SOURCE_LENGTH} characters.`,
		);
	}

	const doc = getDocument();
	if (!doc) {
		throw new Error('Mermaid rendering requires a browser environment.');
	}

	return await enqueueRender(async () => {
		mermaid.initialize({
			startOnLoad: false,
			securityLevel: 'strict',
			secure: SECURE_CONFIG_KEYS,
			theme: themeMode === 'dark' ? 'dark' : 'default',
			fontFamily: PINNED_FONT_FAMILY,
			htmlLabels: false,
			flowchart: {
				htmlLabels: false,
				useMaxWidth: false,
			},
			sequence: {
				useMaxWidth: false,
			},
			state: {
				useMaxWidth: false,
			},
			suppressErrorRendering: true,
		});

		renderCounter += 1;
		const renderId = `atlaskit-renderer-mermaid-${renderCounter}`;
		try {
			const { svg } = await mermaid.render(renderId, source);
			return encodeSvgToDataUri(svg);
		} finally {
			cleanupRenderContainer(doc, renderId);
		}
	});
};

/** Keep pending work and generated IDs independent between tests. */
export const resetMermaidRendererForTesting = (): void => {
	renderQueue = Promise.resolve();
	renderCounter = 0;
};
