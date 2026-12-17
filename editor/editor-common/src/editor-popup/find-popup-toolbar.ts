export const EDITOR_ROOT_SELECTOR = '.akEditor';
const MAIN_TOOLBAR_SELECTOR = '[data-testid="ak-editor-main-toolbar"]';

/**
 * Finds the main toolbar of the anchor's editor. A nested editor without its own toolbar, such as a
 * chromeless inline prompt, falls back to the nearest ancestor editor that owns one.
 */
export function findPopupToolbar(anchor: HTMLElement): HTMLElement | undefined {
	for (
		let editor = anchor.closest<HTMLElement>(EDITOR_ROOT_SELECTOR);
		editor;
		editor = editor.parentElement?.closest<HTMLElement>(EDITOR_ROOT_SELECTOR) ?? null
	) {
		const owner = editor;
		const toolbar = Array.from(owner.querySelectorAll<HTMLElement>(MAIN_TOOLBAR_SELECTOR)).find(
			(candidate) => candidate.closest(EDITOR_ROOT_SELECTOR) === owner,
		);
		if (toolbar) {
			return toolbar;
		}
	}
	return undefined;
}
