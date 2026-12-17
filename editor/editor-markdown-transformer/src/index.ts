import MarkdownIt from 'markdown-it';
import { markdownItTable } from 'markdown-it-table';

import { Yellow200 } from '@atlaskit/adf-schema/colors';
import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { MarkdownParser } from '@atlaskit/editor-prosemirror/markdown';
import type { Schema, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { markdownItHighlights } from './highlights';
import { markdownItMedia } from './media';
import type { MarkdownTransformerOptions } from './types';

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function filterMdToPmSchemaMapping(schema: Schema, map: any) {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	return Object.keys(map).reduce((newMap: any, key: string) => {
		const value = map[key];
		const block = value.block || value.node;
		const mark = value.mark;

		if ((block && schema.nodes[block]) || (mark && schema.marks[mark])) {
			newMap[key] = value;
		}
		return newMap;
	}, {});
}

interface SchemaMapping {
	marks: { [key: string]: string | string[] };
	nodes: { [key: string]: string | string[] };
}

const pmSchemaToMdMapping: SchemaMapping = {
	nodes: {
		blockquote: 'blockquote',
		paragraph: 'paragraph',
		rule: 'hr',
		// lheading (---, ===)
		heading: ['heading', 'lheading'],
		codeBlock: ['code', 'fence'],
		listItem: 'list',
		image: 'image',
	},
	marks: {
		em: 'emphasis',
		strong: 'text',
		link: ['link', 'autolink', 'reference', 'linkify'],
		strike: 'strikethrough',
		code: 'backticks',
	},
};

const mdToPmMapping = {
	blockquote: { block: 'blockquote' },
	paragraph: { block: 'paragraph' },
	em: { mark: 'em' },
	strong: { mark: 'strong' },
	link: {
		mark: 'link',
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		attrs: (tok: any) => ({
			href: tok.attrGet('href'),
			title: tok.attrGet('title') || null,
		}),
	},
	hr: { node: 'rule' },
	heading: {
		block: 'heading',
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		attrs: (tok: any) => ({ level: +tok.tag.slice(1) }),
	},
	softbreak: { node: 'hardBreak' },
	hardbreak: { node: 'hardBreak' },
	code_block: { block: 'codeBlock' },
	list_item: { block: 'listItem' },
	bullet_list: { block: 'bulletList' },
	ordered_list: {
		block: 'orderedList',
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		attrs: (tok: any) => ({
			order: typeof tok.attrGet('start') === 'number' ? tok.attrGet('start') : 1,
		}),
	},
	code_inline: { mark: 'code' },
	fence: {
		block: 'codeBlock',
		// we trim any whitespaces around language definition
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		attrs: (tok: any) => ({ language: (tok.info && tok.info.trim()) || null }),
	},
	media_single: {
		block: 'mediaSingle',
		attrs: () => ({}),
	},
	media: {
		node: 'media',
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		attrs: (tok: any) => {
			return {
				url: tok.attrGet('url'),
				alt: tok.attrGet('alt'),
				type: 'external',
			};
		},
	},
	emoji: {
		node: 'emoji',
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		attrs: (tok: any) => ({
			shortName: `:${tok.markup}:`,
			text: tok.content,
		}),
	},
	table: { block: 'table' },
	tr: { block: 'tableRow' },
	th: { block: 'tableHeader' },
	td: { block: 'tableCell' },
	s: { mark: 'strike' },
	mark: { mark: 'backgroundColor', attrs: { color: Yellow200.toLowerCase() } },
	task_list: { block: 'taskList' },
	task_item: {
		block: 'taskItem',
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		attrs: (tok: any) => ({
			state: tok.meta,
		}),
	},
};

const md = MarkdownIt('zero', {
	html: false,
});

md.enable([
	// Process html entity - &#123;, &#xAF;, &quot;, ...
	'entity',
	// Process escaped chars and hardbreaks
	'escape',
]);

export type Markdown = string;

export class MarkdownTransformer {
	private markdownParser: MarkdownParser;
	private readonly highlightsEnabled: boolean;
	constructor(
		schema: Schema = defaultSchema,
		tokenizer: MarkdownIt = md,
		options: MarkdownTransformerOptions = {},
	) {
		// Enable markdown plugins based on schema
		const schemaMappingKeys: (keyof SchemaMapping)[] = ['nodes', 'marks'];
		schemaMappingKeys.forEach((key) => {
			for (const idx in pmSchemaToMdMapping[key]) {
				if (schema[key][idx]) {
					// @ts-expect-error - TS2345: noUncheckedIndexedAccess may make this indexed value undefined.
					tokenizer.enable(pmSchemaToMdMapping[key][idx]);
				}
			}
		});

		if (schema.nodes.table) {
			tokenizer.use(markdownItTable);
		}

		if (schema.nodes.media && schema.nodes.mediaSingle) {
			tokenizer.use(markdownItMedia);
		}

		this.highlightsEnabled =
			options.enableHighlights === true && Boolean(schema.marks.backgroundColor);
		if (this.highlightsEnabled) {
			tokenizer.use(markdownItHighlights);
		}

		this.markdownParser = new MarkdownParser(
			schema,
			tokenizer,
			filterMdToPmSchemaMapping(schema, mdToPmMapping),
		);
	}
	encode(_node: PMNode): Markdown {
		throw new Error('This is not implemented yet');
	}

	parse(content: Markdown): PMNode {
		// Scope highlights to this transformer even when callers share a tokenizer.
		if (this.highlightsEnabled) {
			const { code, backgroundColor } = this.markdownParser.schema.marks;
			return this.markdownParser.parse(content, {
				enableMarkdownHighlight: true,
				// Opening a code mark that excludes the highlight removes it from the parser's active marks.
				// @ts-expect-error - TS2345: noUncheckedIndexedAccess may make this indexed value undefined.
				splitHighlightsAroundCode: code?.excludes(backgroundColor),
			});
		}
		return this.markdownParser.parse(content);
	}
}
