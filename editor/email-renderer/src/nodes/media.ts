import { N30 } from '@atlaskit/adf-schema/colors';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { createTag } from '../create-tag';
import type { NodeSerializerOpts, MediaMetaDataContextItem } from '../interfaces';
import { getIconFromMediaType } from '../media-util';
import { serializeStyle } from '../serialize-style';
import { createContentId } from '../static';
import {
	createClassName,
	MEDIA_PREVIEW_IMAGE_WIDTH,
	MEDIA_PREVIEW_IMAGE_HEIGHT,
} from '../styles/util';

const className = createClassName('media');
const ICON_DIMENSION = 14;

export default function media(node: NodeSerializerOpts): string {
	const { context, attrs } = node;

	// We want to render external images even when metadata is not provided
	if (context?.renderExternalImages && attrs.type === 'external') {
		return renderImage(node, undefined);
	}

	// Without metadata, we render a generic lozenge
	if (
		!context ||
		!context.hydration ||
		!context.hydration.mediaMetaData ||
		!context.hydration.mediaMetaData[attrs.id]
	) {
		return renderLozenge();
	}

	const metadata = context.hydration.mediaMetaData[attrs.id];
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	switch (metadata.mediaType) {
		case 'image':
			return renderImage(node, metadata);
		case 'video':
		case 'doc':
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			return renderPreview(node, metadata);
		case 'audio':
		case 'unknown':
		default:
			return renderLozenge(metadata);
	}
}

const imageStyles = `
.${className}-wrapper {
  margin: 12px;
  text-align: center;
}
.${className}-img {
  max-width: 100%;
}
`;

const renderImage = ({ attrs, marks }: NodeSerializerOpts, metadata?: MediaMetaDataContextItem) => {
	let src;
	if (attrs.id) {
		// ID is defined, render image using CID:
		src = `cid:${attrs.id}`;
	} else if (attrs.url) {
		// url defined, user direct link image
		src = attrs.url;
	}
	if (src) {
		const borderMark = marks?.find((m) => m.type.name === 'border');
		const style = borderMark
			? serializeStyle({
					'border-color': borderMark.attrs.color,
					'border-width': `${borderMark.attrs.size}px`,
					'border-style': 'solid',
					'border-radius': `${borderMark.attrs.size * 2}px`,
				})
			: undefined;

		const img = createTag('img', {
			class: `${className}-img`,
			style,
			src,
			// Prefer the author's alt text, then the file name; an unnamed image is left decorative
			// rather than described with a value the reader cannot act on.
			alt: fg('platform_ally_emoji_fixes_various_2')
				? attrs.alt || metadata?.name || ''
				: undefined,
		});
		return createTag('div', { class: `${className}-wrapper` }, img);
	}
	// no id or url found, fall back to lozenge
	return renderLozenge(metadata);
};

const lozengeStyles = `
.${className}-lozenge-wrapper {
  margin: 8px 0;
}
.${className}-lozenge-icon {
  vertical-align: baseline;
}
.${className}-lozenge {
  line-height: 14px;
  display: inline-block;
  border-radius: 3px;
  -webkit-border-radius: 3px;
  -moz-border-radius: 3px;
}
.${className}-lozenge-text {
  overflow: hidden;
  display: inline-block;
}
`;

const renderLozenge = (metadata?: MediaMetaDataContextItem) => {
	const iconType = metadata ? getIconFromMediaType(metadata.mediaType) : 'genericAttachment';
	const text = metadata?.name || 'Attached file';
	const icon = createTag('img', {
		class: `${className}-lozenge-icon`,
		src: createContentId(iconType),
		width: `${ICON_DIMENSION}`,
		height: `${ICON_DIMENSION}`,
		// The file name is rendered beside the icon, so the icon is decorative.
		alt: fg('platform_ally_emoji_fixes_various_2') ? '' : undefined,
	});

	const iconTag = createTag('span', {}, icon);
	const textTag = createTag('span', { class: `${className}-lozenge-text` }, text);
	const lozenge = createTag('div', { class: `${className}-lozenge` }, iconTag + textTag);
	return createTag('div', { class: `${className}-lozenge-wrapper` }, lozenge);
};

const previewStyles = `
.${className}-preview-img-wrapper {
  width: ${MEDIA_PREVIEW_IMAGE_WIDTH}px;
}
.${className}-preview-img {
  width: ${MEDIA_PREVIEW_IMAGE_WIDTH}px;
  height: ${MEDIA_PREVIEW_IMAGE_HEIGHT}px;
  background-color: ${N30};
  display: block;
  object-fit: contain;
  border-radius: 3px;
  -webkit-border-radius: 3px;
  -moz-border-radius: 3px;
}
.${className}-preview-wrapper {
  margin: 8px 0px;
  padding: 0;
  display: table;
}
.${className}-preview-desc {
  margin-top: 3px;
  line-height: 14px;
  display: block;
}
.${className}-preview-text {
  text-overflow: ellipsis;
  width: ${MEDIA_PREVIEW_IMAGE_WIDTH - ICON_DIMENSION - 4}px;
  overflow: hidden;
  white-space: nowrap;
  display: inline-block;
}
.${className}-preview-wrapper .diff-image-container {
  display: inline-block;
  padding: 4px;
}
.${className}-preview-desc .diff-image-container {
  display: inline-block;
  padding: 0 4px;
}
`;

const renderPreview = (node: NodeSerializerOpts, metadata: MediaMetaDataContextItem) => {
	const previewImg = createTag('img', {
		class: `${className}-preview-img`,
		src: `cid:${node.attrs.id}`,
		// The description underneath names the file, so the preview is decorative.
		alt: fg('platform_ally_emoji_fixes_various_2') ? '' : undefined,
	});

	const iconType = getIconFromMediaType(metadata.mediaType);
	const icon = createTag('img', {
		class: `${className}-lozenge-icon`,
		src: createContentId(iconType),
		width: `${ICON_DIMENSION}`,
		height: `${ICON_DIMENSION}`,
		alt: fg('platform_ally_emoji_fixes_various_2') ? '' : undefined,
	});
	const iconTag = createTag('span', { class: `${className}-preview-img-wrapper` }, icon);
	const textTag = createTag(
		'span',
		{ class: `${className}-preview-text` },
		metadata.name || 'Attached file',
	);
	const description = createTag('div', { class: `${className}-preview-desc` }, iconTag + textTag);

	return createTag('div', { class: `${className}-preview-wrapper` }, previewImg + description);
};

export const styles: string = `
${imageStyles}
${lozengeStyles}
${previewStyles}
`;
