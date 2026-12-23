let scrollingProgrammatically = false;

/**
 * Marks that the editor is about to scroll its own container, so the scroll event this produces (the browser
 * fires it as trusted, like a user's) is not read as user input. Cleared on the next animation frame, which
 * runs after that frame's scroll events.
 */
export const markProgrammaticScroll = (): void => {
	if (scrollingProgrammatically) {
		return;
	}
	scrollingProgrammatically = true;
	requestAnimationFrame(() => {
		scrollingProgrammatically = false;
	});
};

/** Whether a scroll event arriving now comes from the editor's own scroll write. */
export const isProgrammaticScroll = (): boolean => scrollingProgrammatically;
