// Experiment/statsig APIs that should not be evaluated at module level.
// These are intentionally separate from FEATURE_API_IMPORT_SOURCES so that
// only the no-module-level-eval rule applies — not rules like valid-gate-name,
// prefer-fg, no-alias, etc. which are designed for boolean fg() gates only.
export const EXPERIMENT_API_IMPORT_SOURCES: Set<string> = new Set([
	'@atlaskit/platform-feature-experiments/exp-val',
	'@atlaskit/platform-feature-experiments/is-experiment-enabled',
	'@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure',
	// Editor experiment APIs — subpath imports must be listed individually
	'@atlaskit/tmp-editor-statsig/exp-val-equals',
	'@atlaskit/tmp-editor-statsig/exp-val-equals-no-exposure',
	'@atlaskit/tmp-editor-statsig/expVal',
	'@atlaskit/tmp-editor-statsig/experiments',
	'@atlaskit/tmp-editor-statsig/dynamic-config-value-contains',
]);

// Direct statsig client libraries. These expose member-style APIs such as
// `FeatureGates.checkGate(...)`. They are intentionally kept separate from
// FEATURE_API_IMPORT_SOURCES (which is for the recommended `fg`/`ff` abstractions)
// so that only structural rules like no-module-level-eval apply to them.
export const STATSIG_LIB_IMPORT_SOURCES: Set<string> = new Set([
	'@atlaskit/feature-gate-js-client',
	'@atlaskit/feature-gate-js-client/feature-gates',
]);

// List of libraries that we maintain or have worked on
// - eg `@atlaskit/feature-gate-js-client` shouldn't be included in here
export const FEATURE_API_IMPORT_SOURCES: Set<string> = new Set([
	'@atlassian/jira-feature-flagging',
	'@atlassian/jira-feature-flagging-using-meta',
	'@atlassian/jira-feature-gating',
	'@jira/platform__feature-gating',
	'@atlassian/jira-feature-experiments',
	'@jira/platform__feature-experiments',
	'@atlaskit/platform-feature-flags',
	'@atlaskit/platform-feature-flags/fg',
	'@atlaskit/platform-feature-flags/getBooleanFF',
	'@atlassian/repo-feature-flags-statsig',
	'@adminhub/feature-gating',
	'@adminhub/feature-experimenting',
]);

export const FEATURE_MOCKS_IMPORT_SOURCES: Set<string> = new Set([
	'@atlassian/jira-feature-flagging-mocks',
	'@atlassian/jira-feature-gates-test-mocks',
	'@atlassian/jira-feature-gates-storybook-mocks',
]);

export const FEATURE_UTILS_IMPORT_SOURCES: Set<string> = new Set([
	'@atlassian/jira-feature-flagging-utils',
	'@atlassian/jira-feature-gate-component',
]);
