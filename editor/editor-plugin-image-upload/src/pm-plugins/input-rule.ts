import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { FeatureFlags } from '@atlaskit/editor-common/types/feature-flags';
import { createRule } from '@atlaskit/editor-common/utils';
import type { Schema } from '@atlaskit/editor-prosemirror/model';
import { createPlugin } from '@atlaskit/prosemirror-input-rules/utils';

import { createExternalMediaNode } from '../ui/hooks/utils';

// eslint-disable-next-line require-unicode-regexp
const MARKDOWN_IMAGE_REGEX = /!\[(.*)\]\((\S+)\)$/;

export function inputRulePlugin(
	schema: Schema,
	featureFlags: FeatureFlags,
): SafePlugin | undefined {
	if (!schema.nodes.media || !schema.nodes.mediaSingle) {
		return;
	}

	// ![something](link) should convert to an image
	const imageRule = createRule(MARKDOWN_IMAGE_REGEX, (state, match, start, end) => {
		const { schema } = state;
		const attrs = {
			src: match[2],
			alt: match[1],
		};

		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		const node = createExternalMediaNode(attrs.src, schema);
		if (node) {
			return state.tr.replaceWith(start, end, node);
		}

		return null;
	});

	return new SafePlugin(createPlugin('image-upload', [imageRule]));
}

export default inputRulePlugin;
