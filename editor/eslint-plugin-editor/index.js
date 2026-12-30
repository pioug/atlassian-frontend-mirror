/* oxlint-disable eslint-core-js/global-require -- Existing file-level ESLint disable uses original core rule IDs; Oxlint JS plugins report namespaced IDs. */
// Ignored via go/ees005
module.exports = {
	rules: {
		// Ignored via go/ees005
		'warn-no-restricted-imports': require('./rules/warn-no-restricted-imports'),
		// Ignored via go/ees005
		'no-as-casting': require('./rules/no-as-casting'),
		// Ignored via go/ees005
		'only-export-plugin': require('./rules/only-export-plugin'),
		// Ignored via go/ees005
		'no-re-export': require('./rules/no-re-exports').rule,
		// eslint-disable-next-line import/no-commonjs
		'no-before-each-reset-modules': require('./rules/no-before-each-reset-modules').rule,
		// Ignored via go/ees005
		'no-htmlElement-assignment': require('./rules/no-htmlElement-assignment').rule,
		'require-widget-key': require('./rules/require-widget-key').rule,
		'enforce-common-peer-dep': require('./rules/enforce-editor-common-peer-dependency'),
		// Ignored via go/ees005
		'enforce-todo-comment-format': require('./rules/enforce-todo-comment-format').rule,
		// Ignored via go/ees005
		'enforce-editor-view-state-scope': require('./rules/enforce-editor-view-state-scope').rule,
		'enforce-compiled-migration-gate': require('./rules/enforce-compiled-migration-gate'),
		'apply-engine-vocabulary-conflicts': require('./rules/apply-engine-vocabulary-conflicts').rule,
		'no-prosemirror-decorations': require('./rules/no-prosemirror-decorations'),
		'tmp-editor-deprecated-standalone-copy-in-sync': require('./rules/tmp-editor-deprecated-standalone-copy-in-sync'),
		'editor-standalone-copy-in-sync': require('./rules/editor-standalone-copy-in-sync'),
		'no-forced-layout-in-hot-path': require('./rules/forced-layout-apis').hotPathRule,
	},
};
