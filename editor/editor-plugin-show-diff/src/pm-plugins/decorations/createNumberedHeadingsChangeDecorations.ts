import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { Decoration } from '@atlaskit/editor-prosemirror/view';

import type { DocumentChange } from '../../showDiffPluginType';
import { buildHeadingNumberChangeCSSVariables } from './colorSchemes/factory';
import type { DiffColorScheme } from './colorSchemes/types';
import { DecorationFamily, type HeadingNumberChangeDecorationSpec } from './decorationKeys';

/**
 * Read by editor-core's numbered headings styles, together with the numbered headings plugin's
 * `data-heading-number`, to colour the number.
 */
const HEADING_NUMBER_CHANGE_ATTRIBUTE = 'data-heading-number-change';

/**
 * One node decoration per heading, marking its number as added or removed. The numbered headings
 * plugin renders the numbers; these only colour them, so they work in either order.
 */
export const createNumberedHeadingsChangeDecorations = ({
	change,
	colors,
	doc,
}: {
	change: DocumentChange['action'];
	colors: DiffColorScheme;
	doc: PMNode;
}): Decoration[] => {
	const attrs = {
		[HEADING_NUMBER_CHANGE_ATTRIBUTE]: change,
		style: buildHeadingNumberChangeCSSVariables(colors, change),
	};
	const decorations: Decoration[] = [];

	doc.descendants((node, pos) => {
		if (node.type.name === 'heading') {
			const spec: HeadingNumberChangeDecorationSpec = {
				decorationFamily: DecorationFamily.headingNumberChange,
				key: `${DecorationFamily.headingNumberChange}-${pos}`,
			};
			decorations.push(Decoration.node(pos, pos + node.nodeSize, attrs, spec));
			return false;
		}
		// Textblocks and leaves can't contain headings.
		return !node.isTextblock && !node.isLeaf;
	});

	return decorations;
};
