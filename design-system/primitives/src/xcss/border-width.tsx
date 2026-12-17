/**
 * THIS FILE WAS CREATED VIA CODEGEN DO NOT MODIFY {@see http://go/af-codegen}
 * @codegen <<SignedSource::77c70043463f054001adef60d39bbc81>>
 * @codegenCommand afm workspace @atlaskit/primitives codegen-styles
 * @codegenDependency ../../../tokens/src/artifacts/tokens-raw/atlassian-shape.tsx <<SignedSource::1dd32309ee5802bafeb6486e9b0d1726>>
 */
import { token } from '@atlaskit/tokens';

export const borderWidthMap: {
	'border.width': 'var(--ds-border-width)';
	'border.width.dropindicator': 'var(--ds-border-width-dropindicator)';
	'border.width.selected': 'var(--ds-border-width-selected)';
	'border.width.focused': 'var(--ds-border-width-focused)';
} = {
	'border.width': token('border.width', '1px'),
	'border.width.dropindicator': token('border.width.dropindicator', '2px'),
	'border.width.selected': token('border.width.selected', '2px'),
	'border.width.focused': token('border.width.focused', '2px'),
};

export type BorderWidth = keyof typeof borderWidthMap;
