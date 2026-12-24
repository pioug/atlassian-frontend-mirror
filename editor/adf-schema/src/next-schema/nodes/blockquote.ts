import { $onePlus } from '@atlaskit/adf-schema-generator/$onePlus';
import { $or } from '@atlaskit/adf-schema-generator/$or';
import type { ADFNode } from '@atlaskit/adf-schema-generator/adfNode';
import { adfNode } from '@atlaskit/adf-schema-generator/adfNode';
import type {
	ADFCommonNodeSpec,
	ADFNodeContentOneOrMoreSpec,
} from '@atlaskit/adf-schema-generator/types/ADFNodeSpec';

import { breakout } from '../marks/breakout';
import { unsupportedMark } from '../marks/unsupportedMark';
import { unsupportedNodeAttribute } from '../marks/unsupportedNodeAttribute';
import { codeBlock } from './codeBlock';
import { extension } from './extension';
import { heading } from './heading';
import { bulletList, orderedList } from './list';
import { mediaGroup } from './mediaGroup';
import { mediaSingle } from './mediaSingle';
import { paragraph } from './paragraph';
import { unsupportedBlock } from './unsupportedBlock';

const blockQuoteContent = [
	paragraph.use('with_no_marks'),
	orderedList,
	bulletList,
	unsupportedBlock,
	codeBlock,
	mediaSingle.use('caption'),
	mediaSingle.use('full'),
	mediaGroup,
	extension.use('with_marks'),
	extension.use('with_annotation'),
];

// The base content plus headings, and small or aligned text.
const blockquoteWithAttrsContent = [
	...blockQuoteContent,
	// `with_alignment` carries both the `fontSize` (small) and `alignment` marks.
	paragraph.use('with_alignment'),
	heading.use('with_no_marks'),
	heading.use('with_alignment'),
];

// Every attribute is optional and defaults to null, so an existing quote is unchanged:
// null style = block, null backgroundColor = no colour, null markStyle = classic.
const blockquoteAttributes = {
	localId: { type: 'string' as const, default: null, optional: true },
	style: {
		type: 'enum' as const,
		values: ['block', 'illustrative', 'pull'],
		default: null,
		optional: true,
	},
	backgroundColor: {
		type: 'string' as const,
		default: null,
		optional: true,
		pattern: '^#[0-9a-fA-F]{6}$',
	},
	markStyle: {
		type: 'enum' as const,
		values: ['classic', 'unfilled', 'playful'],
		default: null,
		optional: true,
	},
};

export const blockquote: ADFNode<
	[string, 'legacy', 'with_attrs', 'with_attrs_root_only'],
	ADFCommonNodeSpec & {
		attrs: {
			localId: {
				default: null;
				optional: true;
				type: 'string';
			};
		};
		content: ADFNodeContentOneOrMoreSpec[];
		ignore: ('json-schema' | 'validator-spec')[];
	}
> = adfNode('blockquote')
	.define({
		defining: true,
		selectable: true,
		marks: [unsupportedMark, unsupportedNodeAttribute],
		content: [$onePlus($or(...blockQuoteContent))],
		attrs: {
			localId: { type: 'string', default: null, optional: true },
		},
	})
	.variant('legacy', {
		ignore: ['json-schema', 'validator-spec'],
		content: [$onePlus($or(paragraph, unsupportedBlock))],
		attrs: {
			localId: { type: 'string', default: null, optional: true },
		},
	})
	.variant('with_attrs', {
		stage0: true,
		attrs: blockquoteAttributes,
		content: [$onePlus($or(...blockquoteWithAttrsContent))],
	})
	// this variant is used to support breakout resizing for blockquote nodes at the document root
	.variant('with_attrs_root_only', {
		stage0: true,
		attrs: blockquoteAttributes,
		content: [$onePlus($or(...blockquoteWithAttrsContent))],
		marks: [breakout, unsupportedMark, unsupportedNodeAttribute],
	});
