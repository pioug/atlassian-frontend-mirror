export function isVisible({ element }: { element: HTMLElement }): boolean {
	// Visibility filtering must not break focus navigation when the API is unsupported.
	if (typeof element.checkVisibility !== 'function') {
		return true;
	}

	try {
		// Exclude elements hidden by display, content-visibility or visibility because
		// they cannot receive focus. Offscreen, occluded and opacity-zero elements can
		// receive focus, so they intentionally remain included.
		return element.checkVisibility({ checkVisibilityCSS: true });
	} catch {
		return true;
	}
}
