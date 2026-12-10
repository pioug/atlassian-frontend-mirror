/* oxlint-disable eslint-core-js/global-require -- Existing file-level ESLint disable uses original core rule IDs; Oxlint JS plugins report namespaced IDs. */
/* eslint-disable global-require */
// Ignored via go/ees005
// eslint-disable-next-line import/no-commonjs
module.exports = {
	rules: {
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		'warn-no-restricted-imports': require('./rules/warn-no-restricted-imports'),
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		'no-as-casting': require('./rules/no-as-casting'),
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		'only-export-plugin': require('./rules/only-export-plugin'),
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		'no-re-export': require('./rules/no-re-exports').rule,
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		'no-htmlElement-assignment': require('./rules/no-htmlElement-assignment').rule,
		// eslint-disable-next-line import/no-commonjs
		'enforce-common-peer-dep': require('./rules/enforce-editor-common-peer-dependency'),
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		'enforce-todo-comment-format': require('./rules/enforce-todo-comment-format').rule,
		// Ignored via go/ees005
		// eslint-disable-next-line import/no-commonjs
		'enforce-editor-view-state-scope': require('./rules/enforce-editor-view-state-scope').rule,
		// eslint-disable-next-line import/no-commonjs
		'enforce-compiled-migration-gate': require('./rules/enforce-compiled-migration-gate'),
		// eslint-disable-next-line import/no-commonjs
		'apply-engine-vocabulary-conflicts': require('./rules/apply-engine-vocabulary-conflicts').rule,
		// eslint-disable-next-line import/no-commonjs
		'no-prosemirror-decorations': require('./rules/no-prosemirror-decorations'),
		// eslint-disable-next-line import/no-commonjs
		'tmp-editor-deprecated-standalone-copy-in-sync': require('./rules/tmp-editor-deprecated-standalone-copy-in-sync'),
	},
};
