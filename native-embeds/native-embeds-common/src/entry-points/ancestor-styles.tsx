import React from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/no-global-styles, @atlaskit/ui-styling-standard/use-compiled -- Gate-off path only. Delete with native_embeds_static_ancestor_styles.
import { Global } from '@emotion/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import {
	nativeEmbedAlignmentCss,
	nativeEmbedAlignmentStyles,
	nativeEmbedInlineMauiWidthCss,
	nativeEmbedInlineMauiWidthStyles,
} from './native-embed-styles';

export type NativeEmbedAncestorStylesProps = {
	/**
	 * Installs the inline MAUI fill-width rules as well. Pass `true` only while the embed is an
	 * eligible unsized inline MAUI embed, so other embeds never load treatment-only CSS.
	 */
	shouldFillInlineWidth: boolean;
};

const StaticStyle = ({ cssText }: { cssText: string }) => (
	// React 18 escapes the text children of `<style>` in server HTML, which breaks `>` combinators.
	// `cssText` is a module constant built from static rules, never from user input.
	// eslint-disable-next-line react/no-danger, @atlaskit/ui-styling-standard/no-global-styles -- Native embed placement must style host wrappers that the embed does not own.
	<style dangerouslySetInnerHTML={{ __html: cssText }} />
);

/**
 * Injects the placement rules for the editor and renderer wrappers around a native embed. The host
 * owns those wrappers, so the rules cannot be scoped to the embed's own elements. With
 * `native_embeds_static_ancestor_styles` on, the rules render as static `<style>` elements, so
 * server HTML carries them for first paint without Emotion.
 */
export const NativeEmbedAncestorStyles = ({
	shouldFillInlineWidth,
}: NativeEmbedAncestorStylesProps): React.JSX.Element => {
	if (fg('native_embeds_static_ancestor_styles')) {
		return (
			<>
				<StaticStyle cssText={nativeEmbedAlignmentCss} />
				{shouldFillInlineWidth && <StaticStyle cssText={nativeEmbedInlineMauiWidthCss} />}
			</>
		);
	}

	return (
		<>
			<Global styles={nativeEmbedAlignmentStyles} />
			{shouldFillInlineWidth && <Global styles={nativeEmbedInlineMauiWidthStyles} />}
		</>
	);
};
