import { N30 } from '@atlaskit/adf-schema/colors';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { applyMarks } from '../apply-marks';
import { createTag } from '../create-tag';
import type { MediaMetaDataContextItem, NodeSerializerOpts } from '../interfaces';
import { getIconFromMediaType } from '../media-util';
import { createContentId } from '../static';
import { createClassName, getInlineImageSizeFromParentNode } from '../styles/util';

const className = createClassName('mediaInline');

const ICON_DIMENSION = 14;

export const styles: string = `
.${className}-lozenge-wrapper {
  margin: 8px 0;
  border-radius: 3px;
  -webkit-border-radius: 3px;
  -moz-border-radius: 3px;
  padding: 0px 0.3em 0.3em  0.3em;
  line-height: 24px;
  background-color: ${N30};
}
.${className}-lozenge-icon {
  vertical-align: middle;
}
.${className}-lozenge {
  line-height: 24px;
  display: inline-block;
  border-radius: 3px;
  -webkit-border-radius: 3px;
  -moz-border-radius: 3px;
}
.${className}-lozenge-text {
  overflow: hidden;
  display: inline-block;
  margin-left: 4px;
  vertical-align: middle;
}
.${className}-inline-image-wrapper {
  display: inline-flex;
  overflow: hidden;
  max-width: 100%;
  align-items: center;
  background-color: ${N30};
}
`;

export default function mediaInline(node: NodeSerializerOpts): string {
	const { context, attrs } = node;
	const metadata = context?.hydration?.mediaMetaData?.[attrs.id];

	if (attrs.type === 'image') {
		return renderInlineImage(node, metadata);
	}

	return renderLozenge(metadata);
}

/**
 *
 * @param node The mediaInline node with type 'image'
 * @param metadata Hydrated metadata that describes the file, it is only used to pass through to renderLozenge if file id cannot be found.
 * @returns html string that renders inline image
 */
const renderInlineImage = (node: NodeSerializerOpts, metadata?: MediaMetaDataContextItem) => {
	const { width, height, id, alt } = node.attrs;

	if (!id) {
		return renderLozenge(metadata);
	}

	const { size, shift } = getInlineImageSizeFromParentNode(node);

	const aspectRatio = width && height ? width / height : undefined;
	const calculatedWidth = !width || !aspectRatio ? size : Math.round(aspectRatio * size);

	const image = createTag('img', {
		src: `cid:${id}`,
		width: calculatedWidth,
		height: size,
		// Without the fix an image with no author alt text carries no alt attribute at all. Prefer
		// the author's text, then the file name, and fall back to decorative.
		...(fg('platform_ally_emoji_fixes_various_2')
			? { alt: alt || metadata?.name || '' }
			: alt && { alt }),
	});
	const inlineImageWrapper = createTag(
		'span',
		{
			class: `${className}-inline-image-wrapper`,
			style: `height: ${size}px; width: ${calculatedWidth}px; transform: translateY(${shift}px);`,
		},
		image,
	);

	return applyMarks(node.marks, inlineImageWrapper);
};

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
	const lozenge = createTag('span', { class: `${className}-lozenge` }, iconTag + textTag);
	return createTag('span', { class: `${className}-lozenge-wrapper` }, lozenge);
};
