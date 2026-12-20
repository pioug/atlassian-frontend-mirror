import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import type { Context } from '../../interfaces';
import { LINK_TEXT_REGEXP } from '../tokenize/link-text';

const WRAPPING_QUOTES_REGEX = /^"(.+)"$/u;

const defaultWidth = 200;
const defaultHeight = 183;

const clamp = (input: number, lower: number, upper: number) => {
	if (upper !== undefined) {
		input = input <= upper ? input : upper;
	}
	if (lower !== undefined) {
		input = input >= lower ? input : lower;
	}
	return input;
};

export default function getMediaSingleNodeView(
	schema: Schema,
	filename: string,
	attrs: { [key: string]: string },
	context: Context = {},
): PMNode {
	const { media, mediaSingle } = schema.nodes;
	const { link } = schema.marks;
	const mediaMarks = [];

	let mediaNodeAttrs: { alt?: string; height?: number; width?: number } = {};
	if (context?.defaults?.media?.width !== null) {
		mediaNodeAttrs.width = context?.defaults?.media?.width ?? defaultWidth;
	}
	if (context?.defaults?.media?.height !== null) {
		mediaNodeAttrs.height = context?.defaults?.media?.height ?? defaultHeight;
	}

	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const mediaSingleAttrs: any = { layout: 'center' };

	if (attrs.width && attrs.width.endsWith('%')) {
		const parsed = parseInt(attrs.width, 10);
		if (!isNaN(parsed)) {
			mediaSingleAttrs.width = clamp(parsed, 0, 100);
		}
		mediaNodeAttrs = {};
	} else {
		if (attrs.width) {
			const parsed = parseInt(attrs.width, 10);
			if (!isNaN(parsed)) {
				mediaNodeAttrs.width = parsed;
			}
		}

		if (attrs.height) {
			const parsed = parseInt(attrs.height, 10);
			if (!isNaN(parsed)) {
				mediaNodeAttrs.height = parsed;
			}
		}
	}

	if (attrs.href) {
		const href = attrs.href.replace(WRAPPING_QUOTES_REGEX, '$1');
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		mediaMarks.push(link.create({ href }));
	}

	if (attrs.alt) {
		// strip wrapping quotes if they exist
		const altText = attrs.alt.replace(WRAPPING_QUOTES_REGEX, '$1');
		mediaNodeAttrs.alt = altText;
	}

	if (filename.match(LINK_TEXT_REGEXP)) {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const externalMediaNode = media.createChecked(
			{
				type: 'external',
				url: filename,
				...mediaNodeAttrs,
			},
			undefined,
			mediaMarks,
		);

		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		return mediaSingle.createChecked(mediaSingleAttrs, externalMediaNode);
	} else {
		// try to look up media ID from conversion context
		const id = context?.conversion?.mediaConversion?.[filename]?.transform ?? filename;
		// try to look up collection from media context
		const collection =
			context.hydration && context.hydration.media && context.hydration.media.targetCollectionId;
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const mediaNode = media.createChecked(
			{
				id,
				type: 'file',
				collection: collection || '',
				...mediaNodeAttrs,
			},
			undefined,
			mediaMarks,
		);

		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		return mediaSingle.createChecked(mediaSingleAttrs, mediaNode);
	}
}
