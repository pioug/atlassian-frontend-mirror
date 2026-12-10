import { type AttributeSpec } from '@atlaskit/editor-prosemirror/model';

export type RichInlineNodeAttrs = Record<
	| 'assets'
	| 'focusArea'
	| 'goal'
	| 'lozengeWithAvatar'
	| 'project'
	| 'team'
	| 'user'
	| 'unit'
	| 'site',
	{ [name: string]: AttributeSpec }
>;

const baseRichInlineNodeAttrs: { [name: string]: AttributeSpec } = {
	id: {},
	name: {},
	fieldName: {},
};

export const richInlineNodeAttrs: RichInlineNodeAttrs = {
	assets: baseRichInlineNodeAttrs,
	focusArea: baseRichInlineNodeAttrs,
	goal: baseRichInlineNodeAttrs,
	lozengeWithAvatar: baseRichInlineNodeAttrs,
	project: baseRichInlineNodeAttrs,
	team: baseRichInlineNodeAttrs,
	user: baseRichInlineNodeAttrs,
	unit: baseRichInlineNodeAttrs,
	site: baseRichInlineNodeAttrs,
};
