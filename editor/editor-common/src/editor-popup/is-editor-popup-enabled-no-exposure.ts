import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';

/** Matches the bounded host choice for setup that runs before a menu opens, without an exposure. */
export function isEditorPopupEnabledNoExposure(): boolean {
	return (
		UNSAFE_expValNoExposure('platform_editor_contextual_menu_bounds', 'isEnabled', false) === true
	);
}
