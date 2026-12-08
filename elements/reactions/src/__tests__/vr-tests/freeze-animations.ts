/** Preserve the selected frame when Gemini disables animations for capture. */
export function freezeAnimations(element: Element, time: number): void {
	const animations = element.getAnimations({ subtree: true });
	if (animations.length === 0) {
		throw new Error('No animations to capture');
	}

	for (const animation of animations) {
		animation.currentTime = time;
		animation.commitStyles();
		animation.cancel();
	}
}
