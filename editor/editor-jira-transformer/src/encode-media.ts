import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import type { ContextInfo, MediaContextInfo } from './index';

function addDataToNode(domNode: HTMLElement, mediaNode: PMNode, defaultDisplayType = 'thumbnail') {
	const { id, type, collection, __fileName, __displayType, width, height } = mediaNode.attrs;
	// Order of dataset matters in IE Edge, please keep the current order
	domNode.setAttribute('data-attachment-type', __displayType || defaultDisplayType);

	if (__fileName) {
		domNode.setAttribute('data-attachment-name', __fileName);
	}

	if (width) {
		domNode.setAttribute('data-width', width);
	}

	if (height) {
		domNode.setAttribute('data-height', height);
	}

	domNode.setAttribute('data-media-services-type', type);
	domNode.setAttribute('data-media-services-id', id);

	if (collection) {
		domNode.setAttribute('data-media-services-collection', collection);
	}
}

function buildURLWithContextInfo(fileId: string, contextInfo: ContextInfo) {
	const { clientId, baseUrl, token, collection } = contextInfo;
	return `${baseUrl}/file/${fileId}/image?token=${token}&client=${clientId}&collection=${collection}&width=200&height=200&mode=fit`;
}

function isImageMimeType(mimeType?: string) {
	return mimeType && mimeType.indexOf('image/') > -1;
}

/**
 * Encodes a media or mediaInline node as the HTML JIRA expects
 */
export function encodeMedia(
	doc: Document,
	mediaContextInfo: MediaContextInfo | undefined,
	node: PMNode,
): HTMLSpanElement {
	// span.image-wrap > a > jira-attachment-thumbnail > img[data-media-*] > content
	// span.no-br > a[data-media] > content
	const elem = doc.createElement('span');
	const a = doc.createElement('a');

	if (
		node.attrs.__displayType === 'file' ||
		!(node.attrs.__displayType || isImageMimeType(node.attrs.__fileMimeType))
	) {
		elem.setAttribute('class', 'nobr');
		addDataToNode(a, node, 'file');
		a.textContent = node.attrs.__fileName || '';
	} else {
		elem.setAttribute('class', 'image-wrap');

		const img = doc.createElement('img');
		img.setAttribute('alt', node.attrs.__fileName);
		// Newly uploaded items have collection
		if (node.attrs.collection && mediaContextInfo && mediaContextInfo.uploadContext) {
			img.setAttribute(
				'src',
				buildURLWithContextInfo(node.attrs.id, mediaContextInfo.uploadContext),
			);
		} else if (mediaContextInfo && mediaContextInfo.viewContext) {
			img.setAttribute('src', buildURLWithContextInfo(node.attrs.id, mediaContextInfo.viewContext));
		}
		addDataToNode(img, node);

		const jiraThumb = doc.createElement('jira-attachment-thumbnail');
		jiraThumb.appendChild(img);

		a.appendChild(jiraThumb);
	}

	elem.appendChild(a);
	return elem;
}
