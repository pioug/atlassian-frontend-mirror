import type { NodeSpec } from '@atlaskit/editor-prosemirror/model';

import type {
	BlockquoteNode,
	BlockquoteWithAttrsStage0Node,
} from '../../next-schema/generated/nodeTypes';
import {
	blockquote as blockquoteFactory,
	blockquoteLegacy as blockquoteLegacyFactory,
	blockquoteWithAttrsStage0 as blockquoteWithAttrsStage0Factory,
} from '../../next-schema/generated/nodeTypes';
import { uuid } from '../../utils/uuid';
import type { NodeSpecOptions } from '../createPMSpecFactory';
import type { BreakoutMarkDefinition } from '../marks';
import type { CodeBlockDefinition as CodeBlock } from './code-block';
import type { ExtensionDefinition as Extension } from './extension';
import type {
	HeadingDefinition as Heading,
	HeadingWithAlignmentDefinition as HeadingWithAlignment,
} from './heading';
import type { MediaGroupDefinition as MediaGroup } from './media-group';
import type { MediaSingleDefinition as MediaSingle } from './media-single';
import type {
	ParagraphDefinition as Paragraph,
	ParagraphWithAlignmentDefinition as ParagraphWithAlignment,
} from './paragraph';
import type {
	OrderedListDefinition as OrderedList,
	BulletListDefinition as BulletList,
} from './types/list';
import type { MarksObject } from './types/mark';

/**
 * @name blockquote_node
 */
export interface BlockQuoteDefinition {
	attrs?: {
		localId?: string;
	};
	/**
	 // eslint-disable-next-line eslint-plugin-jsdoc/check-tag-names
	 * @minItems 1
	 // eslint-disable-next-line eslint-plugin-jsdoc/check-tag-names
	 * @allowUnsupportedBlock true
	 */
	content: Array<
		Paragraph | OrderedList | BulletList | CodeBlock | MediaGroup | MediaSingle | Extension
	>;
	type: 'blockquote';
}

const nodeSpecOptions: NodeSpecOptions<BlockquoteNode> = {
	parseDOM: [{ tag: 'blockquote' }],
	toDOM() {
		return ['blockquote', 0];
	},
};

export const blockquote: NodeSpec = blockquoteLegacyFactory(nodeSpecOptions);

/**
 * @name extentedBlockquote
 * @description the block quote node with nested code block, media, and extension
 */
export const extendedBlockquote: NodeSpec = blockquoteFactory(nodeSpecOptions);

const nodeSpecOptionsWithLocalId: NodeSpecOptions<BlockquoteNode> = {
	parseDOM: [
		{
			tag: 'blockquote',
			getAttrs: () => {
				return {
					localId: uuid.generate(),
				};
			},
		},
	],
	toDOM(node) {
		return ['blockquote', { 'data-local-id': node?.attrs?.localId || undefined }, 0];
	},
};

export const extendedBlockquoteWithLocalId: NodeSpec = blockquoteFactory(
	nodeSpecOptionsWithLocalId,
);

export type BlockquoteStyle = 'block' | 'illustrative' | 'pull';
export type BlockquoteMarkStyle = 'classic' | 'unfilled' | 'playful';

export interface BlockquoteAttributes {
	backgroundColor?: string;
	localId?: string;
	markStyle?: BlockquoteMarkStyle;
	style?: BlockquoteStyle;
}

/**
 * @name blockquote_with_attrs_node
 */
export interface BlockquoteWithAttrsDefinition {
	attrs?: BlockquoteAttributes;
	/**
	 // eslint-disable-next-line eslint-plugin-jsdoc/check-tag-names
	 * @minItems 1
	 // eslint-disable-next-line eslint-plugin-jsdoc/check-tag-names
	 * @allowUnsupportedBlock true
	 */
	content: Array<
		| Paragraph
		| ParagraphWithAlignment
		| Heading
		| HeadingWithAlignment
		| OrderedList
		| BulletList
		| CodeBlock
		| MediaGroup
		| MediaSingle
		| Extension
	>;
	type: 'blockquote';
}

/**
 * @name blockquote_with_attrs_root_only_node
 */
export type BlockquoteWithAttrsRootOnlyDefinition = BlockquoteWithAttrsDefinition &
	MarksObject<BreakoutMarkDefinition>;

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/u;

const getAttrs = (domNode: string | HTMLElement): BlockquoteAttributes => {
	// eslint-disable-next-line @atlaskit/editor/no-as-casting
	const dom = domNode as HTMLElement;
	const backgroundColor = dom.getAttribute('data-background-color');
	const markStyle = dom.getAttribute('data-mark-style');
	const style = dom.getAttribute('data-style');

	return {
		backgroundColor:
			backgroundColor && HEX_COLOR_PATTERN.test(backgroundColor) ? backgroundColor : undefined,
		localId: uuid.generate(),
		markStyle:
			markStyle === 'classic' || markStyle === 'unfilled' || markStyle === 'playful'
				? markStyle
				: undefined,
		style: style === 'block' || style === 'illustrative' || style === 'pull' ? style : undefined,
	};
};

/**
 * @name blockquoteWithAttrsStage0
 * @description The extended block quote plus the `style`, `backgroundColor` and `markStyle` attributes,
 * and headings, small and aligned text as content.
 * ProseMirror has one `blockquote` node type, so this single spec covers both the `with_attrs`
 * and `with_attrs_root_only` variants. `breakout` is allowed by the parent `doc`, not by this spec.
 */
export const blockquoteWithAttrsStage0: NodeSpec = blockquoteWithAttrsStage0Factory({
	parseDOM: [{ tag: 'blockquote', getAttrs }],
	toDOM(node: BlockquoteWithAttrsStage0Node) {
		const { backgroundColor, localId, markStyle, style } = node.attrs;
		return [
			'blockquote',
			{
				'data-background-color': backgroundColor || undefined,
				'data-local-id': localId || undefined,
				'data-mark-style': markStyle || undefined,
				'data-style': style || undefined,
			},
			0,
		];
	},
});
