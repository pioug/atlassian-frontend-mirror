import { expVal } from '@atlaskit/platform-feature-experiments/exp-val';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

/**
 * Whether the editor AI xstate migration is enabled for the current product.
 *
 * The migration is rolled out via three audience-specific experiments:
 * - `platform_editor_ai_xstate_migration` (Confluence), a platform feature experiment
 *   read via `@atlaskit/platform-feature-experiments`
 * - `platform_editor_ai_xstate_migration_jira` (Jira), a platform feature experiment
 *   read via `@atlaskit/platform-feature-experiments`
 * - `platform_editor_ai_xstate_migration_other` (remaining products), a platform
 *   feature experiment. Targeting must exclude Jira and Confluence, and the existing
 *   experiments must exclude the remaining products to preserve their control group.
 *
 * Use this helper instead of checking an experiment directly so every call site
 * stays consistent across products. Use `isAiXstateMigrationEnabledNoExposure` from
 * `@atlaskit/editor-common/ai-xstate-migration-no-exposure` when exposure must not fire.
 *
 * Cleanup: only remove this helper (and replace its call sites with `true`) once
 * ALL three experiments have shipped. Cleaning up one experiment alone by replacing
 * it with `true` would also force the migration on for the other products.
 *
 * Note: This method fires exposure for the evaluated experiment(s).
 */
export const isAiXstateMigrationEnabled = (): boolean =>
	expVal('platform_editor_ai_xstate_migration', 'isEnabled', false) === true ||
	isExperimentEnabled('platform_editor_ai_xstate_migration_jira') ||
	isExperimentEnabled('platform_editor_ai_xstate_migration_other');
