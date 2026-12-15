export const annotationPrefix = 'ak-editor-annotation';
// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export const AnnotationSharedClassNames = {
	focus: `${annotationPrefix}-focus`,
	blur: `${annotationPrefix}-blur`,
	draft: `${annotationPrefix}-draft`,
	hover: `${annotationPrefix}-hover`,
};

// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export const blockAnnotationPrefix = 'ak-editor-block-annotation';
// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export const BlockAnnotationSharedClassNames = {
	focus: `${blockAnnotationPrefix}-focus`,
	blur: `${blockAnnotationPrefix}-blur`,
	draft: `${blockAnnotationPrefix}-draft`,
};

/** Marks each comment editor host so nested editors use their closest host’s inline status. */
export const INLINE_COMMENT_EDITOR_ATTRIBUTE = 'data-inline-comment-editor';
