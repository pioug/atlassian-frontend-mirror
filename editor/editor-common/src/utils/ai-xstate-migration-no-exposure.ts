import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';

/**
 * Same as `isAiXstateMigrationEnabled` from `@atlaskit/editor-common/ai-xstate-migration`
 * (Confluence `platform_editor_ai_xstate_migration`, Jira
 * `platform_editor_ai_xstate_migration_jira`, OR remaining products
 * `platform_editor_ai_xstate_migration_other`), but never fires exposure.
 *
 * Cleanup: only remove once ALL three experiments have shipped.
 */
export const isAiXstateMigrationEnabledNoExposure = (): boolean =>
	UNSAFE_expValNoExposure('platform_editor_ai_xstate_migration', 'isEnabled', false) === true ||
	UNSAFE_expValNoExposure('platform_editor_ai_xstate_migration_jira', 'isEnabled', false) ===
		true ||
	UNSAFE_expValNoExposure('platform_editor_ai_xstate_migration_other', 'isEnabled', false) === true;
