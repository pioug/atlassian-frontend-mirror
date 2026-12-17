import {
	TYPEWRITER_CYCLE_DELAY,
	TYPEWRITER_ERASE_DELAY,
	TYPEWRITER_PAUSE_BEFORE_ERASE,
	TYPEWRITER_TYPE_DELAY,
} from './constants';
import type { PlaceholderPromptAnimationOptions } from './types';

export const cycleThroughPlaceholderPrompts = (
	placeholderPrompts: string[],
	activeTypewriterTimeouts: (() => void)[] | undefined,
	placeholderNodeWithText: HTMLElement,
	initialDelayWhenUserTypedAndDeleted: number = 0,
	options?: PlaceholderPromptAnimationOptions,
): void => {
	const prefersReducedMotion =
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	if (prefersReducedMotion) {
		placeholderNodeWithText.textContent = placeholderPrompts[0] ?? '';
		return;
	}

	let currentPromptIndex = 0;
	let displayedText = '';
	let animationTimeouts: (number | NodeJS.Timeout)[] = [];

	const clearAllTimeouts = () => {
		animationTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
		animationTimeouts = [];
	};

	const scheduleTimeout = (callback: () => void, delay: number): number | NodeJS.Timeout => {
		const timeoutId = setTimeout(callback, delay);
		animationTimeouts.push(timeoutId);
		return timeoutId;
	};

	const startAnimationCycle = () => {
		const currentPrompt = placeholderPrompts[currentPromptIndex];
		const eraseDelay = options?.eraseDelay ?? TYPEWRITER_ERASE_DELAY;
		const pauseBeforeErase = options?.pauseBeforeErase ?? TYPEWRITER_PAUSE_BEFORE_ERASE;

		let characterIndex = 0;
		const typeNextCharacter = () => {
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			if (characterIndex < currentPrompt.length) {
				// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
				displayedText = currentPrompt.substring(0, characterIndex + 1);
				placeholderNodeWithText.textContent = displayedText;
				characterIndex++;
				scheduleTimeout(typeNextCharacter, TYPEWRITER_TYPE_DELAY);
			} else {
				scheduleTimeout(eraseLastCharacter, pauseBeforeErase);
			}
		};

		const eraseLastCharacter = () => {
			if (displayedText.length > 1) {
				displayedText = displayedText.substring(0, displayedText.length - 1);
				placeholderNodeWithText.textContent = displayedText;
				scheduleTimeout(eraseLastCharacter, eraseDelay);
			} else {
				displayedText = ' ';
				placeholderNodeWithText.textContent = displayedText;
				currentPromptIndex = (currentPromptIndex + 1) % placeholderPrompts.length;
				scheduleTimeout(startAnimationCycle, TYPEWRITER_CYCLE_DELAY);
			}
		};

		typeNextCharacter();
	};

	activeTypewriterTimeouts?.push(clearAllTimeouts);

	if (initialDelayWhenUserTypedAndDeleted > 0) {
		placeholderNodeWithText.textContent = ' ';
		scheduleTimeout(startAnimationCycle, initialDelayWhenUserTypedAndDeleted);
	} else {
		startAnimationCycle();
	}
};
